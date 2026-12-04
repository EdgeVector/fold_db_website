/** Product content derived from the same facts and examples as the HTML pages. */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { parseFragment } from 'parse5';
import { PRODUCT, FACTS } from '../src/content/product.js';
import { APP_DEPENDENCY_NOTE, OPERATION_COMMANDS, OPERATIONS_GUIDES, QUICKSTART, QUICKSTART_CLAIM } from '../src/content/operations.js';
import { SCHEMA_DECLARE, WRITE_CREATE, CLI_READ_ONE, READ_ONE, WRITE_REPLACE, LIST_KEYS, APP_SOCKET_READ } from '../src/content/apiExamples.js';

const fence = text => `\n\`\`\`sh\n${text}\n\`\`\`\n`;
export function agentGuide() {
  return `# LastDB

Massively multi-user apps with no central database. LastDB Cloud relays end-to-end encrypted changes between invited participants. Each device checks signatures and hash links before applying shared history. ${PRODUCT.stage}. ${PRODUCT.platform}.
Website: https://thelastdb.com/
Reviewed merged source: ${PRODUCT.revision} (${PRODUCT.reviewed}). Installed releases may differ.

## Choose a path

- Find apps for your own projects: https://thelastdb.com/apps
- Use Brain and LastSecrets: https://thelastdb.com/start
- Write a local tool or develop an app: https://thelastdb.com/developer
- Publish an app for other people to install: https://thelastdb.com/docs/publishing
- Share a database by invitation: https://thelastdb.com/docs/sharing
- Install and manage LastDB: https://thelastdb.com/docs
- Explore the system: https://thelastdb.com/explore/#diagram
- LastDB Cloud: https://thelastdb.com/cloud
- Search every page, layer, and contract: https://thelastdb.com/search

## Current contracts

${Object.values(FACTS).join('\n\n')}

Interactive layers start with Apps, LastDB, and LastDB Cloud. Each layer names its inputs, outputs, guarantees, and limits. Shared contracts cross layers. Guided stories are optional. Pinned sources and detailed limits: https://thelastdb.com/explore/#sources

## Install

${QUICKSTART_CLAIM} Timing starts at the install command on a clean Apple Silicon Mac with Homebrew on PATH. Run as the logged-in user.
${fence(QUICKSTART.install)}
The default starts your local database. Choose an optional app by name from the first column:
${fence(QUICKSTART.choose)}
For example, to install LastSecrets with Git and Bun on PATH:
${fence(QUICKSTART.app)}
Selecting an app accepts its signed install steps. Check its prerequisites first. Each app provides its own commands for working with data.
${APP_DEPENDENCY_NOTE}
Dependency setup details (reviewed 4 December 2026 at LastDB 9ec213326): https://thelastdb.com/docs/install#app-dependencies
For automation, capture Homebrew output separately. Parse setup stdout as one JSON object. Exit zero and ready:true indicate success. database.build identifies the running daemon, and app.revision identifies the installed app commit. On a nonzero exit, read error.stage and error.detail and repeat setup after resolving the cause.

## Operate the node

Check health and managed update state:
${fence(OPERATION_COMMANDS.health + '\n' + OPERATION_COMMANDS.managedStatus)}
Managed upgrades use the signed update and rollback path. Do not substitute Homebrew upgrades or manual symlink changes for a managed installation. Service adoption is a state-changing operation; read its prerequisites at https://thelastdb.com/docs/upgrade.

Backup, restore, and service changes need the user's authorization and their own prerequisites. A connected account is not proof of a completed backup. Restore uses a fresh destination, needs the recovery phrase and relay access, and always restores the personal database. Repeat --database <ID> to include other databases owned by the same identity. Names, sharing configuration, installed apps, and received databases are not recovered by those IDs. This documentation review did not perform production recovery. Follow https://thelastdb.com/docs/backup-recovery.

## Build: local owner tutorial

The owner socket is $HOME/.lastdb/folddb.sock. The examples also accept older installed releases with sockets under data/. These bootstrap examples use owner privileges; they do not register an installed app grant. Declare the schema, create the record, then read it:
${fence(SCHEMA_DECLARE)}${fence(WRITE_CREATE)}${fence(READ_ONE)}
Read the same record from a second Terminal:
${fence(CLI_READ_ONE)}
Use the returned revision for replacement; omitted fields are not preserved:
${fence(WRITE_REPLACE)}
List primary keys one page at a time. Follow the returned continuation before claiming complete membership:
${fence(LIST_KEYS)}
Batch independent reads and mutations. Inspect each result, not only the HTTP status. See the request and error contracts in https://thelastdb.com/developer.

## App clients and developer sessions

TypeScript and the blocking Rust crate lastdb_app_client share the app API and grant rules. The TypeScript package 0.27.0 is published. Rust 0.27.0 is present in the reviewed source, while crates.io lists 0.26.0; pin the reviewed Git revision for the behavior described here. Read replies carry per-item errors; writes distinguish Applied from Pending. Calls block, so async apps need a blocking worker. Rust read_many and write_many split long lists. Each accepted direct-write batch is atomic; the complete split list is not. A failed split write reports prior accepted batches and unsent mutations. Proposals still accept only one mutation. retry_busy handles explicit busy refusals, never timeouts or conflicts. A timeout leaves the write outcome unknown. schema_absent requires installing or declaring the exact schema; TypeScript and Rust expose code predicates. Source and examples: https://thelastdb.com/developer#records.

A new lastdb dev up session uses a local reference relay. lastdb dev --session cloud-dev up --env dev uses a separate ExeMem DEV account per node. Existing sessions keep their chosen relay; --env prod is refused. The hosted session operation qualifies one node; use the local relay for the org walkthrough. down retains session data; down --delete removes local session data but not hosted accounts or cloud data. Details: https://thelastdb.com/developer#cli.

## Installed app boundary

Installed apps normally use apps.sock and their registered X-LastDB-App identity. lastdb app run can instead supply a temporary socket restricted to one selected database; that binding ends when the node restarts. Publication and accepted installation register the schema access grant. Merely setting the header does not grant access:
${fence(APP_SOCKET_READ)}
Sharing prerequisites, signed role grants, expiry, proposal status, and limits: https://thelastdb.com/docs/sharing.
Manifest dependencies, publisher signing, clean source checkout, compatibility and consent: https://thelastdb.com/docs/publishing.

## Apps and credentials

Install, upgrade, and setup --app accept repeatable --exclude-app APP. Exclusions apply to dependencies and refuse a plan that needs an excluded app; they do not uninstall existing copies. After approval, every selected catalog must be fetched and verified again. An explicit catalog may retain an exact installed dependency from its saved catalog under the same environment and pinned trust. lastdb app withdraw APP --env prod --channel next --api-version 1 requests registry withdrawal for that interface, without removing installed copies, grants, schemas, or records. Source support does not establish deployment of that registry operation.

The live V2 catalog is https://thelastdb.com/apps. Each app shows its direct dependencies and required version ranges. Catalog format V2 is separate from App API v1. Check lastdb app list on the actual node for compatibility. Read the install plan before accepting installation. Daily use and MCP setup: https://thelastdb.com/start.

Use LastSecrets for credentials. Store values on stdin, keep lastsecrets:// locators in documents, and retrieve secrets only at the point of use. Do not print or retain returned secrets. Stop if LastSecrets is unavailable.

## More pages

- https://thelastdb.com/cloud — Cloud backup, sharing, pricing, and setup.
- https://thelastdb.com/cloud/privacy — Account, website, and payment privacy.
- https://thelastdb.com/cloud/terms — Cloud terms of service.
${OPERATIONS_GUIDES.map(page => `- https://thelastdb.com${page.path} — ${page.summary}`).join('\n')}
- https://thelastdb.com/docs/how-storage-works — Storage layout and an explicitly simplified simulator.
- https://thelastdb.com/features — Current capabilities and boundaries.
- https://thelastdb.com/blog — Dated engineering history, not the current API contract.
- https://thelastdb.com/about — Product background; the FoldDB paper is historical.
- https://github.com/EdgeVector/lastdb — Apache-2.0 source.
`;
}

export function guideSearchEntries(root) {
  const context = vm.createContext({ window: {} });
  for (const file of ['content.js', 'layers.js', 'stories.js']) {
    vm.runInContext(fs.readFileSync(path.join(root, 'public/explore', file), 'utf8'), context, { filename: file });
  }
  const { GUIDE: guide, GUIDE_LAYERS: layers, GUIDE_STORIES: stories } = context.window;
  const entry = (url, title, summary, value) => ({ url: '/explore/' + url, title, summary, kind: 'Guide', text: JSON.stringify(value) });
  return [
    ...layers.nodes.map(node => entry('#diagram/' + node.id, node.title, node.summary, node)),
    ...layers.contracts.map(contract => entry('#contracts/' + contract.id, contract.title, contract.summary, contract)),
    ...guide.layers.flatMap(layer => layer.parts.map(part => entry('#part/' + part.id, part.name, part.short, { ...part, aliases: Object.keys(guide.aliases).filter(key => guide.aliases[key] === part.id) }))),
    ...stories.map(story => entry('#stories/' + story.id, story.title, story.summary, story)),
  ];
}

// Extract text from the trusted prerendered pages; callers render it as text.
export function plainText(html) {
  const text = node => {
    if (['script', 'style', 'template'].includes(node.tagName)) return '';
    if (node.nodeName === '#text') return node.value;
    return (node.childNodes || []).map(text).join(' ');
  };
  return text(parseFragment(html)).replace(/\s+/g, ' ').trim();
}
