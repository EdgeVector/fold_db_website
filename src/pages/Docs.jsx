import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import CopyBlock from '../components/CopyBlock';
import Start from './Start';
import { SCHEMA_DECLARE, WRITE_CREATE, CLI_READ_ONE } from '../content/apiExamples';
import { PRODUCT } from '../content/product';
import { APP_DEPENDENCY_NOTE, OPERATION_COMMANDS, OPERATIONS_GUIDES, QUICKSTART, QUICKSTART_CLAIM } from '../content/operations';

export const DOC_PAGES = OPERATIONS_GUIDES.map((page, i) => ({
  ...page,
  label: page.title,
  description: page.summary,
  tone: ['fg-c1', 'fg-c2', 'fg-c3', 'fg-c4', 'fg-c1'][i],
}));

export function DocsHeader({ title, heading, lede, description, path }) {
  const fullTitle = `${title} - LastDB Docs`;
  return <>
    <Helmet>
      <title>{fullTitle}</title><meta name="description" content={description} />
      <link rel="canonical" href={`https://thelastdb.com${path}`} />
    </Helmet>
    <section className="fg-hero">
      <div className="fg-eyebrow"><Link to="/docs">Docs</Link> &middot; {PRODUCT.stage} &middot; {PRODUCT.platform}</div>
      <h1>{heading}</h1>
      <div className="fg-hero-row"><p>{lede}</p><div className="fg-actions">{path !== '/docs' && <Link to="/docs" className="fg-btn">Docs index</Link>}<Link to="/developer" className="fg-btn">Developer guide</Link></div></div>
      <p className="fg-note">Source reviewed {PRODUCT.reviewed}: <a href={PRODUCT.source}>{PRODUCT.revision.slice(0, 9)}</a>. For your installed release, run <code>lastdb --help</code> and <code>lastdb --version</code>.</p>
    </section>
  </>;
}

export function RelatedDocs({ currentPath }) {
  return <section className="fg-section"><div className="fg-rail">More tasks</div><div className="fg-body"><h2>Choose another task.</h2><div className="fg-cards">{DOC_PAGES.filter(x => x.path !== currentPath).map((page, i) => <div className={`fg-cardx ${page.tone}`} key={page.path}><small>{page.label.toUpperCase()}</small><h3><Link to={page.path}>{page.title}</Link></h3><p>{page.summary}</p></div>)}</div></div></section>;
}

export default function Docs() {
  return <>
    <DocsHeader title="Docs" path="/docs" heading={<>Use and operate <em>LastDB.</em></>} lede="Choose the task you need. Start with install or daily use, then find the current commands for upgrades, backups, recovery, and node health." description="LastDB task guides for install, use, upgrades, cloud backup, recovery, and node health." />
    <section className="fg-section" id="contents"><div className="fg-rail">On this page</div><div className="fg-body"><h2>Task guide.</h2><ol className="fg-steps">{DOC_PAGES.map((p, i) => <li key={p.path}><span className="fg-num">{String(i + 1).padStart(2, '0')}</span><div><h3><Link to={p.path}>{p.title}</Link></h3><p>{p.summary}</p></div></li>)}</ol></div></section>
    <section className="fg-section" id="topics"><div className="fg-rail">Related</div><div className="fg-body"><h2>Build, share, and understand.</h2><div className="fg-cards">
      <div className="fg-cardx fg-c2"><small>CLOUD</small><h3><Link to="/cloud">LastDB Cloud</Link></h3><p>Cloud backup, sharing, pricing, and setup.</p></div>
      <div className="fg-cardx fg-c1"><small>SHARE</small><h3><Link to="/docs/sharing">Share a database</Link></h3><p>Understand Read, Submit, and Write grants, member proposals, and direct writes.</p></div>
      <div className="fg-cardx fg-c2"><small>PUBLISH</small><h3><Link to="/docs/publishing">Publish an app</Link></h3><p>Prepare an app release for the registry.</p></div>
      <div className="fg-cardx fg-c3"><small>DEVELOP</small><h3><Link to="/developer">Build an app</Link></h3><p>Use the app API, schemas, and native requests.</p></div>
      <div className="fg-cardx fg-c4"><small>EXPLORE</small><h3><a href={PRODUCT.guide}>Interactive system guide</a></h3><p>Open the system diagram and explore each layer.</p></div>
      <div className="fg-cardx fg-c1"><small>STORAGE</small><h3><Link to="/docs/how-storage-works">How storage works</Link></h3><p>Follow data through local files and cloud sync.</p></div>
    </div></div></section>
    <section className="fg-section"><div className="fg-rail">Common check</div><div className="fg-body"><h2>Check a node.</h2><CopyBlock text={OPERATION_COMMANDS.health} /><p className="fg-more"><Link to="/docs/node-health">Node health guide &rarr;</Link></p></div></section>
  </>;
}

export function DocsInstall() {
  return <>
    <DocsHeader title="Install LastDB" path="/docs/install" heading="Install LastDB" lede={QUICKSTART_CLAIM} description={`${QUICKSTART_CLAIM} For Apple Silicon Macs with Homebrew installed.`} />
    <section className="fg-section" id="install">
      <div className="fg-rail">01 &middot; First use</div>
      <div className="fg-body">
        <h2>Start your database</h2>
        <p>Use your login account on an Apple Silicon Mac with <a href="https://brew.sh">Homebrew</a> on your PATH. We time the commands from install to readback on a clean Mac. <a href="https://github.com/EdgeVector/fold_db_website/actions/workflows/install-proof.yml">See the latest runs</a>.</p>
        <CopyBlock text={QUICKSTART.install} />
        <p>Success returns <code>"ready": true</code> and the running daemon version in <code>database.build</code>. For scripts, run the Homebrew and setup commands separately. Setup writes one JSON object to stdout and accepts closed stdin.</p>
        <h3>Write a sample note.</h3>
        <p>Declare a schema, then create one record in your personal database. These commands use the owner socket; no catalog app is needed.</p>
        <CopyBlock text={SCHEMA_DECLARE} />
        <CopyBlock text={WRITE_CREATE} />
        <h3>Read it from a second Terminal.</h3>
        <CopyBlock text={CLI_READ_ONE} />
        <p>Look for <code>First note</code> and <code>Hello</code> in the returned fields. Creating the same key again reports a conflict; the <Link to="/developer#records">read and replace example</Link> explains how to change it.</p>
        <p className="fg-more"><Link to="/developer#starter">Build your own app with the TypeScript starter →</Link></p>
        <p><a href="https://github.com/EdgeVector/fold_db_website/issues/new?template=alpha-feedback.yml">Report an alpha problem</a> to the LastDB maintainers. Include the command and the error with private data removed.</p>
        <h2>Choose an app by name</h2>
        <CopyBlock text={QUICKSTART.choose} />
        <p>The first column lists the names you can use. You can also <Link to="/apps">find an app by its title and copy its install command</Link>. The example below installs LastSecrets, which uses Git and Bun. Check <code>git --version</code> and <code>bun --version</code> first. Substitute any other listed name to choose that app. Check the app’s prerequisites first. Selecting it accepts its install steps and runs its checks.</p>
        <CopyBlock text={QUICKSTART.app} />
        <h3 id="app-dependencies">Review any dependency changes.</h3>
        <p>{APP_DEPENDENCY_NOTE}</p>
        <p>Use <code>--exclude-app APP</code> to refuse an app anywhere in the dependency plan. An exclusion does not uninstall an existing copy. Without <code>--json</code>, current setup prints the plan and retry command for you. <a href="https://github.com/EdgeVector/lastdb/blob/9ec2133269b3ff53e65633234cc50c631b2f0e0e/lastdb_node/src/bin/lastdb/setup.rs">Setup behavior reviewed 4 December 2026</a>; older installed releases may differ.</p>
        <p>Run <code>lastdb app status lastsecrets --check --json</code> to check this example independently. Use each app’s own commands to work with its data.</p>
        <p>On failure, setup exits nonzero. Read <code>error.stage</code> and <code>error.detail</code>, resolve the cause and repeat the command. A healthy database stays available if an app fails.</p>
      </div>
    </section>
    <section className="fg-section" id="managed"><div className="fg-rail">02 &middot; Existing installs</div><div className="fg-body"><h2>Already running LastDB?</h2><p>Use the <Link to="/docs/upgrade">upgrade and service guide</Link> to update, roll back, or adopt an older Homebrew service. Service adoption is a separate operation; a fresh setup does not need it.</p></div></section>
    <section className="fg-section" id="verify"><div className="fg-rail">03 &middot; Verify</div><div className="fg-body"><h2>Confirm the node responds.</h2><CopyBlock text={OPERATION_COMMANDS.health} /><p>Health should return JSON with <code>"status":"ok"</code>. The status and version commands report the installed release, which may differ from the reviewed source revision above.</p></div></section>
    <RelatedDocs currentPath="/docs/install" />
  </>;
}

export function DocsDailyLoop() { return <Start />; }

export function DocsNodeHealth() {
  return <>
    <DocsHeader title="Node health" path="/docs/node-health" heading="Check the node first." lede="Read status and the local socket before taking service action." description="Check LastDB node health, installed release, and service state." />
    <section className="fg-section" id="contents"><div className="fg-rail">On this page</div><div className="fg-body"><ol><li><a href="#health">Socket health</a></li><li><a href="#status">Installed version</a></li><li><a href="#service">Managed service</a></li><li><a href="#restart">Restart guidance</a></li></ol></div></section>
    <section className="fg-section" id="health"><div className="fg-rail">01 &middot; Socket health</div><div className="fg-body"><h2>Read the local health endpoint.</h2><CopyBlock text={OPERATION_COMMANDS.health} /><p>A successful socket request confirms the daemon responds. A timeout or connection error can mean load or a service issue; read status and logs before restarting.</p></div></section>
    <section className="fg-section" id="status"><div className="fg-rail">02 &middot; Installed version</div><div className="fg-body"><h2>Read the local version state.</h2><CopyBlock text={`lastdb status\nlastdb --version\nlastdbd --version\nlastdb upgrade --status`} /><p><code>lastdb status</code> reports daemon and cloud state. <code>lastdb upgrade --status</code> reports the managed current and previous binaries, channel, and last update result. A source review date on this site does not identify your installed release.</p></div></section>
    <section className="fg-section" id="service"><div className="fg-rail">03 &middot; Service ownership</div><div className="fg-body"><h2>Use the manager that owns the service.</h2><p>Managed macOS installs use a LaunchAgent, usually <code>com.edgevector.lastdbd</code>. The current Homebrew formula has no service block. An older Homebrew job can be adopted with its actual label; <code>homebrew.mxcl.lastdb</code> is an older job label, not the current formula's label. Linux user systemd support remains in source, but no Linux release is published now.</p><CopyBlock text={OPERATION_COMMANDS.adoptService} /><p>This example is only for an existing Homebrew job. Do not run it for a fresh home; use <code>lastdb service install</code>. Confirm the label from the service definition before adopting a custom job.</p></div></section>
    <section className="fg-section" id="restart"><div className="fg-rail">04 &middot; Restart</div><div className="fg-body"><h2>Use the service manager that owns this job.</h2><p>For a managed LaunchAgent, read <code>lastdb status</code>, <code>lastdb upgrade --status</code>, and the daemon logs first. If the socket read succeeds, do not restart. The current Homebrew formula has no service block, so <code>brew services restart lastdb</code> does not control its managed LaunchAgent. Use launchd with the exact label only when a restart is needed. Startup also refuses to proceed if an existing <code>databases/registry.json</code> is malformed or has an unsupported format; check the daemon error before taking service action.</p><p className="fg-more"><Link to="/docs/upgrade">Managed upgrades and service adoption &rarr;</Link></p></div></section>
    <RelatedDocs currentPath="/docs/node-health" />
  </>;
}
