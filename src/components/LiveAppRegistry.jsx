import { setupAppCommand } from '../content/operations';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import CopyBlock from './CopyBlock';
import { capture } from '../analytics';
import {
  FALLBACK_STARTER_ITEMS,
  REGISTRY_API_VERSION,
  REGISTRY_LIST_VERSION,
  commitTreeUrl,
  fetchLiveRegistryCatalogue,
  shortRepo,
} from '../lib/registryClient';

function activeEntryFor(item, channel) {
  if (channel === 'stable') return item.stable;
  if (channel === 'next') return item.next;
  return item.stable || item.next;
}

function installCommandsFor(item, channel) {
  const useNext = channel === 'next' || (channel === 'all' && !item.stable);
  return setupAppCommand(item.app_id, useNext);
}

function formatShortDate(iso) {
  if (!iso) return '—';
  return iso.slice(0, 10);
}

function formatUtcStamp(iso) {
  if (!iso) return '';
  return `${iso.slice(0, 16).replace('T', ' ')} UTC`;
}

function AppDependencies({ entry }) {
  return <div className="reg-dependencies">
    <h4>Required apps</h4>
    {entry.dependencies.length ? <ul>{entry.dependencies.map(({ id, range }) =>
      <li key={id}><code>{id}</code> <span>{range === '*' ? 'any compatible version' : range}</span></li>
    )}</ul> : <p>No app dependencies declared.</p>}
    {entry.dependencies.length > 0 && <p>These are this release’s direct dependencies. LastDB resolves their dependencies and checks installed versions before asking you to approve changes.</p>}
  </div>;
}

export default function LiveAppRegistry() {
  // Keep the catalogue empty until the signed live lists load. A fallback snapshot
  // would present stale permissions and counts as current facts.
  const [status, setStatus] = useState('loading'); // loading | live | error
  const [catalogue, setCatalogue] = useState({
    items: FALLBACK_STARTER_ITEMS,
    stableSeq: null,
    stableCount: FALLBACK_STARTER_ITEMS.length,
    nextSeq: null,
    nextCount: 0,
    generatedAt: '',
    verification: 'unverified',
  });
  const [channel, setChannel] = useState('all'); // all | stable | next
  const [viewMode, setViewMode] = useState('list'); // list | table
  const [capFilter, setCapFilter] = useState('all'); // all | starter | readonly | databases | changes
  const [query, setQuery] = useState('');
  const [expandedIds, setExpandedIds] = useState({});
  const [selectedTableId, setSelectedTableId] = useState('');
  const abortRef = useRef(null);

  const loadLiveRegistry = useCallback(async () => {
    if (abortRef.current) {
      abortRef.current.abort();
    }
    const controller = new AbortController();
    abortRef.current = controller;
    setStatus('loading');
    try {
      const live = await fetchLiveRegistryCatalogue(controller.signal);
      if (controller.signal.aborted) return;
      setCatalogue(live);
      setStatus('live');
      if (live.items.length > 0) {
        setSelectedTableId((prev) =>
          prev && live.items.some((i) => i.app_id === prev)
            ? prev
            : live.items[0].app_id,
        );
      }
    } catch (err) {
      if (controller.signal.aborted) return;
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    loadLiveRegistry();
    return () => {
      if (abortRef.current) abortRef.current.abort();
    };
  }, [loadLiveRegistry]);

  const visibleItems = useMemo(() => {
    if (status !== 'live') return [];
    const q = query.trim().toLowerCase();
    return catalogue.items.filter((item) => {
      const entry = activeEntryFor(item, channel);
      if (!entry) return false;
      if (capFilter === 'starter' && !item.starter) return false;
      if (capFilter === 'readonly' && entry.write_count !== 0) return false;
      if (capFilter === 'databases' && !entry.extensions.includes('databases')) {
        return false;
      }
      if (capFilter === 'changes' && !entry.extensions.includes('changes')) {
        return false;
      }
      if (q) {
        const hay = [
          item.app_id,
          item.title,
          item.summary,
          ...entry.read_schemas,
          ...entry.extensions,
          ...entry.dependencies.map(({ id }) => id),
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [status, catalogue.items, channel, capFilter, query]);

  function selectChannel(next) {
    if (next !== channel) {
      capture('app_registry_filtered', { filter_type: 'channel', value: next, source: 'lastdb-site' });
    }
    setChannel(next);
  }

  function selectViewMode(next) {
    if (next !== viewMode) {
      capture('app_registry_filtered', { filter_type: 'view', value: next, source: 'lastdb-site' });
    }
    setViewMode(next);
  }

  function selectCapFilter(next) {
    if (next !== capFilter) {
      capture('app_registry_filtered', { filter_type: 'capability', value: next, source: 'lastdb-site' });
    }
    setCapFilter(next);
  }

  function toggleAppDetails(appId) {
    setExpandedIds((prev) => {
      const opening = !prev[appId];
      if (opening) {
        capture('app_inspected', { app_id: appId, channel, view: 'list', source: 'lastdb-site' });
      }
      return { ...prev, [appId]: opening };
    });
  }

  function resetFilters() {
    setChannel('all');
    setCapFilter('all');
    setQuery('');
  }

  const selectedTableItem =
    visibleItems.find((i) => i.app_id === selectedTableId) || visibleItems[0] || null;
  const selectedTableEntry = selectedTableItem
    ? activeEntryFor(selectedTableItem, channel)
    : null;

  return (
    <div className="ssim">
      <noscript><p>Enable JavaScript to fetch and verify the live app catalog, or run <code>lastdb app list</code> on your Mac.</p></noscript>
      {status === 'loading' && <p role="status">Loading and verifying the app catalog…</p>}
      {status === 'error' && <p role="status">The signed catalog could not load. <button className="reg-text-btn" type="button" onClick={loadLiveRegistry}>Try again</button></p>}
      {/* CHANNEL, SEARCH, AND VIEW CONTROLS */}
      <div className="reg-controls">
        <div className="reg-seg" role="group" aria-label="Registry channel">
          <button
            type="button"
            className={`ssim-btn${channel === 'all' ? ' ssim-btn-primary' : ''}`}
            onClick={() => selectChannel('all')}
          >
            All Active ({status === 'live' ? catalogue.items.length : '—'})
          </button>
          <button
            type="button"
            className={`ssim-btn${channel === 'stable' ? ' ssim-btn-primary' : ''}`}
            onClick={() => selectChannel('stable')}
          >
            Stable ({status === 'live' ? catalogue.stableCount : '—'})
          </button>
          <button
            type="button"
            className={`ssim-btn${channel === 'next' ? ' ssim-btn-primary' : ''}`}
            onClick={() => selectChannel('next')}
          >
            Next ({status === 'live' ? catalogue.nextCount : '—'})
          </button>
        </div>

        <div className="reg-right-controls">
          <input
            type="search"
            className="reg-search"
            aria-label="Filter apps by name, capability, or schema"
            placeholder="Find an app..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />

        </div>
      </div>

      <details className="registry-options"><summary>More filters and table view</summary>
          <div className="reg-seg" role="group" aria-label="Display layout">
            <button
              type="button"
              className={`ssim-btn reg-compact-btn${viewMode === 'list' ? ' ssim-btn-primary' : ''}`}
              onClick={() => selectViewMode('list')}
            >
              List
            </button>
            <button
              type="button"
              className={`ssim-btn reg-compact-btn${viewMode === 'table' ? ' ssim-btn-primary' : ''}`}
              onClick={() => selectViewMode('table')}
            >
              Table
            </button>
          </div>      {/* CAPABILITY FILTER PILLS */}
      <div className="reg-filter-pills" role="group" aria-label="Filter by capability">
        <button
          type="button"
          className={`reg-pill${capFilter === 'all' ? ' active' : ''}`}
          onClick={() => selectCapFilter('all')}
        >
          All capabilities
        </button>
        <button
          type="button"
          className={`reg-pill${capFilter === 'starter' ? ' active' : ''}`}
          onClick={() => selectCapFilter('starter')}
        >
          Starter apps
        </button>
        <button
          type="button"
          className={`reg-pill${capFilter === 'readonly' ? ' active' : ''}`}
          onClick={() => selectCapFilter('readonly')}
        >
          Read-only (write: 0)
        </button>
        <button
          type="button"
          className={`reg-pill${capFilter === 'databases' ? ' active' : ''}`}
          onClick={() => selectCapFilter('databases')}
        >
          Database access
        </button>
        <button
          type="button"
          className={`reg-pill${capFilter === 'changes' ? ' active' : ''}`}
          onClick={() => selectCapFilter('changes')}
        >
          Change stream access
        </button>
      </div>

      </details>
      {/* EMPTY FILTER STATE */}
      {visibleItems.length === 0 && status === 'error' && (
        <p className="fg-note">The registry is unavailable, so current app entries and permissions cannot be shown. Retry the live fetch.</p>
      )}

      {visibleItems.length === 0 && status === 'live' && (
        <div className="ssim-panel">
          <p className="reg-empty-text">
            No listed apps match the current channel and filter.{' '}
            <button type="button" className="reg-text-btn" onClick={resetFilters}>
              Reset filters
            </button>
            .
          </p>
        </div>
      )}

      {/* One app per row, with details expanded beneath that app. */}
      {visibleItems.length > 0 && viewMode === 'list' && (
        <ul className="reg-app-list" aria-label="Available apps" role="list">
          {visibleItems.map((item) => {
            const entry = activeEntryFor(item, channel);
            const isExpanded = Boolean(expandedIds[item.app_id]);
            const extLabel = entry.extensions.length
              ? `EXT ${entry.extensions.join(', ')}`
              : 'EXT none';
            const schemaPreview = entry.read_schemas.slice(0, 12);
            const extraSchemas = entry.read_schemas.length - schemaPreview.length;

            return (
              <li className={`fg-cardx ${item.tint} reg-card`} key={item.app_id}>
                <button
                  type="button"
                  className="reg-app-toggle"
                  aria-expanded={isExpanded}
                  aria-controls={isExpanded ? `app-details-${item.app_id}` : undefined}
                  aria-labelledby={`app-title-${item.app_id}`}
                  onClick={() => toggleAppDetails(item.app_id)}
                >
                  <span className="reg-app-title" id={`app-title-${item.app_id}`}>{item.title}</span>
                  <span className="reg-app-description">{item.summary}</span>
                  <span className="reg-card-badges">
                      {item.starter && <span className="label label-purple">Starter</span>}
                      {item.stable && channel !== 'next' && (
                        <span className="label label-green">
                          stable {item.stable.app_version}
                        </span>
                      )}
                      {item.next &&
                        (!item.stable ||
                          channel === 'next' ||
                          item.next.app_version !== item.stable.app_version) && (
                          <span className="label label-blue">
                            next {item.next.app_version}
                          </span>
                        )}
                      {entry.write_count === 0 && (
                        <span className="label label-teal">Read-only</span>
                      )}
                  </span>
                  <span className="reg-app-chevron" aria-hidden="true" />
                </button>

                  {isExpanded && (
                    <div className="reg-drawer" id={`app-details-${item.app_id}`}>
                      <h4 className="reg-install-heading">Install {item.title}</h4>
                      <CopyBlock
                        text={installCommandsFor(item, channel)}
                        label="Copy install"
                        accessibleLabel={`Copy install command for ${item.title}`}
                        analyticsKind="install_app"
                        analyticsProps={{
                          app_id: item.app_id,
                          channel: channel === 'next' || (channel === 'all' && !item.stable) ? 'next' : 'stable',
                          view: 'list',
                        }}
                      />
                      <p>If setup requests approval for other apps, <a href="/docs/install#app-dependencies">review its dependency plan</a> before continuing.</p>
                      <AppDependencies entry={entry} />
                      <p>App ID: <code>{item.app_id}</code></p>
                      {entry.description && <p><strong>Publisher description:</strong> {entry.description}</p>}
                  <div className="reg-card-access">
                    <span>
                      READ <strong className="bold">{entry.read_count}</strong>
                    </span>
                    <span>&middot;</span>
                    <span>
                      WRITE <strong className="bold">{entry.write_count}</strong>
                    </span>
                    <span>&middot;</span>
                    <span>{extLabel}</span>
                  </div>
                      <div className="reg-kv-grid">
                        <div className="reg-kv">
                          <small>Source commit</small>
                          {entry.source ? (
                            <a
                              href={commitTreeUrl(entry.source, entry.sha)}
                              target="_blank"
                              rel="noreferrer"
                            >
                              {shortRepo(entry.source)}
                              {entry.sha ? `@${entry.sha.slice(0, 8)}` : ''}
                            </a>
                          ) : (
                            <span>—</span>
                          )}
                        </div>
                        <div className="reg-kv">
                          <small>Publication provenance</small>
                          <span>{entry.lastdb_build || '—'}</span>
                        </div>
                        <div className="reg-kv">
                          <small>Published</small>
                          <span>{formatShortDate(entry.published_at)}</span>
                        </div>
                        <div className="reg-kv">
                          <small>Publisher Ed25519 key</small>
                          <span>
                            {entry.publisher_key
                              ? `${entry.publisher_key.slice(0, 18)}…`
                              : '—'}
                          </span>
                        </div>
                      </div>

                      <div className="reg-schema-block">
                        <small className="reg-drawer-heading">
                          Declared schemas ({entry.read_count} read / {entry.write_count}{' '}
                          write)
                        </small>
                        <div className="reg-schema-tags">
                          {schemaPreview.map((schema) => (
                            <span className="reg-schema-tag" key={schema}>
                              {schema}
                            </span>
                          ))}
                          {extraSchemas > 0 && (
                            <span className="reg-schema-tag">
                              +{extraSchemas} more
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
              </li>
            );
          })}
        </ul>
      )}

      {/* Optional table view for comparing publication details. */}
      {visibleItems.length > 0 && viewMode === 'table' && (
        <div className="reg-split">
          <div className="reg-table-wrap">
            <table className="reg-ledger">
              <thead>
                <tr>
                  <th>App</th>
                  <th>Stable</th>
                  <th>Next</th>
                  <th>Access (R/W)</th>
                  <th>Extensions</th>
                  <th>Updated</th>
                </tr>
              </thead>
              <tbody>
                {visibleItems.map((item) => {
                  const entry = activeEntryFor(item, channel);
                  const isSelected =
                    selectedTableItem && item.app_id === selectedTableItem.app_id;
                  return (
                    <tr
                      key={item.app_id}
                      className={isSelected ? 'selected' : ''}
                      onClick={() => {
                        if (item.app_id !== selectedTableId) {
                          capture('app_inspected', { app_id: item.app_id, channel, view: 'table', source: 'lastdb-site' });
                        }
                        setSelectedTableId(item.app_id);
                      }}
                    >
                      <td>
                        <div className="bold reg-mono-inline">{item.app_id}</div>
                        <div className="reg-table-sub">{item.title}</div>
                      </td>
                      <td>
                        {item.stable ? (
                          <span className="label label-green">
                            {item.stable.app_version}
                          </span>
                        ) : (
                          <span className="dim">&mdash;</span>
                        )}
                      </td>
                      <td>
                        {item.next ? (
                          <span className="label label-blue">
                            {item.next.app_version}
                          </span>
                        ) : (
                          <span className="dim">&mdash;</span>
                        )}
                      </td>
                      <td className="reg-mono-cell">
                        {entry.read_count} /{' '}
                        {entry.write_count === 0 ? (
                          <span className="reg-ro-text">0 (RO)</span>
                        ) : (
                          entry.write_count
                        )}
                      </td>
                      <td className="reg-mono-cell">
                        {entry.extensions.length ? entry.extensions.join(', ') : '—'}
                      </td>
                      <td className="reg-mono-cell dim">
                        {formatShortDate(entry.published_at)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {selectedTableItem && selectedTableEntry && (
            <aside className="reg-inspector" aria-label="Selected app manifest">
              <div className="reg-inspector-top">
                <span className="reg-inspector-kicker">Selected manifest</span>
                <span className="label label-green">status: listed</span>
              </div>
              <h3 className="reg-inspector-title">
                {selectedTableItem.title}{' '}
                <code className="dim">({selectedTableItem.app_id})</code>
              </h3>
              <p className="reg-inspector-summary">{selectedTableItem.summary}</p>

              <CopyBlock
                text={installCommandsFor(selectedTableItem, channel)}
                analyticsKind="install_app"
                analyticsProps={{
                  app_id: selectedTableItem.app_id,
                  channel: channel === 'next' || (channel === 'all' && !selectedTableItem.stable) ? 'next' : 'stable',
                  view: 'table',
                }}
              />
              <AppDependencies entry={selectedTableEntry} />

              <div className="reg-kv-grid">
                <div className="reg-kv">
                  <small>Channel &amp; version</small>
                  <span>
                    {selectedTableEntry.channel} &middot; v
                    {selectedTableEntry.app_version}
                  </span>
                </div>
                <div className="reg-kv">
                  <small>Source commit</small>
                  {selectedTableEntry.source ? (
                    <a
                      href={commitTreeUrl(
                        selectedTableEntry.source,
                        selectedTableEntry.sha,
                      )}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {shortRepo(selectedTableEntry.source)}
                      {selectedTableEntry.sha
                        ? `@${selectedTableEntry.sha.slice(0, 10)}`
                        : ''}
                    </a>
                  ) : (
                    <span>—</span>
                  )}
                </div>
                <div className="reg-kv">
                  <small>Publication provenance</small>
                  <span>{selectedTableEntry.lastdb_build || '—'}</span>
                </div>
                <div className="reg-kv">
                  <small>Publisher Ed25519 key</small>
                  <span>
                    {selectedTableEntry.publisher_key
                      ? `${selectedTableEntry.publisher_key.slice(0, 20)}…`
                      : '—'}
                  </span>
                </div>
              </div>

              <div className="reg-schema-block">
                <small className="reg-drawer-heading">
                  Declared schemas ({selectedTableEntry.read_count} read /{' '}
                  {selectedTableEntry.write_count} write)
                </small>
                <div className="reg-schema-tags">
                  {selectedTableEntry.read_schemas.map((schema) => (
                    <span className="reg-schema-tag" key={schema}>
                      {schema}
                    </span>
                  ))}
                </div>
              </div>
            </aside>
          )}
        </div>
      )}
      <details className="registry-provenance"><summary>Inspect catalog source and verification</summary>
      {/* LIVE STATUS STRIP */}
      <div className="reg-live-bar">
        {status === 'live' && (
          <>
            <div className="reg-live-status">
              <span className="reg-dot" aria-hidden="true" />
              <span className="bold">LIVE REGISTRY</span>
              <span>
                &middot; Catalog v{REGISTRY_LIST_VERSION} &middot; App API v{REGISTRY_API_VERSION} &middot; stable seq{' '}
                {catalogue.stableSeq} ({catalogue.stableCount} apps) &middot; next seq{' '}
                {catalogue.nextSeq} ({catalogue.nextCount} apps)
              </span>
              {catalogue.verification === 'ed25519' && (
                <span className="label label-green">Ed25519 verified</span>
              )}
              {catalogue.verification === 'sha256' && (
                <span className="label label-green">SHA-256 verified</span>
              )}
            </div>
            <div className="reg-live-actions">
              {catalogue.generatedAt && (
                <span>Updated {formatUtcStamp(catalogue.generatedAt)}</span>
              )}
              <button
                type="button"
                className="ssim-btn reg-compact-btn"
                onClick={loadLiveRegistry}
              >
                Refresh
              </button>
            </div>
          </>
        )}

        {status === 'loading' && (
          <div className="reg-live-status">
            <span className="reg-dot loading" aria-hidden="true" />
            <span>
              Fetching live signed index from the App Registry (
              <code>stable</code> &amp; <code>next</code>)&hellip;
            </span>
          </div>
        )}

        {status === 'error' && (
          <>
            <div className="reg-live-status">
              <span className="reg-dot offline" aria-hidden="true" />
              <span>
                Live registry index is unavailable. No app entries or permissions are shown until the signed catalogue loads.
              </span>
            </div>
            <button
              type="button"
              className="ssim-btn reg-compact-btn"
              onClick={loadLiveRegistry}
            >
              Retry live fetch
            </button>
          </>
        )}
      </div>

      </details>
    </div>
  );
}
