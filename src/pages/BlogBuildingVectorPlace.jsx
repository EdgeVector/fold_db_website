import { Link } from "react-router-dom";
import ArchFigure from "../components/ArchFigure";
import { Helmet } from "react-helmet-async";
import Section from "../components/Section";

// Technical line drawings aligned with Prism site.css tokens (no inline colours or fonts).
const SVG_DEFS = `
  <defs>
    <pattern id="vp-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <line x1="0" y1="0" x2="0" y2="7" stroke="var(--diagram-hatch)" stroke-width="1"/>
    </pattern>
    <marker id="vp-arrow-ink" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 z" fill="var(--diagram-ink)"/>
    </marker>
    <marker id="vp-arrow-accent" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 z" fill="var(--accent-soft)"/>
    </marker>
  </defs>`;

const SVG_OPEN = (vb) =>
  `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;max-width:660px;display:block;margin:0 auto;background:transparent;font-family:var(--diagram-mono)">${SVG_DEFS}`;

// Fig 1 — Four independent LastDB nodes syncing one VectorPlace canvas through a blind relay.
const FOUR_NODES_SVG = `${SVG_OPEN("0 0 660 350")}
  <!-- writer -->
  <rect x="18" y="28" width="154" height="114" fill="var(--diagram-paper)" stroke="var(--accent-soft)" stroke-width="1.5"/>
  <text x="95" y="52" text-anchor="middle" fill="var(--diagram-ink)" font-size="11" letter-spacing="1.2">WRITER NODE</text>
  <text x="95" y="70" text-anchor="middle" fill="var(--diagram-dim)" font-size="9.5">role: write</text>
  <text x="95" y="96" text-anchor="middle" fill="var(--diagram-ink)" font-size="9.5">direct signed stream</text>
  <text x="95" y="112" text-anchor="middle" fill="var(--diagram-dim)" font-size="9.5">works with owner offline</text>
  <text x="95" y="130" text-anchor="middle" fill="var(--accent-soft)" font-size="9.5">506 ms to reader</text>

  <!-- contributor -->
  <rect x="18" y="182" width="154" height="114" fill="var(--diagram-paper)" stroke="var(--diagram-ink)" stroke-width="1" stroke-dasharray="4 3"/>
  <text x="95" y="206" text-anchor="middle" fill="var(--diagram-ink)" font-size="11" letter-spacing="1.2">CONTRIBUTOR</text>
  <text x="95" y="224" text-anchor="middle" fill="var(--diagram-dim)" font-size="9.5">role: submit</text>
  <text x="95" y="250" text-anchor="middle" fill="var(--diagram-ink)" font-size="9.5">sealed proposal</text>
  <text x="95" y="266" text-anchor="middle" fill="var(--diagram-dim)" font-size="9.5">Layer 2: own records only</text>
  <text x="95" y="284" text-anchor="middle" fill="var(--diagram-dim)" font-size="9.5">1.3–2.3 s via owner</text>

  <!-- relay -->
  <rect x="248" y="64" width="164" height="196" fill="url(#vp-hatch)" stroke="var(--diagram-dim)" stroke-width="1" stroke-dasharray="4 3"/>
  <rect x="262" y="110" width="136" height="104" fill="var(--diagram-paper)" stroke="var(--diagram-ink)" stroke-width="1"/>
  <text x="330" y="138" text-anchor="middle" fill="var(--diagram-ink)" font-size="11" letter-spacing="1.2">BLIND RELAY</text>
  <text x="330" y="158" text-anchor="middle" fill="var(--diagram-dim)" font-size="9.5">encrypted logs only</text>
  <text x="330" y="174" text-anchor="middle" fill="var(--diagram-dim)" font-size="9.5">no query engine</text>
  <text x="330" y="190" text-anchor="middle" fill="var(--diagram-dim)" font-size="9.5">no canvas logic</text>

  <!-- owner -->
  <rect x="488" y="28" width="154" height="114" fill="var(--diagram-paper)" stroke="var(--accent-soft)" stroke-width="1.5"/>
  <text x="565" y="52" text-anchor="middle" fill="var(--diagram-ink)" font-size="11" letter-spacing="1.2">OWNER NODE</text>
  <text x="565" y="70" text-anchor="middle" fill="var(--diagram-dim)" font-size="9.5">role: owner</text>
  <text x="565" y="96" text-anchor="middle" fill="var(--diagram-ink)" font-size="9.5">direct write + grants</text>
  <text x="565" y="112" text-anchor="middle" fill="var(--diagram-dim)" font-size="9.5">settles submit inbox</text>
  <text x="565" y="130" text-anchor="middle" fill="var(--diagram-dim)" font-size="9.5">publishes snapshots</text>

  <!-- reader -->
  <rect x="488" y="182" width="154" height="114" fill="var(--diagram-paper)" stroke="var(--diagram-ink)" stroke-width="1"/>
  <text x="565" y="206" text-anchor="middle" fill="var(--diagram-ink)" font-size="11" letter-spacing="1.2">READER NODE</text>
  <text x="565" y="224" text-anchor="middle" fill="var(--diagram-dim)" font-size="9.5">role: read</text>
  <text x="565" y="250" text-anchor="middle" fill="var(--diagram-ink)" font-size="9.5">local replica on disk</text>
  <text x="565" y="266" text-anchor="middle" fill="var(--diagram-dim)" font-size="9.5">0.4 ms offline search</text>
  <text x="565" y="284" text-anchor="middle" fill="var(--diagram-dim)" font-size="9.5">local mute + replay</text>

  <!-- edges -->
  <line x1="172" y1="92" x2="246" y2="128" stroke="var(--accent-soft)" stroke-width="1.5" marker-end="url(#vp-arrow-accent)"/>
  <text x="208" y="96" text-anchor="middle" fill="var(--accent-soft)" font-size="9">signed write</text>

  <line x1="172" y1="234" x2="246" y2="202" stroke="var(--diagram-ink)" stroke-width="1.25" stroke-dasharray="4 3" marker-end="url(#vp-arrow-ink)"/>
  <text x="206" y="236" text-anchor="middle" fill="var(--diagram-dim)" font-size="9">sealed proposal</text>

  <line x1="412" y1="126" x2="486" y2="90" stroke="var(--diagram-ink)" stroke-width="1.25" marker-end="url(#vp-arrow-ink)"/>
  <line x1="486" y1="112" x2="412" y2="148" stroke="var(--accent-soft)" stroke-width="1.5" marker-end="url(#vp-arrow-accent)"/>
  <text x="450" y="90" text-anchor="middle" fill="var(--diagram-dim)" font-size="9">inbox</text>
  <text x="454" y="148" text-anchor="middle" fill="var(--accent-soft)" font-size="9">published</text>

  <line x1="412" y1="202" x2="486" y2="234" stroke="var(--accent-soft)" stroke-width="1.5" marker-end="url(#vp-arrow-accent)"/>
  <text x="450" y="238" text-anchor="middle" fill="var(--accent-soft)" font-size="9">all streams</text>

  <text x="18" y="332" fill="var(--diagram-dim)" font-size="9.5">Each VectorPlace UI talks only to its own local lastdbd over apps.sock — the four web servers never talk to each other.</text>
</svg>`;

// Fig 2 — Spatial HashRange tiles + Protected Diagrams / Open Review.
const PROTECTED_REVIEW_SVG = `${SVG_OPEN("0 0 660 280")}
  <!-- tile t:0:0 -->
  <rect x="20" y="24" width="380" height="214" fill="none" stroke="var(--diagram-dim)" stroke-width="1" stroke-dasharray="5 4"/>
  <text x="34" y="44" fill="var(--diagram-dim)" font-size="10" letter-spacing="1">HASH KEY: t:0:0  (1024 × 1024 WORLD UNITS)</text>

  <!-- service card created by owner -->
  <rect x="44" y="68" width="196" height="72" fill="var(--diagram-paper)" stroke="var(--accent-soft)" stroke-width="1.5"/>
  <text x="58" y="92" fill="var(--diagram-ink)" font-size="11">ExeMem Relay</text>
  <text x="58" y="110" fill="var(--diagram-dim)" font-size="9.5">kind: card · created_by: owner</text>
  <text x="58" y="128" fill="var(--accent-soft)" font-size="9">range: 017964…#card-1</text>

  <!-- sticky note created by contributor -->
  <rect x="172" y="162" width="206" height="60" fill="var(--diagram-paper)" stroke="var(--diagram-ink)" stroke-width="1.25"/>
  <text x="186" y="184" fill="var(--diagram-ink)" font-size="10.5">RFC Review Sticky</text>
  <text x="186" y="202" fill="var(--diagram-dim)" font-size="9.5">kind: sticky · created_by: contributor</text>

  <!-- right side: Layer 2 outcomes -->
  <rect x="430" y="42" width="210" height="76" fill="var(--diagram-paper)" stroke="var(--diagram-ink)" stroke-width="1" stroke-dasharray="4 3"/>
  <text x="444" y="64" fill="var(--diagram-ink)" font-size="10">Contributor drags owner card</text>
  <text x="444" y="82" fill="var(--diagram-dim)" font-size="9.5">403 not_record_creator</text>
  <text x="444" y="100" fill="var(--diagram-dim)" font-size="9.5">UI snaps card back intact</text>

  <rect x="430" y="148" width="210" height="76" fill="var(--diagram-paper)" stroke="var(--accent-soft)" stroke-width="1.5"/>
  <text x="444" y="170" fill="var(--accent-soft)" font-size="10">Contributor edits own sticky</text>
  <text x="444" y="188" fill="var(--diagram-ink)" font-size="9.5">202 pending → owner settles</text>
  <text x="444" y="206" fill="var(--diagram-dim)" font-size="9.5">propagates to all readers</text>

  <line x1="240" y1="88" x2="428" y2="80" stroke="var(--diagram-ink)" stroke-width="1" stroke-dasharray="3 3" marker-end="url(#vp-arrow-ink)"/>
  <line x1="378" y1="192" x2="428" y2="188" stroke="var(--accent-soft)" stroke-width="1.5" marker-end="url(#vp-arrow-accent)"/>

  <text x="20" y="264" fill="var(--diagram-dim)" font-size="9.5">One schema (vectorplace/Element). No custom ACL server. Record ownership comes straight from LastDB Layer 2.</text>
</svg>`;

const VECTORPLACE_REPO = "https://github.com/EdgeVector/vectorplace";

function Ext({ href, children }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}

export default function BlogBuildingVectorPlace() {
  return (
    <article className="blog-post">
      <Helmet>
        <title>Building VectorPlace: A Multiplayer Canvas With No Central Database - LastDB</title>
        <meta
          name="description"
          content="What we learned designing, building, and shipping VectorPlace — a multi-user vector architecture canvas, sticky-note review board, and stamp mural over LastDB with zero centralized database."
        />
        <meta
          property="og:title"
          content="Building VectorPlace: A Multiplayer Canvas With No Central Database"
        />
        <meta
          property="og:description"
          content="One HashRange schema, four independent local nodes, 506 ms direct writes, Layer 2 protected diagram reviews, and the real rough edges we hit shipping it to the App Registry."
        />
        <link
          rel="canonical"
          href="https://thelastdb.com/blog/building-vectorplace"
        />
      </Helmet>

      <p>
        <Link to="/blog" className="link-btn">
          &larr; Journal
        </Link>
      </p>

      <h1 className="tagline">
        Building VectorPlace: A Multiplayer Canvas With No Central Database
      </h1>

      <p className="post-meta dim">
        <time dateTime="2026-12-04">December 4, 2026</time> &middot; Product &amp; design
      </p>

      <p className="bold white">
        Most local-first demos are two-person todo lists. To actually stress-test
        LastDB&rsquo;s grants-only sharing and App Registry, we wanted something
        where you immediately feel other users in the same space &mdash; fun
        enough to click around in ten seconds, useful enough for real engineering
        work, and far simpler than rebuilding Git.
      </p>

      <p>
        We built{" "}
        <Ext href={VECTORPLACE_REPO}>
          <strong>VectorPlace</strong>
        </Ext>
        : a multiplayer vector architecture canvas, sticky-note review board,
        and stamp mural where every participant runs against their own local
        LastDB replica. There is no central Postgres, no WebSocket room server,
        no central search cluster, and no backend ACL service. Four completely
        independent <code>lastdbd</code> nodes sync through a blind encrypted
        relay while every pan, zoom, search, export, and replay runs locally on
        disk.
      </p>

      <p>
        This post is what worked, what surprised us, what broke along the way,
        and what is still unproven.
      </p>

      <ArchFigure
        svg={FOUR_NODES_SVG}
        caption="Fig. 1 — Four independent nodes sharing one VectorPlace database. Each UI connects only to its own local apps.sock; the relay routes encrypted logs and never parses canvas state."
      />

      <h2>Start with a skeptical design spike</h2>

      <p>
        Before writing UI code, we checked the idea against LastDB&rsquo;s real
        storage and sharing invariants instead of assuming a generic cloud
        backend. Four constraints shaped the whole architecture from hour one:
      </p>

      <ul>
        <li>
          <span className="bold white">No log-history replay API.</span> LastDB
          keeps current values only; applied log entries are discarded locally
          and trimmed on the relay after routine snapshots. An early assumption
          that we would get &ldquo;free edit-history time-lapse from the
          mutation log&rdquo; did not survive contact with the code. Ordering
          append-mostly records by <code>created_ms</code> still gives us a
          clean local creation-order replay without touching historical logs.
        </li>
        <li>
          <span className="bold white">
            Snapshot trims punish tiny high-frequency writes.
          </span>{" "}
          Routine owner snapshots fire every 25,000 entries and trim covered
          relay entries immediately; a laptop returning from sleep catches up by
          soft-restarting its daemon to install the snapshot. Streaming mouse
          coordinates or per-pixel edits would thrash users&rsquo; nodes.
          Committing coarse-grained objects &mdash; one simplified B&eacute;zier
          sketch, stamp, service card, sticky note, or Mermaid batch per record
          &mdash; keeps log volume 20&times; to 50&times; lower.
        </li>
        <li>
          <span className="bold white">
            One mutation per <code>submit</code> proposal.
          </span>{" "}
          Direct writers can send multi-mutation atomic batches, while a{" "}
          <code>submit</code> proposal carries one mutation at a time. That
          directly guided how cross-tile drags and batch Mermaid imports work
          for each role.
        </li>
        <li>
          <span className="bold white">
            No immediate revoke on <code>write</code> grants.
          </span>{" "}
          Direct writers hold whole-record last-writer-wins until their grant
          end passes. Rather than inventing central moderation, every client
          stores muted <code>created_by</code> keys locally in{" "}
          <code>LASTDB_APP_DATA</code> &mdash; hiding spam instantly without
          mutating the shared database.
        </li>
      </ul>

      <h2>One HashRange schema for an infinite canvas</h2>

      <p>
        The entire canvas lives in a single schema,{" "}
        <code>vectorplace/Element</code>, declared in{" "}
        <code>lastdb-app.json</code> with zero schema advisor warnings:
      </p>

      <pre>
        <code>{`primary key: HashRange
  hash  = "t:<col>:<row>"              // 1024 × 1024 spatial tile
  range = "<14-digit-created_ms>#<id>" // chronological z-order per tile`}</code>
      </pre>

      <p>
        Every element carries its bounding box, a kind (<code>sketch</code>,{" "}
        <code>stamp</code>, <code>diagram</code>, <code>text</code>,{" "}
        <code>sticky</code>, <code>card</code>, or <code>frame</code>), and a
        sanitized JSON array of vector primitives under 48 KiB. Nothing ever
        inserts raw untrusted SVG strings into the DOM; the client constructs
        every SVG element via <code>createElementNS</code> from validated
        primitives.
      </p>

      <p>
        To keep structured blocks editable without breaking existing records or
        triggering migrations, cards, sticky notes, and frames embed a small
        validated <code>meta</code> primitive alongside their rendered geometry.
        That let us evolve from playful neon stamps into double-click-editable
        architecture blocks with zero schema changes.
      </p>

      <p>
        Incremental updates run over <code>POST /v1/x/changes</code> (which
        works identically on owned and received databases), passing{" "}
        <code>refresh: true</code> while a browser tab is active so the local
        daemon pulls fresh relay turns promptly, then batch-reading changed keys
        in chunks of 64.
      </p>

      <h2>The biggest surprise: Protected Diagrams + Open Review</h2>

      <p>
        Going in, the split between <code>write</code> and <code>submit</code>{" "}
        looked like friction we would have to explain away. Once we added
        Service Cards, Sticky Notes, and drag-to-move, it turned out to be a
        cleaner collaboration primitive than hosted whiteboards offer out of the
        box.
      </p>

      <ArchFigure
        svg={PROTECTED_REVIEW_SVG}
        caption="Fig. 2 — Core team members (write) build and rearrange the architecture diagram. Reviewers (submit) drop and edit their own signed sticky notes while LastDB Layer 2 blocks accidental edits to anyone else's cards."
      />

      <p>
        In a four-node local org (<code>lastdb dev up --preset org</code>), we
        measured the actual behavior across separate <code>lastdbd</code>{" "}
        daemons syncing over the loopback relay:
      </p>

      <ul>
        <li>
          <span className="bold white">
            Direct <code>write</code> with owner stopped:
          </span>{" "}
          <code>writer</code> placed a 928-byte stamp directly onto its own
          signed stream while <code>owner</code> was shut down.{" "}
          <code>reader</code> synced and rendered it in{" "}
          <strong>506 ms</strong>.
        </li>
        <li>
          <span className="bold white">
            Sealed <code>submit</code> proposal settlement:
          </span>{" "}
          <code>contributor</code> dropped a sticky note while{" "}
          <code>owner</code> was offline; it stayed <code>pending</code> with a
          pulsing dashed outline. Starting <code>owner</code> settled and
          replicated it to <code>reader</code> in <strong>1.27 s</strong>{" "}
          (2.29&ndash;2.35 s end-to-end from a browser click).
        </li>
        <li>
          <span className="bold white">Layer 2 drag and delete protection:</span>{" "}
          When <code>contributor</code> tried dragging or deleting an{" "}
          <code>owner</code>-created <code>ExeMem Relay</code> card, LastDB
          refused with HTTP <code>403 not_record_creator</code> and the UI
          snapped the card right back. Dragging and editing{" "}
          <code>contributor</code>&rsquo;s own yellow RFC sticky note proposed
          and settled cleanly.
        </li>
        <li>
          <span className="bold white">Local-first search:</span> Pressing{" "}
          <code>&#8984;K</code> filtered all frames, service cards, sticky
          notes, authors, and tiles in <strong>0.4 ms</strong> offline and flew
          the camera directly to the match.
        </li>
      </ul>

      <h2>Playfulness gets the click; scriptable utility makes it stick</h2>

      <p>
        Neon stamps and live sync blooms make the zero-central-DB story obvious
        in ten seconds, but nobody keeps a doodle toy open on Tuesday morning.
        Adding real diagramming tools &mdash; drag-to-move with{" "}
        <code>Shift</code> grid snapping, port-snapping arrows, named frames,{" "}
        <code>&#8984;K</code> search, one-click standalone SVG export for PRs,
        and an in-app multi-canvas switcher &mdash; pushed it over the line from
        demo to usable tool.
      </p>

      <p>
        The most interesting consequence wasn&rsquo;t even a UI feature. Because
        VectorPlace sits directly on a local LastDB socket with a CLI,{" "}
        <strong>AI agents and shell scripts are first-class drawers</strong>:
      </p>

      <pre>
        <code>{`# An agent lays out an editable architecture diagram onto a shared canvas
vectorplace import-mermaid architecture.mmd --frame "LastDB Sharing Architecture"

# A local script flips one service card's live status; every teammate sees it sync
vectorplace update --tile t:0:0 --range <range_key> \\
  --status warn --subtitle "Direct Stream · 506ms sync"`}</code>
      </pre>

      <p>
        An agent can read a repository, drop an editable Mermaid flowchart onto
        your team&rsquo;s shared canvas, and let humans rearrange the boxes and
        attach signed sticky-note reviews on top &mdash; no OAuth dance, no
        hosted whiteboard API tokens, and no lock-in because one click copies
        clean SVG back out.
      </p>

      <h2>What shipping a real app exposed in our own stack</h2>

      <p>
        The developer inner loop held up well: going from{" "}
        <code>lastdb dev init vectorplace</code> through four-node org testing,{" "}
        <code>lastdb dev check --json</code>,{" "}
        <code>lastdb app publish --env prod</code>, and a clean isolated
        install from S3 took one working session with zero cloud boilerplate.
      </p>

      <p>
        At the same time, dogfooding a brand-new public app immediately caught
        real rough edges that synthetic proofs did not:
      </p>

      <ul>
        <li>
          <span className="bold white">
            The website was still reading frozen v1 registry lists.
          </span>{" "}
          Right after <code>vectorplace 0.1.0</code> went live on{" "}
          <code>next</code> and <code>stable</code> and installed cleanly via{" "}
          <code>lastdb app install</code>, it did not appear on{" "}
          <Link to="/apps">thelastdb.com/apps</Link>. Modern manifests carry a{" "}
          <code>dependencies</code> map, which the registry puts in the signed
          v2 catalogue (<code>releases.json</code> /{" "}
          <code>releases.signed.json</code>) and omits from legacy v1 lists.
          Filing the papercut prompted our decision to deprecate v1 list
          projections altogether and landed the website v2 migration minutes
          later.
        </li>
        <li>
          <span className="bold white">
            Catalog fallback in <code>lastdb app review</code>.
          </span>{" "}
          A stale 404 commit pointer on an older catalog entry caused{" "}
          <code>lastdb app review --env prod</code> to fall back to offline
          vocabulary advice instead of skipping the unreachable listing (filed
          as a papercut).
        </li>
        <li>
          <span className="bold white">Two small SDK paper edges.</span>{" "}
          <code>databases(list)</code> reports a 32-character{" "}
          <code>user_hash</code> while records stamp the 64-character Ed25519{" "}
          <code>created_by</code> node key, so optimistic writes needed a quick
          local readback to match author colors identically across nodes; and{" "}
          <code>@lastdb/app-sdk@0.27.0</code> didn&rsquo;t yet expose the
          daemon&rsquo;s newer <code>refresh: true</code> flag on{" "}
          <code>db.changes()</code>, so VectorPlace feature-detects it over{" "}
          <code>udsTransport</code> with clean fallback.
        </li>
      </ul>

      <Section title="What is still unproven">
        <p>
          Four local nodes syncing in half a second proves the programming model
          and the UX, not internet-scale crowd load. Two hard questions remain
          open for the next round of measurement:
        </p>
        <ul>
          <li>
            <span className="bold white">
              Hundreds of simultaneous direct writers.
            </span>{" "}
            We have proven 3,001 members in a grant roster, but 3,001 readers is
            very different from 200&ndash;500 active <code>write</code> streams
            all polling and appending at once. Measuring multi-writer stream
            fan-out against <code>submit</code> fan-in on a local{" "}
            <code>reference_relay</code> is next.
          </li>
          <li>
            <span className="bold white">
              Open stranger onboarding without a signup server.
            </span>{" "}
            Public read links (<code>any</code>) carry <code>read</code> only.
            Opening a community canvas where strangers can draw immediately
            still needs either People invitations or a lightweight
            publisher-side grant dispenser issuing short-lived{" "}
            <code>submit</code> grants.
          </li>
        </ul>
      </Section>

      <h2>Try it yourself</h2>

      <p>
        VectorPlace <code>0.1.0</code> is published on the public LastDB App
        Registry (<code>stable</code> and <code>next</code>) and open source at{" "}
        <Ext href={VECTORPLACE_REPO}>EdgeVector/vectorplace</Ext>:
      </p>

      <pre>
        <code>{`lastdb app install vectorplace
vectorplace`}</code>
      </pre>

      <p>
        Running <code>vectorplace</code> with no arguments starts a local server
        against your LastDB node, picks an open port starting at{" "}
        <code>3100</code>, and opens your browser. From there you can sketch on
        your personal database, import a Mermaid diagram, or switch into a
        shared database to watch strokes and sticky notes sync with no central
        database in sight.
      </p>

      <hr className="decorative-rule" aria-hidden="true" />

      <p className="dim">
        Related:{" "}
        <Link to="/blog/one-database-layered-grants">
          One Database, Two Layers of Permission
        </Link>
        {" · "}
        <Link to="/blog/how-sharing-works">How Sharing Works</Link>
        {" · "}
        <Link to="/apps">App Registry</Link>
        {" · "}
        <Link to="/blog">Journal index</Link>
      </p>

      <p>
        <Link to="/blog" className="link-btn">
          &larr; Journal
        </Link>
      </p>
    </article>
  );
}
