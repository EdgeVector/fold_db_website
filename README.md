# LastDB Website

Marketing site for **LastDB** — the local database you build your own tool stack on; apps (Brain, Kanban, …) are thin clients. Live at **[lastdb.io](https://lastdb.io)**.

## Pages

| Path | Purpose |
|------|---------|
| `/` | What it is + **install** (primary CTA) |
| `/explore/` | Interactive system guide and layer diagram |
| `/docs` | Install, daily use, node health |
| `/docs/how-storage-works` | Install layout, records/file stores, LSM + cloud logs, interactive simulator |
| `/apps` | What each app does |
| `/start` | Daily loop + agent MCP/skills (after install) |
| `/about` | Product thesis |
| `/developer` | Socket API for builders |
| `/blog` | Engineering writing |
| `/llms.txt` | Plain-text install map for agents |

## Local development

```bash
npm install
npm run dev        # http://localhost:5175
```

Production build (includes **prerender** so agents/curl get real HTML without JS):

```bash
npm run build      # vite build && node scripts/prerender.mjs
npm run preview
```

## Deploy

**GitHub Actions deploys production** to Vercel for `lastdb.io`
(`.github/workflows/deploy-production.yml`, since 2026-12-05; it replaced a
LaunchAgent watcher on Tom's Mac).

| Step | Who |
|------|-----|
| Review + merge gate | GitHub PR + `ci-required` (`.github/workflows/ci-required.yml`; body `.lastgit/ci.sh`: `npm ci` + `npm run build`; the tests are deleted, Tom 2026-10-09) |
| Production publish | `deploy-production` runs when `ci-required` succeeds on a push to `main`. It skips a commit that is no longer the tip of `main`, runs `vercel build --prod` with the Sentry env, uploads with `vercel deploy --prebuilt --prod`, and checks that `lastdb.io` serves the new deployment |

- Secrets: org-level `VERCEL_TOKEN` and `VITE_SENTRY_DSN` (copies of LastSecrets
  `lastgit-vercel-token` and `obs-sentry-dsn-javascript-react`).
- The workflow addresses the Vercel project by ID
  (`prj_MBg7wCwPKKhuEjAFHXU6q21sjm16`, project `lastdb`), so a rename does not break it.
- Retry a failed deploy with **Re-run jobs** on the run, or a re-run of a red
  `ci-required` that turns green deploys by itself.
- Deploy the current `main` by hand (still needs a green `ci-required`):
  `gh workflow run deploy-production.yml -R EdgeVector/fold_db_website`.

`vercel.json` has `"git": { "deploymentEnabled": false }` — Vercel's own GitHub
integration does not deploy. A green `ci-required` is not a deploy; look at the
`deploy-production` run and its summary.

Static prerendered routes under `dist/<path>/index.html` are served before the SPA rewrite.

## Browser Error Reporting

The site initializes Sentry only when `VITE_SENTRY_DSN` is present at build time.
Production builds get it from the `VITE_SENTRY_DSN` GitHub secret (source of
truth: LastSecrets `obs-sentry-dsn-javascript-react`), with
`VITE_SENTRY_ENVIRONMENT=production` and `VITE_SENTRY_RELEASE=<deployed commit sha>`.

The browser SDK is configured with `sendDefaultPii=false`; event payloads also
strip user fields, cookies, headers, request bodies, query strings, and URL
fragments before send.

Preview smoke:

```bash
VITE_SENTRY_DSN=<from LastSecrets> VITE_SENTRY_ENVIRONMENT=preview \
VITE_SENTRY_RELEASE=<preview commit sha> VITE_SENTRY_SMOKE=1 npm run build
```

Deploy that preview and open `/?sentry-smoke=1`; Sentry should receive
`fold_db_website.sentry_smoke` for the preview environment.

## Source of truth

GitHub `EdgeVector/fold_db_website` is the source of truth and the merge gate
(`ci-required`). The scheduled
`download-counts.yml` workflow runs daily on GitHub Actions.

## Related

- Install: https://lastdb.io/#install
- Homebrew: `brew install edgevector/lastdb/lastdb` — [homebrew-lastdb](https://github.com/EdgeVector/homebrew-lastdb)
- Public apps: [EdgeVector on GitHub](https://github.com/EdgeVector)

## Interactive guide

`public/explore/` is a standalone guide with Layers as its default view. Start
with Apps, LastDB, and LastDB Cloud, then open one sublayer or part at a time. Each
layer begins with inputs, outputs, and guarantees. Shared contracts link the
responsibilities of participating layers to one definition. Guided stories
optionally follow a save, read, shared proposal, or recovery one step at a time.

The source-reviewed part descriptions, revision, date, and cumulative review
count live in `content.js`. `layers.js` assigns each part to one place in the
hierarchy and defines the shared contracts. `stories.js` holds learning paths;
`views.js` renders them and `app.js` owns hash navigation and search. The
[source notes](public/explore/sources/design-notes.html) record review scope,
implementation limits, and revision-specific operational evidence.

Keep contracts tied to implemented behavior. LastDB owns record semantics,
local storage, proposal decisions, and recovery retention. LastDB Cloud routes
encrypted data and checks service eligibility. Local acknowledgement, relay
storage, and acceptance on another device are separate results. Each part
retains its example, limits, pinned source link, and connected parts.

Link to `/explore/#diagram` with a normal anchor, not a React router link.
Layer URLs are `#diagram/<layer>`, parts use `#part/<id>`, and shared contracts
use `#contracts/<id>/<origin-layer>`. Stories use `#stories/<id>/<step>`.
Old chapter and diagram part URLs resolve to the current part, including
retired part aliases. Search includes layers, contracts, and all detailed
parts. It never connects to LastDB or stores database data.

Vite copies these public assets into the site output. `/site.css` owns colour
and typography tokens; the guide stylesheet contains layout. Use the existing
GitHub Actions production build. Check layer navigation, shared contracts,
stories, search, old links, source links, and browser history at desktop and
phone widths. Keep raw browser output outside Git.
