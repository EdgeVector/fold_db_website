import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import CopyBlock from '../components/CopyBlock';
import SystemOverview from '../components/SystemOverview';
import { PRODUCT, FACTS } from '../content/product';

import { QUICKSTART } from '../content/operations';

export default function Home() {
  return <>
    <Helmet>
      <title>LastDB — Local data for your apps</title>
      <meta name="description" content="Keep app data on your device. Share encrypted data through a cloud relay. Start using LastDB, build an app, or explore how it works." />
      <link rel="canonical" href="https://thelastdb.com/" />
    </Helmet>
    <header className="hero home-intro">
      <p className="eyebrow">{PRODUCT.stage} · {PRODUCT.platform} · Open source</p>
      <h1>Your apps.<br />Your data.<br /><em>On your device.</em></h1>
      <p className="hero-sub">LastDB gives apps a local database with declared keys and permissions. An optional cloud relay carries encrypted backups and shared changes between devices.</p>
    </header>
    <section className="intent-grid" aria-label="Choose where to start">
      <Link className="intent-card" to="/docs"><span>01</span><h2>Use LastDB</h2><p>Install it, choose an app, and look after your data.</p><strong>Start using →</strong></Link>
      <Link className="intent-card" to="/developer"><span>02</span><h2>Build an app</h2><p>Declare a schema, read and write records, then publish.</p><strong>Start building →</strong></Link>
      <a className="intent-card" href="/explore/#diagram"><span>03</span><h2>Understand it</h2><p>Explore the layers and the contracts between them.</p><strong>Explore the system →</strong></a>
    </section>
    <section className="home-section" id="how">
      <h2>Three layers, with clear responsibilities.</h2>
      <SystemOverview />
      <p>Apps request data. LastDB checks permissions and commits records on your device. LastDB Cloud carries encrypted bytes and checks account eligibility. LastDB decides what those bytes mean and when backup data is safe to remove.</p>
      <p><a href="/explore/#diagram">Open a layer, then follow its inputs and outputs →</a></p>
    </section>
    <section className="home-section" id="code">
      <h2>Build around records and keys.</h2>
      <p>A notes app can keep each note in one schema, use its primary key to edit it, and declare an alternate key for notes under a project. Separate schemas own separate values.</p>
      <p>{FACTS.reads} {FACTS.writes}</p>
      <Link to="/developer">Follow a complete read and write example →</Link>
    </section>
    <section className="home-section" id="share">
      <h2>Share through a publisher.</h2>
      <p>{FACTS.sharing}</p><p><Link to="/cloud">Cloud backup, pricing, and setup →</Link></p>
      <p>The relay connects devices; it is a central service. A local write can succeed while the device is offline. Upload and acceptance by another publisher are separate steps.</p>
      <p>Local use needs no account. Cloud signup does not collect your name, email, or phone number. Your node’s public key identifies the account; Stripe handles checkout. <a href="/cloud/privacy">Read the privacy policy.</a></p>
      <Link to="/docs/sharing">Understand permissions and the sharing flow →</Link>
    </section>
    <section className="home-section" id="install">
      <h2>Start your own LastDB.</h2>
      <p>Open Terminal on an Apple Silicon Mac with Homebrew installed. This command starts your database. A coding agent can run it too.</p>
      <CopyBlock text={QUICKSTART.install} label="Copy quickstart command" accessibleLabel="Copy Homebrew quickstart command" />
      <p>Look for <code>"ready": true</code>. To add an app, list the compatible names.</p>
      <CopyBlock text={QUICKSTART.choose} accessibleLabel="Copy app list command" />
      <p>For example, with Git and Bun on your PATH, this installs LastSecrets. Use a name from the first column, or <Link to="/apps">find an app and copy its install command</Link>.</p>
      <CopyBlock text={QUICKSTART.app} accessibleLabel="Copy example app installation" />
      <p><Link to="/docs/install">Install guide and automation output →</Link></p>
    </section>
    <section className="home-section" id="faq">
      <h2>Know the boundaries.</h2>
      <ul className="plain-list">
        <li><strong>Alpha software.</strong> The supported local platform is {PRODUCT.platform}. Keep a recoverable copy of important data.</li>
        <li><strong>Keyed access.</strong> There is no arbitrary field filter or SQL query interface. <Link to="/developer#records">Choose keys for the reads your app needs.</Link></li>
        <li><strong>Cloud is a separate step.</strong> Activation needs an eligible account. Local success does not prove backup completion. <Link to="/docs/backup-recovery">Check backup and recovery requirements.</Link></li>
        <li><strong>Search lives beside the database.</strong> {FACTS.lastseek} <Link to="/apps">Browse apps and channels.</Link></li>
      </ul>
    </section>
    <section className="home-section" id="publish">
      <h2>Keep going.</h2>
      <p><Link to="/docs/publishing">Publish an app</Link> · <Link to="/features">See current capabilities</Link> · <Link to="/blog">Read the engineering history</Link> · <Link to="/about">Meet LastDB</Link></p>
      <p className="dim">Current behavior is documented against <a href={PRODUCT.source}>{PRODUCT.revision.slice(0, 9)}</a>, reviewed {PRODUCT.reviewed}. An installed release may be older.</p>
    </section>
  </>;
}
