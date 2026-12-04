import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import ArchFigure from '../components/ArchFigure';

const SOURCE_REVISION = '11104cccf6c42b4140b945565491fad03a707e38';
const source = (path) => `https://github.com/EdgeVector/lastdb/blob/${SOURCE_REVISION}/${path}`;

// Monochrome technical drawings. Palette and font definitions live in site.css.
const openFigure = (height, title, description) => `
<svg viewBox="0 0 480 ${height}" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="title description"
  style="width:100%;height:auto;max-width:600px;display:block;margin:0 auto;font-family:var(--diagram-mono)">
  <title id="title">${title}</title>
  <desc id="description">${description}</desc>
  <defs>
    <pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <line x1="0" y1="0" x2="0" y2="7" stroke="var(--diagram-hatch)" stroke-width="1"/>
    </pattern>
    <marker id="arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="8" markerHeight="8" orient="auto">
      <path d="M1 1 L7 4 L1 7" fill="none" stroke="var(--diagram-ink)" stroke-width="1"/>
    </marker>
  </defs>`;

const DATABASE = `${openFigure(390, 'One database, grants above it', 'An owner-signed grant applies to one database identity. Local records on your device, encrypted history in the cloud relay, and local records on a member device belong to that same database.')}
  <g fill="none" stroke="var(--diagram-ink)" stroke-width="1">
    <path d="M96 28 H360 L384 52 V112 H96 Z M360 28 V52 H384"/>
    <path d="M240 112 V138 M240 169 V182" stroke-dasharray="4 4"/>
    <path d="M32 174 V190 M32 182 H448 M448 174 V190"/>
    <path d="M80 182 V242 M240 182 V242 M400 182 V242"/>
    <path d="M20 254 V310 A60 12 0 0 0 140 310 V254" fill="url(#hatch)"/>
    <ellipse cx="80" cy="254" rx="60" ry="12" fill="var(--diagram-paper)"/>
    <path d="M180 254 V310 A60 12 0 0 0 300 310 V254" fill="url(#hatch)"/>
    <ellipse cx="240" cy="254" rx="60" ry="12" fill="var(--diagram-paper)"/>
    <path d="M340 254 V310 A60 12 0 0 0 460 310 V254" fill="url(#hatch)"/>
    <ellipse cx="400" cy="254" rx="60" ry="12" fill="var(--diagram-paper)"/>
  </g>
  <g fill="var(--diagram-ink)">
    <rect x="78" y="180" width="4" height="4"/><rect x="238" y="180" width="4" height="4"/><rect x="398" y="180" width="4" height="4"/>
  </g>
  <g fill="var(--diagram-ink)" text-anchor="middle" font-size="18">
    <text x="240" y="62">OWNER-SIGNED GRANTS</text>
    <text x="240" y="91" fill="var(--diagram-dim)" font-size="16">who + allowed operations</text>
    <text x="240" y="163">ONE DATABASE ID</text>
    <text x="80" y="350">LASTDB</text>
    <text x="240" y="350">CLOUD RELAY</text>
    <text x="400" y="350">LASTDB</text>
  </g>
  <g fill="var(--diagram-dim)" text-anchor="middle" font-size="15">
    <text x="80" y="375">your records</text>
    <text x="240" y="375">encrypted history</text>
    <text x="400" y="375">member records</text>
  </g>
</svg>`;

const VERIFICATION = `${openFigure(510, 'Stored by the relay, verified by the node', 'A member sends a signed entry. The relay gates the request using identity, current grants, and operation type. A receiving node independently checks signatures, cited grants, history, and decrypted content before applying a direct change. A proposal waits for the owner to accept it.')}
  <g fill="none" stroke="var(--diagram-ink)" stroke-width="1">
    <path d="M28 24 H216 L236 44 V94 H28 Z M216 24 V44 H236"/>
    <path d="M132 94 V134" marker-end="url(#arrow)"/>
    <rect x="28" y="142" width="424" height="108"/>
    <path d="M132 250 V294" marker-end="url(#arrow)"/>
    <rect x="28" y="302" width="424" height="134"/>
    <path d="M132 436 V480" marker-end="url(#arrow)"/>
  </g>
  <g fill="var(--diagram-ink)" font-size="18">
    <text x="48" y="54">SIGNED ENTRY</text>
    <text x="48" y="79" fill="var(--diagram-dim)" font-size="16">author + grant</text>
    <text x="48" y="174">RELAY</text>
    <text x="48" y="205" fill="var(--diagram-dim)" font-size="16">Identity · current role</text>
    <text x="48" y="230" fill="var(--diagram-dim)" font-size="16">Allowed operation · own stream</text>
    <text x="152" y="280" fill="var(--diagram-dim)" font-size="15">encrypted payload</text>
    <text x="48" y="334">RECEIVING NODE</text>
    <text x="48" y="365" fill="var(--diagram-dim)" font-size="16">Signature · cited grant · history</text>
    <text x="48" y="390" fill="var(--diagram-dim)" font-size="16">Decrypt · validate the change</text>
    <text x="48" y="415" fill="var(--diagram-dim)" font-size="16">Proposal? Owner must accept it.</text>
    <text x="152" y="487">APPLY VALID CHANGE</text>
  </g>
</svg>`;

export default function BlogOneDatabaseLayeredGrants() {
  return (
    <article className="blog-post unified-database-post">
      <Helmet>
        <title>One Database, Two Layers of Permission - LastDB</title>
        <meta name="description" content="LastDB and LastDB Cloud share one database model. Signed grants define who can access a database and what they can do, with independent checks at the relay and on local nodes." />
        <meta property="og:title" content="One Database, Two Layers of Permission" />
        <meta property="og:description" content="One database across devices and cloud. Separate grants for access, different kinds of writes, and nodes that verify for themselves." />
        <link rel="canonical" href="https://thelastdb.com/blog/one-database-layered-grants" />
      </Helmet>

      <p><Link to="/blog" className="link-btn">&larr; Journal</Link></p>
      <h1 className="tagline">One Database, Two Layers of Permission</h1>
      <p className="post-meta dim"><time dateTime="2026-12-04">December 4, 2026</time> &middot; Product &amp; design</p>

      <p className="bold white">LastDB and LastDB Cloud are parts of one product, built around the same database. Your devices hold records. The cloud relay carries encrypted history between them. Sharing adds grants over that database: who can access it, and what they can do.</p>

      <h2>The database stays the database.</h2>
      <p>A database has an identity, schemas, records, and signed history. That identity stays the same when you connect another device or invite another person. Sharing does not require copying the records into a separate shared database.</p>
      <p>LastDB runs on each device and serves the records held there. LastDB Cloud stores and relays encrypted changes and snapshots. Devices use that history to catch up. Their local copies can temporarily differ while sync is in progress; they still belong to the same database.</p>
      <p>The same storage and sync model handles a database you use alone and one you share. Grants change who participates. They do not change what a database is.</p>

      <ArchFigure svg={DATABASE} caption="Fig. 1 — One identity across local records and cloud history. Grants govern participation." />

      <h2>Layer 1: who can read and write?</h2>
      <p>The database owner signs grants for other identities. A grant names the database, the recipient, a role, and an expiry. The relay uses those grants to control access. Nodes also keep and verify them as part of the database&rsquo;s signed history.</p>
      <p>Read access covers the whole database. It is not a field-by-field view or a filtered set of records. A recipient needs the information required to decrypt the data as well as permission to fetch it. An invitation link supplies connection information; the owner&rsquo;s signed grant establishes authority.</p>
      <p>Read and write permission are different. Someone can follow a database without being allowed to change it. Giving someone a write role also does not make them its owner.</p>

      <h2>Layer 2: what kind of write?</h2>
      <p>&ldquo;Can write&rdquo; needs a more precise answer. LastDB distinguishes these member roles. They express both layers of permission in the signed grant.</p>
      <dl className="grant-role-list">
        <div><dt>Read</dt><dd>Read the database. Cannot submit proposals or publish changes.</dd></div>
        <div><dt>Submit</dt><dd>Read and propose new records, or changes to records this member created. The owner&rsquo;s node checks each proposal before publishing an accepted change.</dd></div>
        <div><dt>Write</dt><dd>Read and publish record changes directly on the member&rsquo;s own signed stream, including attachments. These writes do not wait for the owner to accept a proposal.</dd></div>
      </dl>
      <p>The owner retains control of grants, schema changes, snapshots, and relay cleanup. A member&rsquo;s Write grant permits record changes, not changes to the database&rsquo;s authority.</p>
      <p>For a shared project, a reader can follow the work. A Submit member can propose a new note and later propose edits to their own note. A Write member can edit the project&rsquo;s records directly. All three work with the same database.</p>

      <h2>The relay checks. The node checks again.</h2>
      <p>The relay authenticates the caller and checks the operation against the grants currently in force. A reader cannot upload a direct write. A Submit member cannot turn a proposal into a direct write. A writer cannot deposit an entry under another identity or issue an owner&rsquo;s grant.</p>
      <p>These admission rules are shared code used by the relay and the local node. The local node checks its authority before signing or sending a write. But the relay cannot inspect encrypted record contents, so it cannot make every decision about a change.</p>
      <p>A receiving node verifies the entry&rsquo;s signature, database identity, links to prior history, and the signed grant it cites. It checks whether that grant authorizes that kind of entry at its signed position in history. It then decrypts and validates the content. Missing history makes an entry wait; an invalid entry does not become a valid write just because the relay stored it.</p>

      <ArchFigure svg={VERIFICATION} caption="Fig. 2 — Relay admission and local verification are separate checks. Storage is not acceptance." />

      <p>Submit adds a record-level decision. The member&rsquo;s node checks that the proposed change is allowed and refers to the record state it knows. The owner&rsquo;s node repeats the check against its own state before publishing the change. If the record changed in between, the proposal may be refused. Uploading a proposal is not the same as committing it.</p>
      <p>A direct Write change commits locally and reaches other devices through sync. Each receiving node verifies it independently. The cloud carries the proof; it does not replace that proof with a verdict the devices must trust.</p>

      <h2>What that trust boundary means.</h2>
      <p>A relay cannot manufacture an owner-signed grant or a valid signature for someone else&rsquo;s write. Nodes can reject unauthorized history even if a relay forwards it. They still depend on the relay for delivery: it can delay or withhold data. Independent verification protects the authority of a change; it does not guarantee availability.</p>
      <p>Read access also has a lasting consequence: a recipient can keep data they already downloaded. Grants expire, and stopping renewal lets an existing grant reach its end; it does not instantly revoke that grant or erase someone&rsquo;s copy.</p>
      <p>The result is a consistent way to reason about the product: one database across LastDB and LastDB Cloud, signed grants that define participation, and local nodes that decide what history they can accept.</p>

      <details className="post-source-notes">
        <summary>Source notes &amp; implementation status</summary>
        <p>This article describes the merged LastDB source reviewed on December 4, 2026, at revision <code>{SOURCE_REVISION.slice(0, 9)}</code>. This is a source-based explanation, not verification of a particular deployed cloud release. LastDB is in alpha and under heavy development.</p>
        <ul>
          <li><a href={source('lastdb_node/src/log_sync/personal/database.rs')}>One database sync model</a></li>
          <li><a href={source('contracts/mutation_log/src/admission.rs')}>Shared relay and node admission rules</a></li>
          <li><a href={source('contracts/mutation_log/src/auth.rs')}>Authority for direct writes and proposals</a></li>
          <li><a href={source('lastdb_node/src/log_sync/proposal/rule.rs')}>Proposal checks on member and owner nodes</a></li>
          <li><a href={source('lastdb_node/src/log_sync/personal/incoming.rs')}>Independent verification and content validation</a></li>
          <li><a href={source('lastdb_node/src/log_sync/chain_grant.rs')}>Grant expiry and renewal</a></li>
        </ul>
      </details>
      <p className="dim">Continue with <Link to="/docs/sharing">the sharing guide</Link>, explore <Link to="/cloud">LastDB Cloud</Link>, or see <Link to="/explore/">how the layers fit together</Link>.</p>
      <p><Link to="/blog" className="link-btn">&larr; Journal</Link></p>
    </article>
  );
}
