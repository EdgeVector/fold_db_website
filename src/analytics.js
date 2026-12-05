// PostHog analytics for the LastDB website (lastdb.io).
//
// Shares PostHog project 310814 (US Cloud, write-only project token) with
// www.edgevector.org so cross-site journeys stitch into one funnel. Requests
// proxy through the site's first-party `/ingest` Vercel rewrite by default
// (overridable via VITE_POSTHOG_HOST) while honoring browser Do-Not-Track.
import posthog from 'posthog-js';

const POSTHOG_KEY =
  import.meta.env.VITE_POSTHOG_KEY || 'phc_gMzYLqfT6baay4Ve4q00PVRcCy4xUv3pCsQjreIt5aS';
const POSTHOG_HOST = import.meta.env.VITE_POSTHOG_HOST || '/ingest';
const POSTHOG_UI_HOST = 'https://us.posthog.com';
const PROD_HOSTS = new Set(['lastdb.io', 'www.lastdb.io', 'thelastdb.com', 'www.thelastdb.com']);

const SAFE_ID_RE = /^[a-zA-Z0-9_-]{8,128}$/;
const UUID_V7_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

let initialized = false;

// Respect the browser's Do-Not-Track signal. A full consent banner is out of
// scope (follow-up: EU/GDPR opt-in); default-on / opt-out matches the org
// telemetry posture, but DNT users are never tracked.
function doNotTrackEnabled() {
  if (typeof navigator === 'undefined' && typeof window === 'undefined') return false;
  const dnt =
    (typeof navigator !== 'undefined' && (navigator.doNotTrack || navigator.msDoNotTrack)) ||
    (typeof window !== 'undefined' && window.doNotTrack);
  return dnt === '1' || dnt === 'yes';
}

function isTrackableHost() {
  if (typeof window === 'undefined') return false;
  if (import.meta.env.VITE_POSTHOG_ALLOW_NON_PROD === '1') return true;
  return PROD_HOSTS.has(window.location.hostname);
}

// Consume optional cross-domain handoff parameters (_ph_did / _ph_sid) sent
// from edgevector.org so PostHog links the same anonymous session across both
// domains, then strip them from the URL bar while keeping utm_* and #hash.
function consumeCrossDomainBootstrap() {
  if (typeof window === 'undefined') return undefined;
  try {
    const url = new URL(window.location.href);
    const did = url.searchParams.get('_ph_did');
    const sid = url.searchParams.get('_ph_sid');
    if (!did && !sid) return undefined;

    url.searchParams.delete('_ph_did');
    url.searchParams.delete('_ph_sid');
    const cleaned = `${url.pathname}${url.search}${url.hash}`;
    window.history.replaceState(window.history.state, '', cleaned);

    const bootstrap = {};
    if (did && SAFE_ID_RE.test(did)) {
      bootstrap.distinctID = did;
      bootstrap.isIdentifiedID = false;
    }
    if (sid && UUID_V7_RE.test(sid)) {
      bootstrap.sessionID = sid;
    }
    return Object.keys(bootstrap).length ? bootstrap : undefined;
  } catch {
    return undefined;
  }
}

export function experienceTrackForPath(pathname = '/') {
  const path = (pathname || '/').replace(/\/+$/, '') || '/';
  if (path === '/') return 'home';
  if (path === '/docs/install') return 'install';
  if (path === '/start' || path === '/docs/daily-loop') return 'start';
  if (path === '/apps') return 'apps';
  if (path === '/developer') return 'developer';
  if (path === '/explore' || path === '/explore/index.html') return 'explore';
  if (path === '/cloud') return 'cloud';
  if (path === '/docs/how-storage-works') return 'storage_simulator';
  if (path === '/docs/sharing') return 'sharing';
  if (path === '/docs/publishing') return 'publishing';
  if (path === '/docs/backup-recovery') return 'backup_recovery';
  if (path === '/docs/upgrade') return 'upgrade';
  if (path === '/docs/node-health') return 'node_health';
  if (path === '/docs') return 'docs';
  if (path === '/blog' || path.startsWith('/blog/')) return 'blog';
  if (path === '/search') return 'search';
  if (path === '/features' || path.startsWith('/features/')) return 'features';
  if (path === '/about') return 'about';
  return 'other';
}

function classifyOutboundLink(href, resolvedUrl) {
  if (href.startsWith('mailto:') || href.startsWith('tel:')) return 'contact';
  if (resolvedUrl.pathname === '/llms.txt') return 'llms_txt';
  if (/\.(pdf|zip|dmg|tar\.gz|tgz|sh|mjs)$/i.test(resolvedUrl.pathname)) return 'asset_download';
  if (resolvedUrl.hostname === 'github.com' || resolvedUrl.hostname.endsWith('.github.com')) {
    if (resolvedUrl.pathname.includes('/issues')) return 'github_issue';
    if (resolvedUrl.pathname.includes('/actions')) return 'github_actions';
    return 'github_repo';
  }
  if (resolvedUrl.hostname === 'brew.sh') return 'homebrew';
  if (resolvedUrl.hostname === 'edgevector.org' || resolvedUrl.hostname === 'www.edgevector.org') {
    return 'edgevector_site';
  }
  return 'external';
}

function installOutboundClickTracking() {
  if (typeof document === 'undefined') return;
  document.addEventListener(
    'click',
    (e) => {
      const anchor = e.target?.closest?.('a[href]');
      if (!anchor) return;
      const href = anchor.getAttribute('href') || '';
      if (!href || href.startsWith('#')) return;
      try {
        const url = new URL(anchor.href, window.location.href);
        const isDifferentOrigin = url.origin !== window.location.origin;
        const isProtocol = href.startsWith('mailto:') || href.startsWith('tel:');
        const isTrackedLocalAsset =
          !isDifferentOrigin &&
          (url.pathname === '/llms.txt' || /\.(pdf|zip|dmg|tar\.gz|tgz|sh|mjs)$/i.test(url.pathname));
        if (!isDifferentOrigin && !isProtocol && !isTrackedLocalAsset) return;
        capture('outbound_click', {
          source: 'lastdb-site',
          target: href,
          link_kind: classifyOutboundLink(href, url),
          page: window.location.pathname,
          experience_track: experienceTrackForPath(window.location.pathname),
        });
      } catch {
        // Ignore malformed hrefs.
      }
    },
    true,
  );
}

export function initAnalytics() {
  if (initialized) return;
  if (typeof window === 'undefined') return;
  if (!isTrackableHost()) return;
  if (doNotTrackEnabled()) return;
  if (!POSTHOG_KEY) return;

  const bootstrap = consumeCrossDomainBootstrap();
  posthog.init(POSTHOG_KEY, {
    api_host: POSTHOG_HOST,
    ui_host: POSTHOG_UI_HOST,
    person_profiles: 'identified_only',
    // We capture SPA route changes manually (see capturePageview) so PostHog's
    // own history listener isn't needed; autocapture stays on for clicks/forms.
    capture_pageview: false,
    respect_dnt: true,
    ...(bootstrap ? { bootstrap } : {}),
  });
  posthog.register({ site: 'lastdb.io' });
  initialized = true;
  installOutboundClickTracking();
}

// Manually record a $pageview. Called on initial load and on pathname changes
// (not in-page #hash jumps) so SPA navigation is counted accurately.
export function capturePageview(pathname) {
  if (!initialized) return;
  const currentPath =
    pathname || (typeof window !== 'undefined' ? window.location.pathname : '/');
  posthog.capture('$pageview', {
    experience_track: experienceTrackForPath(currentPath),
  });
}

// Generic capture passthrough (no-op until init / when DNT opted-out).
export function capture(event, props) {
  if (!initialized) return;
  posthog.capture(event, props);
}

function classifyCommand(text = '', page = '') {
  const s = String(text);
  let appId;
  const appMatch =
    s.match(/lastdb\s+setup\b[^\n]*?\b--app\s+([a-z0-9_-]+)/i) ||
    s.match(/lastdb\s+app\s+(?:install|status|upgrade|rollback)\s+([a-z0-9_-]+)/i);
  if (appMatch) appId = appMatch[1];

  if (/brew\s+install/i.test(s) || (/lastdb\s+setup\b/i.test(s) && !appId)) {
    return { command_kind: 'install_quickstart' };
  }
  if (appId && /(?:setup\b[^\n]*--app|app\s+install)/i.test(s)) {
    return { command_kind: 'install_app', app_id: appId };
  }
  if (/lastdb\s+app\s+list/i.test(s)) {
    return { command_kind: 'list_apps' };
  }
  if (/cloud\s+payment\s+checkout/i.test(s) || /(?:backup|cloud)\s+connect/i.test(s)) {
    return { command_kind: 'cloud_checkout' };
  }
  if (/cloud\s+payment\s+(?:status|portal)/i.test(s)) {
    return { command_kind: 'cloud_status' };
  }
  if (/\/api\/apps\/declare-schema/i.test(s)) {
    return { command_kind: 'dev_declare_schema' };
  }
  if (/\/api\/apps\/|lastdb\s+dev\b/i.test(s)) {
    return { command_kind: 'dev_api' };
  }
  if (/\/api\/health|lastdb\s+status\b/i.test(s)) {
    return { command_kind: 'verify_health' };
  }
  if (/lastdb\s+(?:upgrade|service\s+install)|--adopt-service/i.test(s)) {
    return { command_kind: 'upgrade_or_service' };
  }
  if (/lastdb\s+backup\b|snapshot|restore/i.test(s)) {
    return { command_kind: 'backup_recovery' };
  }
  if (/share|grant/i.test(s) || page === '/docs/sharing') {
    return { command_kind: 'sharing' };
  }
  if (/publish/i.test(s) || page === '/docs/publishing') {
    return { command_kind: 'publishing' };
  }
  if (/^\s*(?:brain|lastsecrets)\b/m.test(s)) {
    return { command_kind: 'try_app_example' };
  }
  return { command_kind: 'other', ...(appId ? { app_id: appId } : {}) };
}

// Primary conversion-intent signal on lastdb.io: copying a CLI or API command.
export function captureCommandCopied({ text = '', page = '', commandKind, ...extra } = {}) {
  const currentPath =
    page || (typeof window !== 'undefined' ? window.location.pathname : '/');
  const inferred = classifyCommand(text, currentPath);
  const props = {
    source: 'lastdb-site',
    page: currentPath,
    experience_track: experienceTrackForPath(currentPath),
    ...inferred,
    ...(commandKind ? { command_kind: commandKind } : {}),
    ...extra,
  };
  capture('command_copied', props);
}

export default posthog;
