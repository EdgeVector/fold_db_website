import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import CopyBlock from '../components/CopyBlock';
import LiveAppRegistry from '../components/LiveAppRegistry';

// Commands are the ones `lastdb app --help` and its subcommand help list.
const CODE_REGISTRY_INSTALL = `lastdb app list
lastdb app install brain
lastdb app install brain --accept-install`;

export default function Apps() {
  return (
    <>
      <Helmet>
        <title>Apps - LastDB</title>
        <meta
          name="description"
          content="Find apps for your own LastDB. Browse the live signed catalog, review an app’s requirements, and copy its install command."
        />
        <meta property="og:title" content="Apps - LastDB" />
        <meta
          property="og:description"
          content="Live catalog of signed apps on the LastDB App Registry, with declared schema permissions and install commands."
        />
        <link rel="canonical" href="https://thelastdb.com/apps" />
      </Helmet>

      {/* HERO */}
      <section className="fg-hero">
        <div className="fg-eyebrow">Apps &middot; macOS on Apple Silicon</div>
        <h1>Apps on LastDB</h1>
        <div className="fg-hero-row">
          <p>
            Keep notes, manage credentials, or search your data. Choose an app that runs on your Mac with your own LastDB. The catalog below shows the releases available now.
          </p>
          <div className="fg-actions">
            <Link to="/docs/install" className="fg-btn fg-btn-primary">Install LastDB</Link>
            <Link to="/start" className="fg-btn">How to use it</Link>
          </div>
        </div>
      </section>

      {/* 01 ACTIVE REGISTRY */}
      <section className="fg-section app-catalog" id="registry">
        <div className="fg-rail">
          01 &middot; Active Registry
        </div>
        <div className="fg-body">
          <h2>Active apps on the registry.</h2>
          <p>
            Open an app to see its install command, required apps, and permissions. Install LastDB first, then review the app’s prerequisites and install plan. Copy install accepts the chosen app’s steps; dependency changes need their own approval.
          </p>
          <LiveAppRegistry />
          <p className="fg-note">
            <span className="bold">stable</span> entries install by default. <span className="bold">next</span> entries install
            with <span className="bold">--channel next</span>. Open an app to see access permissions and publication details.
          </p>
        </div>
      </section>

      <section className="fg-section" id="starter">
        <div className="fg-rail">02 &middot; Installation</div>
        <div className="fg-body">
          <h2>Review the plan, then install.</h2>
          <p>Use an Apple Silicon Mac with LastDB installed. Apps may need tools such as Git and Bun; review the prerequisites in your chosen app’s install plan.</p>
          <p>In an interactive terminal, installation asks for consent. In noninteractive mode it prints the plan and stops. Add <code>--accept-install</code> after reviewing the steps. Here is an example with Brain:</p>
          <CopyBlock text={CODE_REGISTRY_INSTALL} />
          <details><summary>Dependencies, upgrades, and removal</summary>
            <p>LastDB resolves declared dependencies first. If a plan installs or changes another app, review it and repeat with the exact <code>--accept-dependency-plan SHA256</code> shown. Install consent alone does not approve dependency changes. <Link to="/docs/install#app-dependencies">Read the setup approval steps</Link>.</p>
            <CopyBlock text={`lastdb app status brain --check
lastdb app upgrade brain
lastdb app rollback brain`} />
            <p><code>status --check</code> runs the app’s health probe. Rollback selects the previous local release. Updates refuse changes that break another installed app’s required version range.</p>
            <p><code>lastdb app remove APP</code> preserves schemas and records. <code>--delete-data</code> removes only the separate app data folder.</p>
          </details>
        </div>
      </section>
      <section className="fg-section" id="try">
        <div className="fg-rail">03 &middot; Next steps</div>
        <div className="fg-body">
          <div className="fg-cards">
            <div className="fg-cardx fg-c1"><h3><Link to="/start">Use your apps</Link></h3><p>Write a note, store a credential, or connect an agent through MCP.</p></div>
            <div className="fg-cardx fg-c2" id="yours"><h3><Link to="/developer#starter">Build your own</Link></h3><p>Create a TypeScript app that uses your local LastDB. Add sharing or publish it when you are ready.</p></div>
          </div>
        </div>
      </section>
    </>
  );
}
