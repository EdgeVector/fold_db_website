import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useMemo, useState } from 'react';

// Posts are dated writing. Keep every entry, its link, its date, and its order.
const POSTS = [
  {
    slug: 'how-sharing-works',
    title: 'How Sharing Works: A Log You Write and a Shadow Log They Write',
    date: '2026-11-18',
    blurb:
      'You write to a publisher log that everyone reads. Everyone else writes to a shadow log that only you read, and your own node decides which of their changes to apply. The two logs, what the node checks, the signed member entries, what the cloud can see, and what is still a limit.',
  },
  {
    slug: 'we-deleted-the-molecules',
    title: 'We Deleted the Molecules',
    date: '2026-11-17',
    blurb:
      'LastDB used to store one record as about ten keys: an atom per field value, a counter per atom, a tip per field. Now a record is one key. At the switch the database came out 33% to 42% smaller per record, and p95 on cold batch reads and batch writes fell by 70% or more in our local comparison, while warm concurrent reads stayed flat. The CI runs behind every number, where the figures stand today, what we gave up, and everything that does not match.',
  },
  {
    slug: 'the-lastdb-app-registry',
    title: 'The LastDB App Registry: Install by Proof',
    date: '2026-09-21',
    blurb:
      'LastDB now has an app registry. lastdb app install <name> gives you the newest app commit that was proved with the LastDB build on your machine, read from one static signed file. What a proved pair is, how a row gets written, why install stops rather than falls back, and the commands to start.',
  },
  {
    slug: 'rows-that-expire',
    title: 'Rows That Expire',
    date: '2026-09-21',
    blurb:
      'LastDB can now give any schema a lifetime, set on the node and never on the published schema. Why the lifetime is a local setting, how one sweep pass selects and purges without a scan, why the first pass reaped zero rows, and the three-plane shape that lets telemetry, health samples, and job history live in LastDB without growing it forever.',
  },
  {
    slug: 'the-backup-that-wouldnt-commit',
    title: "The Backup That Wouldn't Commit",
    date: '2026-08-04',
    blurb:
      'Every sealed piece of the primary database was already in the cloud, but restore had no official tip. One half-finished migration left production rejecting tip flips; the fix was merged and still not served until we cleared a canary that routed 100% of traffic to the old build.',
  },
  {
    slug: 'memory-first-disk-later',
    title: 'Memory First, Disk Later',
    date: '2026-07-30',
    blurb:
      'Our data measured under a gigabyte; reading one record took three seconds. In one working session we inverted the order of authority — memory becomes the primary, disk the diary. Point reads 2,970ms → 48ms, the write pipeline seconds → under twenty milliseconds, measured on clones of the real production database, incident included.',
  },
  {
    slug: 'last-store',
    title: 'Last Store',
    date: '2026-07-29',
    blurb:
      'LastDB no longer sits on a single opaque embedded bag for local bytes. Last Store is our own local engine: segment files, named collections, hash groups, and compact that actually reclaims disk. Why we left the previous store, what we measured, and what that means for you.',
  },
  {
    slug: 'checking-every-shelf',
    title: 'Checking Every Shelf',
    date: '2026-07-29',
    blurb:
      'Our own board and knowledge apps got slow. First theory: semantic search. Real bug: hot reads walked every hash group because their scan keys had no shelf label. What we measured, what we fixed, and the before/after — list ~11s → ~1s, card show ~8s → tens of ms.',
  },
  {
    slug: 'kanban-factory',
    title: 'The Factory Floor',
    date: '2026-07-16',
    blurb:
      'We built a live theater for our real Kanban board: cards hop lanes when work actually moves, scheduled jobs show up as a crew with personalities, and the only animation that fires is a real delta — not fake motion to look busy. Screen recording included.',
  },
  {
    slug: 'thin-tips-and-honest-history',
    title: 'Thin Tips and Honest History',
    date: '2026-07-16',
    blurb:
      'We slimmed current-field pointers, stopped writing a fat mutation log by default, and kept real per-key history as a small tip-version chain. Same reads and multi-device last-writer-wins; less bulk for free — and a clearer story about where the bytes go.',
  },
  {
    slug: 'the-thrash-was-in-the-order',
    title: 'The Thrash Was in the Order',
    date: '2026-07-15',
    blurb:
      'Re-enabled cloud sync after a memory incident; thrashed again. Status said download=0 and pending was thousands deep. We capped downloads, then the outbox — and never reached upload. Root cause: one tick downloaded every registered shared log before any personal upload, on a node with ~20 stale org registrations. What we changed (personal-first, per-tick scoped cap, no force-admit oversize) and the misreads to avoid next time.',
  },
  {
    slug: 'the-stop-work-order',
    title: 'The Stop-Work Order',
    date: '2026-07-13',
    blurb: 'A decommissioning report. Over three days we removed 275,958 lines of Rust — 61% of the total — while the agent fleet continued normal operations on everything else. The coordination mechanism was a single machine-readable stop-work order: a P0 Situation with named blocked actions that every agent checks before changing anything, plus Kanban cards to keep the removal small and revertable, Brain to keep the decisions on file, and a responder routine verifying progress every few hours — including the one card that slipped the fence and was moved back within minutes. The readings: −515,831 lines across 1,548 files, CI merge gate 2.5 → 1.2 minutes, full suite 11 → 6.3 minutes, and a release channel that went from a four-hour DMG pipeline with zero green tags in its final week to a seven-minute tarball.',
  },
  {
    slug: 'the-fix-was-subtraction',
    title: 'The Fix Was Subtraction',
    date: '2026-07-05',
    blurb: 'The slowest thing in our own tooling wasn’t a missing feature — it was a small tower of fixes, each one correct, each added to survive a mistake nobody had noticed. To read one record by name, the client hauled the whole collection over the wire, a thousand-plus rows, and kept one. Around that scan had grown a retry loop (the scan flaked), a fast-miss heuristic (retrying every absent row was expensive), and a retry cap (a fresh collection stalled the loop). Every layer defended the scan; none defended anything the reader needed. And the store served a keyed read the whole time — one row off the index in hundredths of a second. Replacing the scan didn’t tune the tower, it deleted it: 20s → 0.1s, and less code than before. On measuring per-phase before you name a cause — we blamed load with the CPU 62% idle, then the auth handshake that failed in 0.03s — and on how complexity accretes to defend a wrong assumption.',
  },
  {
    slug: 'read-me-dont-run-me',
    title: 'Read Me, Don’t Run Me',
    date: '2026-07-03',
    blurb: 'A Markdown code fence is a promise to a human — “here’s roughly the command I mean” — and an instruction to a machine: run this, verbatim. We build LastDB with a fleet of agents that read their own skill and card files and shell out the commands inside them, which means those files are documentation and script at once. Then prose lands inside a ```bash fence — a heading, a bullet, a card header — and the shell tries to run English. Sometimes it errors; sometimes it quietly “succeeds”; worst case an agent wraps the whole block in eval. The fix isn’t a rule in a style guide — it’s a lint that walks every shell fence line by line and refuses prose on a command line, before anything runs. Injection, moved up a floor: into the documents we hand to machines.',
  },
  {
    slug: 'declared-not-registered',
    title: 'Declared, Not Registered',
    date: '2026-07-03',
    blurb: 'A central schema registry is a phone call you have to make before you’re allowed to work: publish the shape upstream, wait for the world to acknowledge the name. We deleted the call. An app now declares its schema to its own node, and the name it gets back is exactly the one the central registry would assign — the same 64 characters — because a schema’s canonical name is a fingerprint of its shape, not a registrar’s decree. How content-addressing makes local declaration and central registration converge without ever consulting each other, the small per-app adapter the node keeps, and the honest last inch we’re still closing.',
  },
  {
    slug: 'the-second-binary',
    title: 'The Second Binary',
    date: '2026-07-03',
    blurb: 'Two builds of our dev tool, weeks of work apart, both reported v0.3.0 — and both were telling the truth. The investigation that started as "is the dev node up to date?" ended with "the dev node should not exist." Why a separate dev binary is a standing invitation to drift, how every reason for ours had quietly expired, and how the safety we liked about it — a playground that physically can\'t touch production data — survives the merge as construction, not discipline.',
  },
  {
    slug: 'self-hosting-the-forge',
    title: 'The Forge Comes Home',
    date: '2026-07-02',
    blurb: 'On June 23rd every merge in our org froze for hours — not a bug, a billing switch on someone else’s computer. We build a local-first database, and our own source of truth was the least local thing we owned. So we moved the monorepo to a self-hosted forge on our own disk — GitHub demoted to a warm daily mirror, twenty open PRs migrated in an evening, sixteen landed by the fleet within the hour. Plus the lesson the mirror taught us: its definition of tidy is total.',
  },
  {
    slug: 'machinery-listening-to-silence',
    title: 'Machinery Listening to Silence',
    date: '2026-07-02',
    blurb: 'Our database core carried a pub/sub event bus from an earlier design. In production it published exactly one kind of event — and ran five subscriber loops per boot, four of them waiting forever on events that never came. Worse, the unused machinery invented a bug: a committed, durable write returned to the client as an error. We deleted the whole thing — about fourteen hundred lines, seven perpetual tasks — and made the one real behavior a direct call. The cost of an abstraction you don’t use isn’t zero. It’s negative.',
  },
  {
    slug: 'the-parallelism-tax',
    title: 'The Parallelism Tax',
    date: '2026-07-02',
    blurb: 'We split our test suite into 267 parallel shards to make CI faster. It worked — and the monthly compute bill went up roughly a hundredfold, until our provider refused to start any more jobs. The catch nobody prices in: every parallel job re-pays a fixed setup cost before its first test, so parallelism buys wall-clock with money. The fix — run only what a change can touch — and the three guardrails that stop it recurring.',
  },
  {
    slug: 'n-plus-one-six-bugs',
    title: 'The N+1 That Looked Like Six Bugs',
    date: '2026-07-02',
    blurb: 'For three days our own database greeted us with a blank window, and we diagnosed six different bugs. There was one: a textbook N+1 in the data browser — one request per schema, hundreds at once — that blew through the file-descriptor budget macOS grants a GUI app and killed the embedded server seconds after every launch. The full descent: six confident wrong diagnoses, the restart reflex that re-armed the bug, the two-command A/B that isolated the descriptor budget, the five releases it took to ship one small fix — including a safety gate that failed because it matched — and the hostile-path proof at the end.',
  },
  {
    slug: 'argument-list-too-long',
    title: 'Argument List Too Long',
    date: '2026-07-01',
    blurb: 'A little script that had run cleanly a hundred times started failing every run — and the error came from the kernel, not our code. The data wasn’t wrong; there was just too much of it to hand over the way we were handing it. An invisible ceiling that scales in exact proportion to how well things are going, why the error blames the one innocent tool, and the three-line fix.',
  },
  {
    slug: 'prove-it-to-land',
    title: 'Prove It To Land',
    date: '2026-06-30',
    blurb: 'A green pull request is not proof the thing works — it is proof that some code compiled and nobody objected. When agents write and merge their own code, that gap is exactly where bugs ship from. So we closed it: nothing lands unless it proves the user-visible capability works, checked by something other than the author. The gate, and the two ways code lies about being finished.',
  },
  {
    slug: 'progress-that-reports-itself',
    title: 'Progress That Reports Itself',
    date: '2026-06-30',
    blurb: 'No one filled in a status report this week. We still know, to the feature, what shipped, what’s mid-build, and what one decision is sitting in someone’s queue — because it’s a rollup of a durable notes store, a card per feature, and the commits that actually landed, not a form anyone filled in.',
  },
  {
    slug: 'cant-not-wont',
    title: 'Can’t, Not Won’t',
    date: '2026-06-30',
    blurb: 'We wanted to hand a new user working AI chat with no API key to paste — which tempts you to run a server in the middle that reads every message. We threw that away. Here’s how we arrived at hosted chat we are physically unable to read: a blind relay that knows who but not what, a sealed enclave that knows what but not who, and the honest list of what you still have to trust.',
  },
  {
    slug: 'anatomy-of-a-sync-outage',
    title: 'Anatomy of a Sync Outage',
    date: '2026-06-28',
    blurb: 'Cloud sync went down, and the error pointed at the wrong thing entirely. What looked like one bug was three — stacked, each hiding the one behind it — and we fixed the first two before realizing neither was what users were hitting: a scan on a hot path, a list that couldn’t finish, and a fix that never ran. The whole descent, told straight, plus the rules we took from it.',
  },
  {
    slug: 'speedups-we-didnt-write',
    title: 'A week of speedups we didn’t write',
    date: '2026-06-28',
    blurb: 'The database got materially faster last week — one operation from ~4.4 seconds to ~10 milliseconds, another from ~7 hours to ~15 minutes. No human wrote those changes. The autonomous loop found the slow paths, wrote the fixes, wrote the benchmarks that prove they worked, and merged its own pull requests — including one win it found and chose not to take.',
  },
  {
    slug: 'evolving-a-live-schema',
    title: 'Against Migration',
    date: '2026-06-24',
    blurb: 'Adding a field to a live system is conventionally a crisis: a window, a script, a rollback plan. We added eight to a running application and convened none of it. The database was not consulted. The migration is not a technical necessity — it is a tax.',
  },
  {
    slug: 'building-lastdb-with-agents',
    title: 'Building LastDB with an autonomous agent loop',
    date: '2026-06-22',
    blurb: 'We let AI agents build LastDB toward goals we set — and merge their own pull requests — while we sleep. Here is the system that makes that safe instead of chaotic.',
  },
];

const HISTORICAL = new Set([
  'the-lastdb-app-registry', 'kanban-factory', 'rows-that-expire', 'memory-first-disk-later',
  'last-store', 'thin-tips-and-honest-history', 'evolving-a-live-schema',
  'self-hosting-the-forge', 'the-second-binary',
]);
const TOPIC = (post) => {
  if (['how-sharing-works', 'the-thrash-was-in-the-order', 'the-backup-that-wouldnt-commit', 'anatomy-of-a-sync-outage'].includes(post.slug)) return 'Operations & sharing';
  if (['the-lastdb-app-registry', 'kanban-factory', 'rows-that-expire', 'memory-first-disk-later', 'last-store', 'thin-tips-and-honest-history', 'evolving-a-live-schema', 'we-deleted-the-molecules', 'checking-every-shelf', 'declared-not-registered'].includes(post.slug)) return 'Product & design';
  return 'Engineering & process';
};

export default function Blog() {
  const [query, setQuery] = useState('');
  const [topic, setTopic] = useState('All topics');
  const topics = ['All topics', 'Product & design', 'Operations & sharing', 'Engineering & process'];
  const visiblePosts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return POSTS.filter((post) => (topic === 'All topics' || TOPIC(post) === topic) &&
      (!q || `${post.title} ${post.blurb} ${post.date} ${TOPIC(post)}`.toLowerCase().includes(q)));
  }, [query, topic]);
  return (
    <>
      <Helmet>
        <title>Dev Blog - LastDB</title>
        <meta name="description" content="Engineering notes from the team that builds LastDB: incidents, measurements, design changes, and how we work. Each post is dated and describes LastDB as it was on that date." />
        <meta property="og:title" content="Dev Blog - LastDB" />
        <meta property="og:description" content="Dated engineering notes on how LastDB is built: incidents, measurements, and design changes." />
        <link rel="canonical" href="https://thelastdb.com/blog" />
      </Helmet>

      {/* HERO */}
      <section className="fg-hero">
        <div className="fg-eyebrow">Dev Blog &middot; {POSTS.length} dated posts &middot; newest first</div>
        <h1>How we <em>build it.</em></h1>
        <div className="fg-hero-row">
          <p>
            Engineering notes from the team that builds LastDB: incidents, measurements,
            design changes, and how we work. We write them as we go.
          </p>
          <div className="fg-actions">
            <Link to="/" className="fg-btn fg-btn-primary">What LastDB is today</Link>
            <Link to="/features" className="fg-btn">Features</Link>
          </div>
        </div>
      </section>

      <section className="fg-section" id="posts">
        <div className="fg-rail">
          Posts
          <p>
            Each post is dated and stays as it was written. It describes LastDB on that date,
            so names and designs in older posts can differ from the product now.
            The <Link to="/">home page</Link> is the current description.
          </p>
        </div>
        <div className="fg-body">
          <h2>Engineering notes.</h2>
          <div className="fg-actions" role="group" aria-label="Filter blog by topic">
            {topics.map((item) => <button key={item} type="button" className="fg-btn" aria-pressed={topic === item} onClick={() => setTopic(item)}>{item}</button>)}
          </div>
          <p><label htmlFor="blog-search">Search titles and summaries</label><br /><input id="blog-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search posts..." /></p>
          <p className="fg-note">Historical labels mark posts whose design or implementation has changed. Article text, dates, and order remain as published. For current behavior, use the <Link to="/">product overview</Link> and <Link to="/developer">developer guide</Link>.</p>
          <ol className="fg-steps">
            {visiblePosts.map((post) => (
              <li key={post.slug}>
                <span className="fg-num">{post.date}</span>
                <div>
                  <h3><Link to={`/blog/${post.slug}`}>{post.title}</Link></h3>
                  <p className="fg-note">{TOPIC(post)}{HISTORICAL.has(post.slug) ? " · Historical implementation" : " · Dated account"}</p>
                  <p>{post.blurb}</p>
                  <p><Link to={`/blog/${post.slug}`}>Read &rarr;</Link></p>
                </div>
              </li>
            ))}
          </ol>
          {visiblePosts.length === 0 && <p>No posts match. Change the topic or search text.</p>}
          <p className="fg-note">
            Looking for something you can install and open? See <Link to="/features">Features</Link>.
          </p>
        </div>
      </section>
    </>
  );
}
