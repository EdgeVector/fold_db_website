import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import CopyBlock from '../components/CopyBlock';
import SystemOverview from '../components/SystemOverview';
import { PRODUCT, FACTS, COMMANDS } from '../content/product';

export default function Home() {
  return <>
    <Helmet>
      <title>LastDB — Massively multi-user apps with no central database</title>
      <meta name="description" content="Build massively multi-user apps with no central database. LastDB combines local data on each person’s device with encrypted cloud backup and sharing." />
      <meta property="og:title" content="LastDB — Massively multi-user apps with no central database" />
      <meta property="og:description" content="One product for local data, encrypted cloud backup, and sharing. Your app runs on your users’ machines." />
      <meta name="twitter:title" content="LastDB — Massively multi-user apps with no central database" />
      <meta name="twitter:description" content="One product for local data, encrypted cloud backup, and sharing. Your app runs on your users’ machines." />
      <link rel="canonical" href="https://thelastdb.com/" />
    </Helmet>
    <header className="fg-hero home-intro">
      <p className="fg-eyebrow">{PRODUCT.stage} · {PRODUCT.platform} · Open source</p>
      <h1>Massively multi-user apps with <em>no central database.</em></h1>
      <p className="hero-sub">Each person keeps their data on their own device. LastDB brings local data, encrypted cloud backup, and sharing together in one product. Your app runs on your users’ machines; LastDB Cloud connects them.</p>
      <div className="fg-actions"><Link className="fg-btn fg-btn-primary" to="/developer">Build with LastDB</Link><Link className="fg-btn" to="/cloud">Explore LastDB Cloud</Link></div>
    </header>
    <section className="intent-grid" aria-label="Choose where to start">
      <Link className="intent-card" to="/docs"><span>01</span><h2>Use LastDB</h2><p>Install it, choose an app, and look after your data.</p><strong>Start using →</strong></Link>
      <Link className="intent-card" to="/developer"><span>02</span><h2>Build an app</h2><p>Declare a schema, read and write records, then publish.</p><strong>Start building →</strong></Link>
      <a className="intent-card" href="/explore/#diagram"><span>03</span><h2>Understand it</h2><p>Explore the layers and the contracts between them.</p><strong>Explore the system →</strong></a>
    </section>
    <section className="home-section" id="how">
      <h2>One product, from your device to the cloud.</h2>
      <SystemOverview />
      <p>Apps request data. LastDB checks permissions and commits records on your device. LastDB Cloud carries encrypted bytes and checks account eligibility. LastDB decides what those bytes mean and when backup data is safe to remove.</p>
      <p><a href="/explore/#diagram">Open a layer, then follow its inputs and outputs →</a></p>
    </section>
    <section className="home-section" id="share">
      <h2>LastDB Cloud backs up your data and connects your apps.</h2>
      <p>Keep your Macs in sync, recover your personal database on a new Mac, and share databases with people you choose. Your device encrypts the data before LastDB Cloud stores or relays it.</p>
      <p>{FACTS.sharing}</p><p><Link to="/cloud">Cloud backup, pricing, and setup →</Link></p>
      <p>The relay connects devices; it is a central service. A local write can succeed while the device is offline. Upload and acceptance by another publisher are separate steps.</p>
      <p>Local use needs no account. Cloud signup does not collect your name, email, or phone number. Your node’s public key identifies the account; Stripe handles checkout. <a href="/cloud/privacy">Read the privacy policy.</a></p>
      <Link to="/docs/sharing">Understand permissions and the sharing flow →</Link>
    </section>
    <section className="home-section" id="code">
      <h2>Build around records and keys.</h2>
      <p>A notes app can keep each note in one schema, use its primary key to edit it, and declare an alternate key for notes under a project. Separate schemas own separate values.</p>
      <p>{FACTS.reads} {FACTS.writes}</p>
      <Link to="/developer">Follow a complete read and write example →</Link>
    </section>
    <section className="home-section" id="install">
      <h2>Start with the installer.</h2>
      <p>Download and inspect the installer. Its first run installs and starts the node, then shows the starter-app plans. App installation requires explicit acceptance.</p>
      <CopyBlock text={COMMANDS.installReview} accessibleLabel="Copy installer download and plan commands" />
      <p><Link to="/docs/install">Read prerequisites, consent, and uninstall instructions →</Link></p>
    </section>
    <section className="home-section" id="faq">
      <h2>Know the boundaries.</h2>
      <ul className="plain-list">
        <li><strong>Alpha software.</strong> The supported local platform is {PRODUCT.platform}. Keep a recoverable copy of important data.</li>
        <li><strong>Keyed access.</strong> There is no arbitrary field filter or SQL query interface. <Link to="/developer#records">Choose keys for the reads your app needs.</Link></li>
        <li><strong>Cloud backup needs a connection.</strong> Activation needs an eligible account. Local success does not prove backup completion. <Link to="/docs/backup-recovery">Check backup and recovery requirements.</Link></li>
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
