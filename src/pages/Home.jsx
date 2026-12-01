import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import CopyBlock from '../components/CopyBlock';
import HubToMesh from '../components/HubToMesh';
import SystemOverview from '../components/SystemOverview';
import { PRODUCT, FACTS, COMMANDS } from '../content/product';

export default function Home() {
  return <>
    <Helmet>
      <title>LastDB — Multi-user apps without a central database</title>
      <meta name="description" content="Run apps on your own Mac, build tools for your projects, or publish an app for others to install. Each person keeps their data in their own LastDB." />
      <link rel="canonical" href="https://thelastdb.com/" />
    </Helmet>
    <header className="fg-hero home-intro">
      <div className="fg-eyebrow">{PRODUCT.stage} · {PRODUCT.platform} · Open source</div>
      <h1>Multi-user apps with <em>no central database.</em></h1>
      <div className="fg-hero-row">
        <p>Your app runs on each person’s Mac, alongside their data. You can build it for yourself, give it to someone else, or use it together by sharing a database. Each person chooses what to share.</p>
        <div className="fg-actions">
          <a href="#install" className="fg-btn fg-btn-primary">Install LastDB</a>
          <a href="#build" className="fg-btn">Build with LastDB</a>
        </div>
      </div>
    </header>
    <HubToMesh />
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
        <p>Publish a signed release to the App Registry. Each person reviews the permissions, installs the app by name, and runs a copy on their own machine. Their records stay with them.</p>
        <div className="intent-links">
          <Link to="/developer">Develop an app</Link>
          <Link to="/docs/publishing">Publish to the registry</Link>
        </div>
      </article>
    </section>
    <section className="home-section" id="how">
      <h2>Where does an app keep its data?</h2>
      <p>Say you build a recipe box. You save a recipe and close the app. The recipe stays in LastDB on your Mac. When you reopen the app offline, it can still read that recipe.</p>
      <p>When Ben installs your recipe box from the registry, he gets the same code and starts his own collection. Each copy talks to LastDB on its own Mac. You can distribute the app without running a database for everyone who uses it.</p>
      <SystemOverview />
      <p><a href="/explore/#diagram">Explore the apps, local database, and cloud relay</a></p>
    </section>
    <section className="home-section" id="code">
      <h2>How does the recipe box work?</h2>
      <p>The app declares a recipe schema with fields for a title and ingredients. It gives each recipe a key so it can reopen that exact record. When you edit the ingredients, the app sends the updated recipe with the revision it read. LastDB can tell if another edit got there first.</p>
      <Link to="/developer#records">See the requests for creating, reading, and updating a record</Link>
    </section>
    <section className="home-section" id="share">
      <h2>What if you want to cook from the same collection?</h2>
      <p>Create a family recipe database and invite Ben to it. The invitation is for that whole database. Recipes you keep in your personal database stay there.</p>
      <p>If you grant Ben permission to suggest changes, his edits travel through LastDB Cloud encrypted. Your Mac, as the owner of the shared database, checks his proposals when it’s online. Once it accepts a change, the other members can see it.</p>
      <p><Link to="/docs/sharing">Share a database by invitation</Link> · <Link to="/cloud">Cloud backup, pricing, and setup</Link></p>
      <p>Local use needs no account. LastDB Cloud identifies your node by its public key and asks for no name, email, or phone number at signup. Stripe handles checkout. <a href="/cloud/privacy">See which account and payment details LastDB Cloud keeps.</a></p>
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
        <li><strong>Cloud is a separate step.</strong> Activation needs an eligible account. Local success does not prove backup completion. <Link to="/docs/backup-recovery">Check backup and recovery requirements.</Link></li>
        <li><strong>Search lives beside the database.</strong> {FACTS.lastseek} <Link to="/apps">Browse apps and channels.</Link></li>
      </ul>
    </section>
    <section className="home-section" id="publish">
      <h2>Who pays to publish an app?</h2>
      <p>The developer needs a <Link to="/cloud#pricing">LastDB Cloud subscription</Link> to list a release. Other people can install and use the published app for free.</p>
      <p><Link to="/docs/publishing">Publish an app</Link> · <Link to="/features">See current capabilities</Link> · <Link to="/blog">Read the engineering history</Link> · <Link to="/about">Meet LastDB</Link></p>
      <p className="dim">Current behavior is documented against <a href={PRODUCT.source}>{PRODUCT.revision.slice(0, 9)}</a>, reviewed {PRODUCT.reviewed}. An installed release may be older.</p>
    </section>
  </>;
}
