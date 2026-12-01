import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import CopyBlock from '../components/CopyBlock';
import HubToMesh from '../components/HubToMesh';
import SystemOverview from '../components/SystemOverview';
import { PRODUCT, FACTS } from '../content/product';

import { QUICKSTART } from '../content/operations';

const description = 'Build apps that let people share a database by invitation. LastDB Cloud relays encrypted changes. Each device verifies the signed history it receives.';

export default function Home() {
  return <>
    <Helmet>
      <title>LastDB — Massively multi-user apps with no central database</title>
      <meta name="description" content={description} />
      <meta property="og:title" content="LastDB — Massively multi-user apps with no central database" />
      <meta property="og:description" content={description} />
      <meta name="twitter:title" content="LastDB — Massively multi-user apps with no central database" />
      <meta name="twitter:description" content={description} />
      <link rel="canonical" href="https://thelastdb.com/" />
    </Helmet>
    <header className="fg-hero home-intro">
      <p className="fg-eyebrow">{PRODUCT.stage} · {PRODUCT.platform} · Open source</p>
      <h1>Massively multi-user apps with <em>no central database.</em></h1>
      <p className="hero-sub">Build an app that lets people choose who they share data with. Their devices encrypt each change before LastDB Cloud relays it. The relay can’t read their records, and each device can check the history it receives.</p>
      <div className="fg-actions"><Link className="fg-btn fg-btn-primary" to="/developer">Build with LastDB</Link><a className="fg-btn" href="#how">See how sharing works</a></div>
    </header>
    <HubToMesh />
    <section className="home-section" id="how">
      <h2>One cookbook for your family.</h2>
      <p>You and Ben both use the same recipe app. Installing it gives Ben his own recipe box. When you invite him to the family cookbook, he can read the recipes in that database. Your private collection stays separate.</p>
    </section>
    <section className="home-section" id="share">
      <h2>Ben can suggest an edit the relay can’t read.</h2>
      <p>Ben changes the oven temperature in a family recipe. His Mac signs the proposal and encrypts it for your node. LastDB Cloud can see where to deliver it. The recipe and the new temperature are hidden from the relay.</p>
      <p>When your Mac comes online, LastDB checks Ben’s permission and the proposed edit. If it accepts the change, it signs the decision. Family members can then pick up the change through the relay and apply it to their own copies.</p>
      <Link to="/docs/sharing">How invitations, permissions, and shared edits work</Link>
    </section>
    <section className="home-section" id="code">
      <h2>How does Ben know a change is missing?</h2>
      <p>Each device signs the entries it writes to the shared log. After its first entry, each one includes the hash of that device’s previous entry. Ben’s LastDB checks the signature and follows those references before applying changes.</p>
      <p>Suppose Ben has entry 16 from your Mac. The relay delivers entry 18, which points back to 17. Ben’s Mac knows exactly which entry it needs and waits for it. If the relay alters a signed entry, verification fails.</p>
      <p>A gap tells Ben something is missing. It can’t tell him why. If the relay simply stops at 16, he needs independent evidence of a later entry to know the copy he has is out of date.</p>
      <p><a href="/explore/#part/local-approval">Explore how a node verifies entries</a> · <a href={`${PRODUCT.source}mutation_log/src/accept.rs`}>Read the verification code</a></p>
    </section>
    <section id="build" className="intent-grid" aria-label="Ways to build with LastDB">
      <article className="intent-card">
        <h2>Build for yourself</h2>
        <p>Use <Link to="/start">Brain for project decisions and LastSecrets for credentials</Link>, or write a tool for a project of your own. A tool for one person is a complete app. It works on your own data, offline, without a cloud account.</p>
        <div className="intent-links">
          <Link to="/apps">Browse the App Registry</Link>
          <Link to="/developer#schema">Write a local tool</Link>
        </div>
      </article>
      <article className="intent-card">
        <h2>Build an app for others</h2>
        <p>Publish a signed release to the App Registry. Each person reviews the permissions, installs the app by name, and runs a copy on their own machine. Your app can let them invite others to a shared database whenever they want to work together.</p>
        <div className="intent-links">
          <Link to="/developer">Develop an app</Link>
          <Link to="/docs/publishing">Publish to the registry</Link>
        </div>
      </article>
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
        <li><strong>Cloud account privacy.</strong> Your node’s public key identifies your cloud account. Stripe handles checkout. <a href="/cloud/privacy">Read the Cloud Privacy Policy.</a></li>
        <li><strong>Cloud backup needs a connection.</strong> Activation needs an eligible account. Local success does not prove backup completion. <Link to="/docs/backup-recovery">Check backup and recovery requirements.</Link></li>
        <li><strong>Search lives beside the database.</strong> {FACTS.lastseek} <Link to="/apps">Browse apps and channels.</Link></li>
      </ul>
      <details><summary>See what runs on your device and what the relay handles</summary><SystemOverview /></details>
    </section>
    <section className="home-section" id="publish">
      <h2>Who pays to publish an app?</h2>
      <p>The developer needs a <Link to="/cloud#pricing">LastDB Cloud subscription</Link> to list a release. Other people can install and use the published app for free.</p>
      <p><Link to="/docs/publishing">Publish an app</Link> · <Link to="/features">See current capabilities</Link> · <Link to="/blog">Read the engineering history</Link> · <Link to="/about">Meet LastDB</Link></p>
      <p className="dim">Current behavior is documented against <a href={PRODUCT.source}>{PRODUCT.revision.slice(0, 9)}</a>, reviewed {PRODUCT.reviewed}. An installed release may be older.</p>
    </section>
  </>;
}
