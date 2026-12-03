import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import LiveAppRegistry from '../components/LiveAppRegistry';

// Commands are the ones `lastdb app --help` and its subcommand help list.
const CODE_REGISTRY_INSTALL = `lastdb app list
lastdb app install brain
lastdb app install brain --accept-install`;

const CODE_REGISTRY_KEEP = `lastdb app status
lastdb app status brain --check
lastdb app upgrade brain
lastdb app rollback brain`;

const CODE_TRY_BRAIN = `brain init
brain concept new caching --title "Cache" --body "chose LRU because the working set is small"
brain get caching
brain ask "what did we decide about caching?"`;

// Keep this example in step with Start.jsx and public/llms.txt.
const CODE_TRY_LASTSECRETS = `lastsecrets init
printf '%s' "$TOKEN" | lastsecrets put my-api-token \\
  --label "My API token" \\
  --provider example \\
  --purpose demo \\
  --env dev \\
  --value-stdin
lastsecrets ref my-api-token
lastsecrets list`;

const CODE_TRY_LASTSEEK = `lastdb app install lastseek --channel next
lastdb app install lastseek --channel next --accept-install
brain ask "what did we decide about caching?"`;

export default function Apps() {
  return (
    <>
      <Helmet>
        <title>Apps - LastDB</title>
        <meta
          name="description"
          content="Browse every active app on the signed LastDB App Registry: Brain, LastSecrets, LastSeek, Papercuts, People, LastCorp, LastDB Browser, and Routines. Fetched live with Ed25519 verification."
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
        <div className="fg-eyebrow">App Registry &middot; live public index &middot; macOS on Apple Silicon</div>
        <h1>Apps on LastDB</h1>
        <div className="fg-hero-row">
          <p>
            Each person runs one LastDB on their own Mac. That is a node. An app is a local program on the same Mac
            that reads and writes the node over a Unix socket. Every active listing below is fetched live from the
            signed App Registry.
          </p>
          <div className="fg-actions">
            <Link to="/docs/install" className="fg-btn fg-btn-primary">Install LastDB</Link>
            <Link to="/start" className="fg-btn">How to use it</Link>
          </div>
        </div>
      </section>

      {/* 01 ACTIVE REGISTRY */}
      <section className="fg-section" id="registry">
        <div className="fg-rail">
          01 &middot; Active Registry
          <p>
            Fetched live from the signed public index and verified in your browser. Inspect any app to review its
            declared permissions. Choose Copy install to get a command with its name and channel already filled in. Running it accepts that app’s install steps.
          </p>
        </div>
        <div className="fg-body">
          <h2>Active apps on the registry.</h2>
          <LiveAppRegistry />
          <p className="fg-note">
            <span className="bold">stable</span> entries install by default. <span className="bold">next</span> entries install
            with <span className="bold">--channel next</span>. Registry build metadata records publication provenance; it does not require an exact local build match.
          </p>
        </div>
      </section>

      {/* 02 STARTER APPS & CONSENT */}
      <section className="fg-section" id="starter">
        <div className="fg-rail">
          02 &middot; Starter &amp; Consent
          <p>How apps get on your machine.</p>
        </div>
        <div className="fg-body">
          <h2>Inspect the plan, then accept.</h2>
          <div className="fg-two">
            <p>
              An app has no server. A release is an Ed25519-signed entry in the App Registry naming the app source revision,
              declared schemas it reads and writes, and any node extensions. Install LastDB first, then choose the
              apps you want from the registry. The live catalog includes <span className="bold">Brain</span>, <span className="bold">LastSecrets</span>, and LastSeek on next.
            </p>
            <p>
              The registry records publication provenance for each release. In noninteractive mode, the first{' '}
              <span className="bold">lastdb app install</span> prints the consent plan and stops; an interactive
              terminal prompts you to accept it. Repeat the command with <span className="bold">--accept-install</span>
              to build with Bun and link its commands into{' '}
              <span className="bold">~/.local/bin</span>. LastDB resolves declared dependencies first. If the plan
              changes an installed dependency, review it and repeat with the exact{' '}
              <span className="bold">--accept-dependency-plan SHA256</span> shown. Install consent alone does not
              approve that change.
            </p>
          </div>
          <div className="fg-code-stack">
            <div className="fg-code">
              <div className="fg-code-head">List, read the plan, then consent</div>
              <pre>{CODE_REGISTRY_INSTALL}</pre>
            </div>
            <div className="fg-code">
              <div className="fg-code-head">Check, upgrade, go back</div>
              <pre>{CODE_REGISTRY_KEEP}</pre>
            </div>
          </div>
          <p className="fg-note">
            <span className="bold">status --check</span> runs the app&rsquo;s own health probe.{' '}
            <span className="bold">rollback</span> switches an app back to its previous local release.
          </p>
          <p className="fg-note">
            Upgrades, rollbacks, and removals preserve the version ranges required by the other installed apps.
            LastDB refuses a change that leaves a dependency missing or outside its range.{' '}
            <span className="bold">lastdb app remove APP</span> keeps schemas and records;{' '}
            <span className="bold">--delete-data</span> removes only the separate app data folder.
          </p>
        </div>
      </section>

      {/* 03 TRY THEM */}
      <section className="fg-section" id="try">
        <div className="fg-rail">
          03 &middot; Try them
          <p>First commands after install.</p>
        </div>
        <div className="fg-body">
          <h2>First commands for core apps.</h2>
          <div className="fg-code-stack">
            <div className="fg-code">
              <div className="fg-code-head">Brain <span>write a note, read it by name, find it by keyword</span></div>
              <pre>{CODE_TRY_BRAIN}</pre>
            </div>
          </div>
          <p className="fg-note">
            <span className="bold">brain get</span> reads the note by name. <span className="bold">brain ask</span>{' '}
            can use keyword search. LastSeek adds semantic search by meaning.
          </p>
          <div className="fg-code-stack">
            <div className="fg-code">
              <div className="fg-code-head">LastSecrets <span>store a credential, print its reference</span></div>
              <pre>{CODE_TRY_LASTSECRETS}</pre>
            </div>
          </div>
          <p className="fg-note">
            The value goes in on stdin, never on the command line.
            <span className="bold"> lastsecrets ref</span> prints a <span className="bold">lastsecrets://…</span>{' '}
            reference. <span className="bold">list</span> always prints <span className="bold">value=&lt;redacted&gt;</span>.
          </p>
          <div className="fg-code-stack">
            <div className="fg-code">
              <div className="fg-code-head">LastSeek <span>read-only semantic search sidecar on the next channel</span></div>
              <pre>{CODE_TRY_LASTSEEK}</pre>
            </div>
          </div>
          <p className="fg-note">
            LastSeek streams Brain changes over the socket with zero write permissions and answers{' '}
            <span className="bold">brain ask</span> by meaning.
          </p>
          <p className="fg-more"><Link to="/start">Daily use: how to use it &rarr;</Link></p>
        </div>
      </section>

      {/* 04 YOUR OWN APP */}
      <section className="fg-section" id="yours">
        <div className="fg-rail">04 &middot; Your own app</div>
        <div className="fg-body">
          <h2>Build one on the same socket.</h2>
          <div className="fg-two">
            <p>
              The apps on this page are apps on one person&rsquo;s node. Your app uses the same socket.
              Declare a schema, then write and read records by key. That is a complete app for one person,
              and it needs no account and no subscription.
            </p>
            <p>
              The <Link to="/developer">Developer guide</Link> has the requests.
              Its sharing section explains how people <Link to="/developer#share">share a database</Link>.
              Its publishing section shows how to <Link to="/developer#publish">publish your app</Link> to the App Registry,
              which needs a paid LastDB Cloud subscription. People who install a published app pay nothing to use it.
            </p>
          </div>
          <p className="fg-more"><Link to="/developer">Developer guide &rarr;</Link></p>
        </div>
      </section>
    </>
  );
}
