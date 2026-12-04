import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import CopyBlock from '../components/CopyBlock';
import { FACTS, PRODUCT } from '../content/product';
import { APP_SOCKET_READ, CLI_READ_ONE, HEALTH, LIST_KEYS, READ_ONE, SCHEMA_DECLARE, WRITE_CREATE, WRITE_INLINE_FILE, WRITE_REPLACE } from '../content/apiExamples';

function Code({ head, children }) {
  return <div className="fg-code"><div className="fg-code-head">{head}</div><CopyBlock text={children} /></div>;
}

function GuideSection({ id, number, title, children }) {
  return <section className="fg-section" id={id}><div className="fg-rail">{number} · {title}</div><div className="fg-body">{children}</div></section>;
}

export default function Developer() {
  return <>
    <Helmet>
      <title>Developer Guide - LastDB</title>
      <meta name="description" content="Build a LastDB app with the current keyed app API, then share a database or publish a signed app." />
      <link rel="canonical" href="https://thelastdb.com/developer" />
    </Helmet>
    <section className="fg-hero">
      <div className="fg-eyebrow">Developer guide · {PRODUCT.stage} · reviewed {PRODUCT.reviewed}</div>
      <h1>Build an app on <em>your own LastDB.</em></h1>
      <div className="fg-hero-row">
        <p>Start with a notes app for yourself. Give a note a key, save it on your Mac, then read it back. You can keep using the app locally or publish it for other people to run with their own notes.</p>
        <div className="fg-actions">
          <a href="#starter" className="fg-btn fg-btn-primary">Create an app</a>
          <Link to="/docs/install" className="fg-btn">Install LastDB</Link>
        </div>
      </div>
      <nav className="fg-more" aria-label="On this page">Start: <a href="#starter">Create an app</a>. API reference: <a href="#concepts">Concepts</a> · <a href="#health">Health</a> · <a href="#schema">Schema</a> · <a href="#records">Read and write</a> · <a href="#list">List keys</a> · <a href="#batching">Batching</a> · <a href="#cli">Command line</a> · <a href="#errors">Errors</a> · <a href="#share">Sharing</a> · <a href="#publish">Publishing</a></nav>
    </section>

    <section className="fg-section" id="starter">
      <div className="fg-rail">Start here</div>
      <div className="fg-body">
        <h2>Create your first app.</h2>
        <p>Use an Apple Silicon Mac with <Link to="/docs/install">LastDB installed</Link>, Bun, and Python 3. Start in a folder where you want to keep your app source.</p>

        <p>Create a TypeScript notes app with a schema and a write/read example:</p>
        <Code head="Starter app and local check">{`lastdb app new notes-app
cd notes-app
bun install
lastdb dev check --json`}</Code>
        <p>The local check prepares an isolated node, installs the app, and runs its probe. You can then edit the generated notes app. It does not publish anything or use your personal database.</p>
        <details><summary>Starter contents and release compatibility</summary>
          <p>The checkout includes a manifest, a <code>Note</code> schema, a write/read example, and a GitHub Actions workflow. The starter pins <code>@lastdb/app-sdk</code> 0.27.0. Check <code>lastdb dev --help</code> on your installed release; these commands describe the reviewed source.</p>
          <p><code>lastdb dev init</code> creates the same starter. <code>lastdb app new</code> also accepts <code>--dir</code>; its default is <code>./&lt;app-id&gt;</code>. The local check runs the manifest’s prepare, install, and probe steps, not registry release verification.</p>
          <p><a href={`${PRODUCT.source}lastdb_node/src/bin/lastdb/app_cmds/advisor/new_app.rs`}>Starter command source →</a></p>
        </details>
        <p className="fg-more"><a href="#schema">Understand schemas and requests →</a> · <Link to="/docs/sharing">Add sharing →</Link> · <Link to="/docs/publishing">Publish the app →</Link></p>
      </div>
    </section>

    <GuideSection id="concepts" number="01" title="Purpose and model">
      <h2>Purpose, inputs, outputs, and limits.</h2>
      <div className="fg-two"><p><strong>Purpose.</strong> Store app data locally in named schemas, then address each record by a declared key.</p><p><strong>Inputs and outputs.</strong> Send JSON over the owner socket or a registered app socket. Reads return one result per request item. Writes return applied revisions or a pending proposal.</p></div>
      <p><strong>Guarantees.</strong> A record replacement supplies the complete record and uses a revision condition; create requires an absent key. For directly permitted writes, the reply follows the local disk commit. It does not say cloud sync is complete. Ordinary file sync on macOS does not promise survival of every power cut; see the <Link to="/docs/how-storage-works#contract">storage boundary</Link>.</p>
      <p><strong>Limits.</strong> There is no unkeyed record query. A paged <code>keys_only</code> read lists primary keys for one schema. It does not return records. Each write request accepts up to 1,024 mutations and the app socket accepts an 8 MiB body. An inline file is limited to 64 KiB.</p>
      <dl className="fg-faq"><div><dt>Schema</dt><dd>A named record type with fields and a primary key. It can mark fields for alternate lookup or sorted reads.</dd></div><div><dt>Record</dt><dd>The complete field values at one primary key.</dd></div><div><dt>Revision</dt><dd>The version token returned by a read. A replace or delete must send the revision it read.</dd></div><div><dt>Database</dt><dd>Omit <code>database</code> to use the personal database. Name a database to address its records.</dd></div></dl>
      <details><summary>Source revisions and API contracts</summary><p className="fg-note">Source review: {PRODUCT.reviewed} at <a href={`${PRODUCT.source}docs/app-api.md`}>the behavioral guide</a>, <a href={`${PRODUCT.source}contracts/lastdb_api/`}>the Rust wire contract</a>, and the <a href={`${PRODUCT.source}contracts/snapshots/lastdb-app-api.openapi.json`}>generated app API contract</a>. These describe this source revision, not every released version. The socket protocol is API 55 (minimum 52); the app API remains version 1. For persisted home files, see the <a href={`${PRODUCT.source}docs/home-format.md`}>home format guide</a> and <a href={`${PRODUCT.source}contracts/snapshots/disk-format.manifest.json`}>disk format manifest</a>. The non-relay ExeMem cloud HTTP contracts for auth, app registry, and node releases are in <a href={`${PRODUCT.source}contracts/exemem_cloud_api/`}>the cloud API crate</a> and its <a href={`${PRODUCT.source}contracts/snapshots/exemem-cloud.openapi.json`}>OpenAPI snapshot</a>.</p></details>
    </GuideSection>

    <GuideSection id="health" number="02" title="Check the node">
      <h2>Use the owner socket for setup.</h2><p className="fg-lede">The owner socket serves health and setup routes. The app socket serves the record API for an installed app with a registered grant. Current source places both sockets at the home root; these examples also accept the older released layout under data/.</p>
      <Code head="Health">{HEALTH}</Code>
      <p className="fg-note">A successful health response reports <code>status: ok</code>. See the <Link to="/docs">Docs</Link> for install and node status details.</p>
    </GuideSection>

    <GuideSection id="schema" number="03" title="Declare a schema">
      <h2>Declare before you write.</h2><p className="fg-lede">This owner-socket example declares a hash-key schema. The body uses the current <code>/api/apps/declare-schema</code> shape.</p>
      <Code head="POST /api/apps/declare-schema">{SCHEMA_DECLARE}</Code>
      <p className="fg-note">Use the app id as the namespace. The response includes the canonical schema name and whether LastDB registered or reused its definition. This route is owner-only. An app with the databases extension can declare through its declare_schema action, subject to the selected database’s permissions.</p>
      <p>Apps can declare different subsets of one schema. LastDB combines compatible fields and keeps fields omitted from a declaration. The reply’s identity describes the resulting installed schema. This does not make record writes partial: a replacement still needs every field you want to keep. See the <a href="/explore/#part/local-schema-declaration">declaration contract</a> for compatibility and key-mark permissions.</p>
    </GuideSection>

    <GuideSection id="records" number="04" title="Read and write">
      <h2>Create, read, then replace with its revision.</h2><p>These owner-socket commands continue the local setup example. After accepted app installation, application code uses its registered app socket as shown below.</p>
      <div className="fg-code-stack"><div><Code head="Create · POST /v1/write">{WRITE_CREATE}</Code><p className="fg-note">Create succeeds only when the key is absent. A direct-write list commits together or reports a conflict. The app socket limits the request body to 8 MiB; a member proposal accepts one mutation.</p></div><div><Code head="Read by primary key · POST /v1/read">{READ_ONE}</Code><p className="fg-note">The matching result contains the complete record and its <code>revision</code>. A record read names a primary or alternate key, or a range. Key listing uses the separate keys_only form below.</p></div><div><Code head="Replace · pass the revision from the read">{WRITE_REPLACE}</Code><p className="fg-note">Replace sends the complete new record. If its revision is stale, LastDB returns <code>409 conflict</code>; read again and resolve the change.</p></div></div>
      <h3>Open a second Terminal and read your note.</h3>
      <Code head="Read from the LastDB CLI">{CLI_READ_ONE}</Code>
      <p>After the replacement, look for <code>Revised title</code> and <code>Updated text</code> in the returned fields. The CLI reads the record you created above. You can close the first Terminal.</p>
      <details><summary>Use the registered app socket</summary><Code head="Installed app · registered notes grant required">{APP_SOCKET_READ}</Code><p>The app must be installed and hold a grant for this schema. Declaring a schema through the owner socket does not register that grant; setting the header alone does not authorize access.</p></details>
      <details><summary>Attach a small inline file</summary><Code head="Write · inline file path, at most 64 KiB">{WRITE_INLINE_FILE}</Code><p>Replace the example path with a regular file outside the LastDB home. LastDB reads that file on write. A non-<code>keys_only</code> read returns <code>inline_file.data</code> as standard base64 with the file metadata. A regular <code>file</code> stays a path reference; its bytes do not pass through the app API.</p></details>
      <details><summary>Use the Rust app client</summary>
        <p><code>lastdb_app_client</code> uses the same app API and grants as the TypeScript SDK. This revision is 0.27.0; crates.io currently lists 0.26.0, so use the Git dependency for the source shown here:</p>
        <Code head="Cargo.toml dependency">{`[dependencies.lastdb_app_client]
git = "https://github.com/EdgeVector/lastdb"
rev = "${PRODUCT.revision}"`}</Code>
        <p>This example reads the note created above. Run it in the owner tutorial context, or launch it with the registered notes app grant:</p>
        <Code head="Rust · read and handle the item result">{`use lastdb_app_client::{Client, Key, Read, Result};

fn main() -> Result<()> {
    let client = Client::connect("notes")?;
    let answers = client.read(&[
        Read::key("notes/Note", Key::hash("n1")),
    ])?;
    for answer in answers {
        for note in answer.into_records()?.records {
            println!("{}", note.record);
        }
    }
    Ok(())
}`}</Code>
        <p>Calls block; use a blocking worker in an async app. <code>Client::connect</code> discovers the socket without checking compatibility. The owner-only <code>require_api_version</code> method checks the version explicitly; registered app launches use their declared interface checks.</p>
        <p><code>node_status</code> and <code>node_ops</code> run the installed <code>lastdb</code> command and return its JSON. They clear the app socket overrides; the command resolves the node home. Check the status reply’s <code>running</code> field. These helpers do not add owner routes to the app socket.</p>
        <p>A write returns <code>Applied</code> or <code>Pending</code>. Database actions use JSON bodies. See the <a href={`${PRODUCT.source}lastdb_app_client/src/client.rs`}>Rust client</a> and <a href={`${PRODUCT.source}lastdb_app_client/src/wire.rs`}>request and reply types</a>.</p>
      </details>
      <p className="fg-note">LastDB computes alternate keys from marked fields in the record. Writes must omit <code>alternates</code>; app-supplied named addresses are no longer accepted.</p>
    </GuideSection>

    <GuideSection id="list" number="05" title="List keys">
      <h2>Page through primary keys.</h2><Code head="POST /v1/read · keys_only">{LIST_KEYS}</Code><p className="fg-note">The result contains keys and an opaque <code>next_cursor</code>. Send that cursor as <code>cursor</code> until the reply returns null. The default page is 100; the maximum is 1000. Read each record by key when you need its fields.</p>
    </GuideSection>

    <GuideSection id="batching" number="06" title="Batch requests">
      <h2>Send independent work in lists.</h2><p className="fg-lede">Each endpoint accepts one list. A list with one item is still a list. One read call can hold at most 64 reads. Direct-write calls must fit the request body limit; the app socket allows 8 MiB.</p><div className="fg-two"><p>A read response preserves item order. Each item returns its own records, keys, or error, so one missing key does not hide other read results.</p><p>A direct-write list is all-or-nothing and must target one database. A member proposal accepts one mutation. A stale revision returns a conflict with the failed item index and reason. Read again before retrying.</p></div>
      <details><summary>Split a long list with Rust</summary>
        <p><code>read_many(reads, Retry::default())</code> sends groups of at most 64 reads and keeps their order. <code>write_many(mutations, Retry::default())</code> sends batches of at most 64 mutations, targeting 4 MiB of serialized mutations per batch. One larger mutation travels alone and still must fit the server limits.</p>
        <p><strong>A split write is not one transaction.</strong> Earlier accepted batches remain when a later batch fails. <code>SplitWriteError</code> reports those batches, the failed range, and the mutations never sent. A pending batch is a proposal, not an applied record. Member proposals still accept only one mutation, so a multi-mutation batch is refused.</p>
        <p>Use one <code>write</code> call when direct writes must commit together. After a timeout, inspect the records before resending. See the <a href={`${PRODUCT.source}lastdb_app_client/src/batch.rs`}>batching contract</a>.</p>
      </details>
    </GuideSection>

    <GuideSection id="cli" number="07" title="Command line">
      <h2>Use the CLI for direct reads.</h2><Code head="Examples">{`lastdb status\nlastdb get notes/Note --key-hash n1\nlastdb get-keys notes/Note --limit 100`}</Code><p className="fg-note"><code>lastdb get</code> reads one record. <code>lastdb get-keys</code> lists schema keys. Use the HTTP app API from application code.</p>
    <details><summary>Use an isolated developer session</summary><p><code>lastdb dev up</code> starts a separate node and local relay for the current project. Use <code>lastdb dev --session NAME up --preset org</code> for a People owner-and-members session.</p><Code head="Developer session">{`lastdb dev up --json
lastdb dev status --json
lastdb dev exec owner -- lastdb status`}</Code><p>Sessions keep their own database homes and app directories. <code>status --json</code> reports each node’s database, readiness, build, and owner/app socket paths. <code>down</code> stops the processes and retains their data. <code>down --delete</code> also removes that session’s private directory. Python 3 is required. These commands describe the reviewed source; check <code>lastdb dev --help</code> on your installed release.</p><p>For an app checkout with <code>lastdb-app.json</code>, place its schemas and register its declared access, then run your app command with its grant:</p><Code head="Replace the path, app ID, and command for your checkout">{`lastdb dev install owner /path/to/notes-app
lastdb dev exec --as-app notes-app owner -- node /path/to/notes-app/main.js
lastdb dev down`}</Code><p>Install does not build, publish, or activate an app release. <code>--as-app</code> selects the app socket and registered ID; ordinary <code>dev exec</code> runs in the owner context. Separate data directories are not a security sandbox.</p><p><a href={`${PRODUCT.source}scripts/dev/session.py`}>Session implementation</a></p></details>

      <details><summary>Run an installed app on one database</summary>
        <p>An operator can prepare the installed app's schemas for a named database, then run it with a socket bound to that database. Replace the database name, installed app ID, and command below:</p>
        <Code head="Database-bound launch">{`lastdb --db work app prepare notes-app
lastdb --db work app run notes-app ./bin/notes-app`}</Code>
        <p>The launcher supplies a database-specific app data directory. Omitted database fields use the bound database; an explicit selector must resolve to it. Normal app grants still apply. A node restart closes bound sockets, so launch the app again after restart.</p>
      </details>
      <details><summary>Run a shared notes example</summary>
        <p>Install LastDB, Node.js and Bun. In an empty folder save <a href="/examples/shared-notes.mjs" download>shared-notes.mjs</a>, then run these commands. The example creates a named session with a local relay and three isolated nodes. It uses each participant’s owner socket to demonstrate database permissions.</p>
        <Code head="Shared notes · released JavaScript SDK">{`npm install --save-exact @lastdb/app-sdk@0.27.0
node shared-notes.mjs`}</Code>
        <p>The reader cannot write. The writer holds a write grant, so the note applies directly while the owner is offline and the reader folds it. After the owner starts again, the owner reads the same note. The example stops the session and keeps its sample data. To reopen it, use <code>lastdb dev --session NAME up</code> with the name printed at startup.</p>
      </details>
      <details><summary>Use the hosted DEV relay</summary>
        <p>A new session can use LastDB Cloud’s ExeMem DEV relay. This creates a separate DEV account for each node instead of starting a local relay:</p>
        <Code head="New named session · hosted DEV">{`lastdb dev --session cloud-dev up --env dev --json
lastdb dev --session cloud-dev status --json
lastdb dev --session cloud-dev down`}</Code>
        <p>The session keeps its chosen relay. Use a new name to change relays; <code>--env prod</code> is refused. Status reports the account and relay URL. Those fields identify the connection; they do not prove recovery.</p>
        <p>The hosted DEV operation currently qualifies one node. Use the local relay for the org walkthrough. <code>down --delete</code> removes only the local session; it does not delete hosted DEV accounts or cloud data. See the <a href={`${PRODUCT.source}scripts/dev/session.py`}>connection and cleanup implementation</a>.</p>
      </details>
    </GuideSection>

    <GuideSection id="errors" number="08" title="Handle errors">
      <h2>Use the status and error code.</h2><p className="fg-lede">HTTP errors include an error code and message. A stale write condition returns <code>409 conflict</code>; an unkeyed read is refused because a scan does not exist.</p><div className="fg-two"><p>For a conflict, read the record again and decide whether to retry with its new revision.</p><p>On the app socket, check that the app is installed and its grant names the schema for the requested read or write.</p></div>
      <p>Read batches can return HTTP 200 with an error on one item. When an alternate key is still being filled after a wait of up to ten seconds, that item has code <code>key_filling</code>. A whole-request refusal uses HTTP 400 and <code>Retry-After: 1</code>. The TypeScript SDK’s <code>isKeyFilling</code> helper recognizes both forms; your app decides when to retry. Primary-key reads and other keys do not wait.</p>
      <p><code>schema_absent</code> means this node does not hold that exact schema. A whole-call refusal uses HTTP 404; a batched read puts the error on its item. Install or declare the schema before retrying. A missing record in an existing schema instead returns no records. TypeScript’s <code>isSchemaAbsent</code> and Rust’s <code>is_schema_absent</code> recognize the code.</p>
      <details><summary>Retry busy refusals without repeating unknown writes</summary>
        <p>TypeScript’s <code>isBusy</code> recognizes <code>busy</code>, <code>upgrading</code>, and <code>birth_pending</code>. Rust’s <code>retry_busy</code> also recognizes HTTP 503. Its default budget is four attempts with a growing wait starting at 50 ms. A supplied <code>Retry-After</code> takes precedence, capped at ten seconds.</p>
        <p>Rust’s retry helper returns conflicts, missing-schema errors, and transport failures immediately. A timeout does not say whether a write committed. Read the records before deciding what to send again. Keep the same proposal ID and body when retrying a proposal. For read-item busy errors, use <code>fail_on_busy</code> inside the closure, or convert the selected item there. TypeScript supplies error predicates, not an automatic retry loop.</p>
      </details>
      <details><summary>Other request limits</summary>
        <p>A read request holds at most 64 items. Pages default to 100 records or keys and cap at 1,000. A write request accepts at most 1,024 mutations. Changes pages default to and cap at 500 entries; each database keeps the newest 250,000 change entries. Each manifest access list holds at most 256 names. The generated contract exposes these values as <code>x-lastdb-limits</code>.</p>
      </details>
      <p>Rust’s optional <code>retry_key_filling</code> helper retries only that error, for a bounded number of attempts. Convert read items with <code>into_records</code> or <code>into_keys</code> inside its closure so item errors reach the helper. Other errors return immediately. See the <a href={`${PRODUCT.source}lastdb_app_client/src/retry.rs`}>retry contract</a>.</p>
    </GuideSection>

    <GuideSection id="share" number="09" title="Share a database">
      <h2>Share through an owner-signed grant.</h2><p className="fg-lede">A share link registers the receiver's database. A publisher-signed grant controls relay access and whether a member can propose or write directly. Read the complete <Link to="/docs/sharing">Sharing guide</Link> for link acceptance, grants, renewal, relay processing, and limits.</p><p className="fg-more"><Link to="/docs/sharing">Open database sharing guide →</Link></p>
    </GuideSection>

    <GuideSection id="publish" number="10" title="Publish an app">
      <h2>Publish a signed registry entry.</h2><p className="fg-lede">A published app runs on each person's machine. Its manifest declares app identity, version, dependencies, schemas, and access. Read the complete <Link to="/docs/publishing">Publishing guide</Link> for manifest fields, signing, compatibility checks, consent, and release behavior.</p><p className="fg-more"><Link to="/docs/publishing">Open app publishing guide →</Link></p>
    </GuideSection>

    <section className="fg-section"><div className="fg-rail">Next</div><div className="fg-body"><h2>Continue.</h2><p className="fg-more"><Link to="/docs">Install and node health →</Link> · <Link to="/apps">App catalog →</Link> · <a href="/explore/#diagram">Explore LastDB →</a></p><p className="fg-note">{FACTS.reads} {FACTS.writes}</p></div></section>
  </>;
}
