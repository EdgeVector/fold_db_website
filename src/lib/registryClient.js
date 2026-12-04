// Live client and cryptographic verifier for the public LastDB App Registry.
// Matches `app_identity_crypto/src/lib.rs` and `lastdb_node/environments.json`
// in EdgeVector/lastdb:
//   - Raw JSON bytes are hashed with SHA-256 (lowercase hex).
//   - The V2 envelope carries base64 payload bytes and a `signature` with
//     `alg: "ed25519"`, `key_id`
//     (SHA-256 hex of the 32-byte registry public key), `payload_sha256`, and
//     `sig` (Ed25519 signature over the 64-byte ASCII hex `payload_sha256`).

// Catalogue format and app API compatibility are independent versions.
export const REGISTRY_LIST_VERSION = 2;
export const REGISTRY_API_VERSION = 1;
export const SAME_ORIGIN_INDEX = '/api/registry/lists';
export const DIRECT_S3_INDEX =
  'https://lastdb-app-registry-prod-152335099025.s3.us-east-1.amazonaws.com/v1/lists';

// Pinned prod registry list verifying key from `lastdb_node/environments.json`.
export const PROD_REGISTRY_PUBLIC_KEY_B64 =
  '3xySKyIR6nD2GjBXq15Jp6UtkasK2+OAhCUEvBd60sw=';
export const PROD_REGISTRY_KEY_ID =
  '9c71dbfe32bc9088f53a1dcbc933dbff3016817a0a9d6079096525a492cc4d4a';

// Plain-language display summaries. The signed publisher description and
// release provenance remain available in the app inspector.
export const KNOWN_APP_META = {
  brain: {
    title: 'Brain',
    tint: 'fg-c4',
    starter: true,
    summary:
      'Keep notes, decisions, and designs. Find them by name or keyword; add LastSeek to search by meaning.',
  },
  lastsecrets: {
    title: 'LastSecrets',
    tint: 'fg-c1',
    starter: true,
    summary:
      'Keep credentials in your LastDB. Give tools a reference to a secret instead of copying its value into commands.',
  },
  lastseek: {
    title: 'LastSeek',
    tint: 'fg-c5',
    starter: false,
    summary:
      'Find Brain notes by meaning, even when you do not remember the exact words. Reads your notes without changing them.',
  },
  lastcorp: {
    title: 'LastCorp',
    tint: 'fg-c3',
    starter: false,
    summary:
      'Autonomous agent organization ledger: work items, routing logs, daily digests, and worker execution state.',
  },
  papercuts: {
    title: 'Papercuts',
    tint: 'fg-c2',
    starter: false,
    summary:
      'Track bugs and repeat sightings. Group matching symptoms, set priorities, and record how a fix was verified.',
  },
  'lastdb-browser': {
    title: 'LastDB Browser',
    tint: 'fg-c6',
    starter: false,
    summary:
      'Local read-only database inspector for browsing personal and shared databases, schemas, and keys.',
  },
  people: {
    title: 'People',
    tint: 'fg-c2',
    starter: false,
    summary:
      'Contacts, circles, and whole-database sharing grants across LastDB nodes.',
  },

};

const TINT_ROTATION = ['fg-c1', 'fg-c2', 'fg-c3', 'fg-c4', 'fg-c5', 'fg-c6'];

// A static fallback must not claim current app permissions or registry counts.
// Empty until the signed catalogue loads; the UI reports unavailable on failure.
export const FALLBACK_STARTER_ITEMS = [];

function bytesToHex(buffer) {
  const bytes = new Uint8Array(buffer);
  let out = '';
  for (let i = 0; i < bytes.length; i += 1) {
    out += bytes[i].toString(16).padStart(2, '0');
  }
  return out;
}

function base64ToBytes(b64) {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) {
    out[i] = bin.charCodeAt(i);
  }
  return out;
}

function formatTitleFromId(appId) {
  return appId
    .split('-')
    .map((part) => (part ? part[0].toUpperCase() + part.slice(1) : ''))
    .join(' ');
}

function tintForAppId(appId) {
  let hash = 0;
  for (let i = 0; i < appId.length; i += 1) {
    hash = (hash * 31 + appId.charCodeAt(i)) >>> 0;
  }
  return TINT_ROTATION[hash % TINT_ROTATION.length];
}

export function shortRepo(source) {
  if (!source) return '';
  return source.replace(/^https:\/\/github\.com\//, '').replace(/\.git$/, '');
}

export function commitTreeUrl(source, sha) {
  if (!source) return '';
  const clean = source.replace(/\.git$/, '');
  return sha ? `${clean}/tree/${sha}` : clean;
}

function normalizeSchemaSide(side) {
  if (side === '*') {
    return { count: '*', schemas: ['* (all schemas in selected database)'] };
  }
  if (side && typeof side === 'object') {
    const names = Object.keys(side).sort();
    return { count: names.length, schemas: names };
  }
  return { count: 0, schemas: [] };
}

function normalizeEntry(raw) {
  const access = raw.access || { read: {}, write: {}, extensions: [] };
  const read = normalizeSchemaSide(access.read);
  const write = normalizeSchemaSide(access.write);
  const extensions = Array.isArray(access.extensions) ? [...access.extensions] : [];
  return {
    app_id: raw.app_id,
    channel: raw.channel,
    app_version: raw.app_version,
    api_version: raw.api_version,
    source: raw.source || '',
    sha: raw.sha || '',
    lastdb_build: raw.lastdb_build || '',
    published_at: raw.published_at || '',
    publisher_key: raw.publisher_key || '',
    description: typeof raw.description === 'string' ? raw.description.trim() : '',
    dependencies: normalizeDependencies(raw.dependencies),
    read_count: read.count,
    write_count: write.count,
    read_schemas: read.schemas,
    write_schemas: write.schemas,
    extensions,
  };
}

function normalizeDependencies(raw) {
  // V2 retains older array declarations alongside npm version-range maps.
  if (raw == null) return [];
  const entries = Array.isArray(raw) ? raw.map(id => [id, '*']) : Object.entries(raw);
  if (typeof raw !== 'object' || entries.length > 256 || entries.some(([id, range]) =>
    !/^[a-z0-9-]{1,40}$/.test(id) || typeof range !== 'string' || !range.trim() || range.length > 256
  )) throw new Error('Malformed registry dependencies');
  return entries.sort(([a], [b]) => a.localeCompare(b)).map(([id, range]) => ({ id, range }));
}

async function verifySignedList(rawBytes, sigEnvelope) {
  if (!sigEnvelope || sigEnvelope.alg !== 'ed25519') {
    throw new Error('Unexpected registry signature algorithm');
  }
  if (sigEnvelope.key_id !== PROD_REGISTRY_KEY_ID) {
    throw new Error('Registry list key_id does not match pinned trust key');
  }
  if (!globalThis.crypto?.subtle) {
    return 'unverified';
  }
  const digestBuf = await globalThis.crypto.subtle.digest('SHA-256', rawBytes);
  const digestHex = bytesToHex(digestBuf);
  if (sigEnvelope.payload_sha256 !== digestHex) {
    throw new Error('Registry list SHA-256 digest mismatch');
  }
  try {
    const pubKeyBytes = base64ToBytes(PROD_REGISTRY_PUBLIC_KEY_B64);
    const sigBytes = base64ToBytes(sigEnvelope.sig);
    const keyHashHex = bytesToHex(
      await globalThis.crypto.subtle.digest('SHA-256', pubKeyBytes),
    );
    if (keyHashHex !== PROD_REGISTRY_KEY_ID) {
      throw new Error('Pinned registry key hash mismatch');
    }
    const cryptoKey = await globalThis.crypto.subtle.importKey(
      'raw',
      pubKeyBytes,
      { name: 'Ed25519' },
      false,
      ['verify'],
    );
    const messageBytes = new TextEncoder().encode(digestHex);
    const ok = await globalThis.crypto.subtle.verify(
      { name: 'Ed25519' },
      cryptoKey,
      sigBytes,
      messageBytes,
    );
    if (!ok) {
      throw new Error('Registry Ed25519 signature failed verification');
    }
    return 'ed25519';
  } catch (err) {
    // Older browsers that have not shipped WebCrypto Ed25519 throw NotSupportedError;
    // keep strict failure for any actual digest or signature mismatch.
    if (err?.name === 'NotSupportedError' || /Ed25519/i.test(String(err?.message || '')) && !/failed verification/i.test(String(err?.message || ''))) {
      return 'sha256';
    }
    throw err;
  }
}

async function fetchChannelFromBase(baseUrl, channel, signal) {
  const path = `${baseUrl}/${channel}/api/${REGISTRY_API_VERSION}/releases.signed.json`;
  const listRes = await fetch(path, { signal, cache: 'no-cache' });
  if (!listRes.ok) {
    throw new Error(`Registry HTTP ${listRes.status} for ${channel}`);
  }
  const contentType = listRes.headers.get('content-type') || '';
  if (contentType.includes('text/html')) {
    // Static SPA fallback served index.html instead of JSON (e.g. local vite preview).
    throw new Error('SPA fallback returned HTML instead of registry JSON');
  }
  const encoded = await listRes.arrayBuffer();
  if (encoded.byteLength > 3 * 1024 * 1024) throw new Error('Registry catalogue exceeds 3 MiB');
  const envelope = JSON.parse(new TextDecoder().decode(encoded));
  if (typeof envelope.payload !== 'string' || !envelope.signature) {
    throw new Error('Malformed signed registry envelope');
  }
  const rawBytes = base64ToBytes(envelope.payload);
  const verification = await verifySignedList(rawBytes, envelope.signature);
  const doc = JSON.parse(new TextDecoder().decode(rawBytes));
  if (
    doc.list_version !== REGISTRY_LIST_VERSION ||
    doc.environment !== 'prod' ||
    doc.channel !== channel ||
    doc.api_version !== REGISTRY_API_VERSION ||
    !Array.isArray(doc.apps) || !Array.isArray(doc.releases)
  ) {
    throw new Error(`Malformed registry list for ${channel}`);
  }
  // `apps` contains each current listing. `releases` is eligible history for
  // the CLI resolver, not extra apps to show in the catalogue.
  const apps = doc.apps
    .filter((entry) => entry && entry.status === 'listed')
    .map(normalizeEntry);
  return {
    channel,
    seq: doc.seq,
    generated_at: doc.generated_at,
    verification,
    apps,
  };
}

async function fetchChannelWithFallback(channel, signal) {
  try {
    return await fetchChannelFromBase(SAME_ORIGIN_INDEX, channel, signal);
  } catch (primaryErr) {
    if (signal?.aborted) throw primaryErr;
    return await fetchChannelFromBase(DIRECT_S3_INDEX, channel, signal);
  }
}

export async function fetchLiveRegistryCatalogue(signal) {
  const [stableList, nextList] = await Promise.all([
    fetchChannelWithFallback('stable', signal),
    fetchChannelWithFallback('next', signal),
  ]);

  const byId = new Map();
  for (const entry of stableList.apps) {
    byId.set(entry.app_id, { app_id: entry.app_id, stable: entry, next: null });
  }
  for (const entry of nextList.apps) {
    const record = byId.get(entry.app_id) || {
      app_id: entry.app_id,
      stable: null,
      next: null,
    };
    record.next = entry;
    byId.set(entry.app_id, record);
  }

  const items = Array.from(byId.values())
    .sort((a, b) => a.app_id.localeCompare(b.app_id))
    .map((record) => {
      const known = KNOWN_APP_META[record.app_id];
      const primary = record.stable || record.next;
      const liveDesc =
        record.stable?.description || record.next?.description || '';
      const fallbackDesc = `Published from ${shortRepo(primary.source)}. Declares ${primary.read_count} read and ${primary.write_count} write schemas.`;
      return {
        ...record,
        title: known?.title || formatTitleFromId(record.app_id),
        tint: known?.tint || tintForAppId(record.app_id),
        starter: Boolean(known?.starter),
        summary: known?.summary || liveDesc || fallbackDesc,
      };
    });

  const verification =
    stableList.verification === 'ed25519' && nextList.verification === 'ed25519'
      ? 'ed25519'
      : stableList.verification === 'sha256' || nextList.verification === 'sha256'
        ? 'sha256'
        : 'unverified';

  const latestGeneratedAt =
    (stableList.generated_at || '') >= (nextList.generated_at || '')
      ? stableList.generated_at
      : nextList.generated_at;

  return {
    items,
    stableSeq: stableList.seq,
    stableCount: stableList.apps.length,
    nextSeq: nextList.seq,
    nextCount: nextList.apps.length,
    generatedAt: latestGeneratedAt,
    verification,
  };
}
