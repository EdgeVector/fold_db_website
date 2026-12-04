import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useMemo, useState } from 'react';

// Posts are dated writing. Keep every entry, its link, its date, and its order.
const POSTS = [
  {
    slug: 'building-vectorplace',
    title: 'Building VectorPlace: A Multiplayer Canvas With No Central Database',
    date: '2026-12-04',
    blurb:
      'One HashRange schema, four local nodes syncing in 506 ms, Layer 2 protected diagram reviews, and the real stack gaps shipping an app caught.',
  },
  {
    slug: 'one-database-layered-grants',
    title: 'One Database, Two Layers of Permission',
    date: '2026-12-04',
    blurb:
      'One database across LastDB and LastDB Cloud. How signed grants define access and allowed writes, with checks at the relay and on each node.',
  },
  {
    slug: 'how-sharing-works',
    title: 'How Sharing Works: A Log You Write and a Shadow Log They Write',
    date: '2026-11-18',
    blurb:
      "The November sharing design: published changes, member proposals, and the checks between them. A dated account of the two-log model.",
  },
  {
    slug: 'we-deleted-the-molecules',
    title: 'We Deleted the Molecules',
    date: '2026-11-17',
    blurb:
      "Why we replaced per-field storage with one key per record, and what the measurements showed.",
  },
  {
    slug: 'the-lastdb-app-registry',
    title: 'The LastDB App Registry: Install by Proof',
    date: '2026-09-21',
    blurb:
      "How the first signed App Registry matched app releases to database builds. The original release model and its trade-offs.",
  },
  {
    slug: 'rows-that-expire',
    title: 'Rows That Expire',
    date: '2026-09-21',
    blurb:
      "An earlier approach to schema lifetimes: selecting expired records and reclaiming their storage.",
  },
  {
    slug: 'the-backup-that-wouldnt-commit',
    title: "The Backup That Wouldn't Commit",
    date: '2026-08-04',
    blurb:
      "The backup bytes arrived, but recovery could not use them. A migration failure and a deployment that kept serving the old code.",
  },
  {
    slug: 'memory-first-disk-later',
    title: 'Memory First, Disk Later',
    date: '2026-07-30',
    blurb:
      "An earlier memory-first design aimed at slow reads. The measured gains, the incident, and the durability trade-offs.",
  },
  {
    slug: 'last-store',
    title: 'Last Store',
    date: '2026-07-29',
    blurb:
      "Why we built a local storage engine, and how its first design reclaimed disk space.",
  },
  {
    slug: 'checking-every-shelf',
    title: 'Checking Every Shelf',
    date: '2026-07-29',
    blurb:
      "A missing storage label made keyed reads walk every group. How we found and removed the unnecessary work.",
  },
  {
    slug: 'kanban-factory',
    title: 'The Factory Floor',
    date: '2026-07-16',
    blurb:
      "A recorded tour of an earlier Kanban dashboard, animated by real changes on the board.",
  },
  {
    slug: 'thin-tips-and-honest-history',
    title: 'Thin Tips and Honest History',
    date: '2026-07-16',
    blurb:
      "How an earlier storage model reduced pointer and history overhead while preserving reads and sync.",
  },
  {
    slug: 'the-thrash-was-in-the-order',
    title: 'The Thrash Was in the Order',
    date: '2026-07-15',
    blurb:
      "Downloads crowded out uploads. Reordering cloud work fixed the memory pressure that queue limits had missed.",
  },
  {
    slug: 'the-stop-work-order',
    title: 'The Stop-Work Order',
    date: '2026-07-13',
    blurb: "How we coordinated a large code removal while other work continued, and what the release pipeline gained.",
  },
  {
    slug: 'the-fix-was-subtraction',
    title: 'The Fix Was Subtraction',
    date: '2026-07-05',
    blurb: "A keyed read replaced a full-collection fetch and the retries built around it. Less code, less work, faster results.",
  },
  {
    slug: 'read-me-dont-run-me',
    title: 'Read Me, Don’t Run Me',
    date: '2026-07-03',
    blurb: "When agents execute documentation, prose inside a shell fence becomes a bug. Why we check those fences before commands run.",
  },
  {
    slug: 'declared-not-registered',
    title: 'Declared, Not Registered',
    date: '2026-07-03',
    blurb: "How local schema declarations replaced a call to a central registry while preserving deterministic names.",
  },
  {
    slug: 'the-second-binary',
    title: 'The Second Binary',
    date: '2026-07-03',
    blurb: "Two development binaries shared a version but behaved differently. Why we removed the separate binary and kept isolated data.",
  },
  {
    slug: 'self-hosting-the-forge',
    title: 'The Forge Comes Home',
    date: '2026-07-02',
    blurb: "A dated account of moving to a self-hosted forge after a billing outage. The trade-offs and the migration lessons.",
  },
  {
    slug: 'machinery-listening-to-silence',
    title: 'Machinery Listening to Silence',
    date: '2026-07-02',
    blurb: "An unused event system made a committed write look like a failure. Replacing it with a direct call removed the bug.",
  },
  {
    slug: 'the-parallelism-tax',
    title: 'The Parallelism Tax',
    date: '2026-07-02',
    blurb: "An earlier CI setup traded shorter runs for a much larger bill. The repeated setup cost behind that trade-off.",
  },
  {
    slug: 'n-plus-one-six-bugs',
    title: 'The N+1 That Looked Like Six Bugs',
    date: '2026-07-02',
    blurb: "Hundreds of browser requests exhausted file descriptors. The investigation that turned six suspected bugs into one cause.",
  },
  {
    slug: 'argument-list-too-long',
    title: 'Argument List Too Long',
    date: '2026-07-01',
    blurb: "A growing command hit the operating system’s argument limit. Why the error pointed at the wrong tool, and how we fixed it.",
  },
  {
    slug: 'prove-it-to-land',
    title: 'Prove It To Land',
    date: '2026-06-30',
    blurb: "Why a green build did not establish working behavior, and how an earlier merge process tried to close that gap.",
  },
  {
    slug: 'progress-that-reports-itself',
    title: 'Progress That Reports Itself',
    date: '2026-06-30',
    blurb: "An earlier workflow derived progress from durable notes, work items, and merged commits instead of manual status reports.",
  },
  {
    slug: 'cant-not-wont',
    title: 'Can’t, Not Won’t',
    date: '2026-06-30',
    blurb: "An earlier hosted-chat design separated identity from message contents. Its privacy goal and remaining trust boundaries.",
  },
  {
    slug: 'anatomy-of-a-sync-outage',
    title: 'Anatomy of a Sync Outage',
    date: '2026-06-28',
    blurb: "Three failures hid behind one sync error. Tracing the running path revealed why the first two fixes were not enough.",
  },
  {
    slug: 'speedups-we-didnt-write',
    title: 'A week of speedups we didn’t write',
    date: '2026-06-28',
    blurb: "A dated account of agents finding and fixing slow paths, including one optimization they chose not to make.",
  },
  {
    slug: 'evolving-a-live-schema',
    title: 'Against Migration',
    date: '2026-06-24',
    blurb: "An earlier schema model explored adding fields without a migration window. The assumptions behind that design.",
  },
  {
    slug: 'building-lastdb-with-agents',
    title: 'Building LastDB with an autonomous agent loop',
    date: '2026-06-22',
    blurb: "The early agent workflow for building LastDB: goals, pull requests, and checks before changes merged.",
  },
];

const HISTORICAL = new Set([
  'how-sharing-works',
  'the-lastdb-app-registry', 'kanban-factory', 'rows-that-expire', 'memory-first-disk-later',
  'last-store', 'thin-tips-and-honest-history', 'evolving-a-live-schema',
  'self-hosting-the-forge', 'the-second-binary',
]);
const TOPIC = (post) => {
  if (['how-sharing-works', 'the-thrash-was-in-the-order', 'the-backup-that-wouldnt-commit', 'anatomy-of-a-sync-outage'].includes(post.slug)) return 'Operations & sharing';
  if (['building-vectorplace', 'one-database-layered-grants', 'the-lastdb-app-registry', 'kanban-factory', 'rows-that-expire', 'memory-first-disk-later', 'last-store', 'thin-tips-and-honest-history', 'evolving-a-live-schema', 'we-deleted-the-molecules', 'checking-every-shelf', 'declared-not-registered'].includes(post.slug)) return 'Product & design';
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
        <title>Journal - LastDB</title>
        <meta name="description" content="Engineering notes from the team that builds LastDB: incidents, measurements, design changes, and how we work. Each post is dated and describes LastDB as it was on that date." />
        <meta property="og:title" content="Journal - LastDB" />
        <meta property="og:description" content="Dated engineering notes on how LastDB is built: incidents, measurements, and design changes." />
        <link rel="canonical" href="https://thelastdb.com/blog" />
      </Helmet>

      {/* HERO */}
      <section className="fg-hero">
        <div className="fg-eyebrow">Journal &middot; {POSTS.length} dated posts &middot; newest first</div>
        <h1>How we <em>build it.</em></h1>
        <div className="fg-hero-row">
          <p>
            Engineering notes from the team that builds LastDB: incidents, measurements,
            design changes, and how we work. We write them as we go.
          </p>
          <div className="fg-actions">
            <Link to="/about" className="fg-btn fg-btn-primary">Understand LastDB</Link>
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
            Use the <Link to="/about">product overview</Link> for the current model.
          </p>
        </div>
        <div className="fg-body">
          <h2>Engineering notes.</h2>
          <div className="fg-actions" role="group" aria-label="Filter blog by topic">
            {topics.map((item) => <button key={item} type="button" className="fg-btn" aria-pressed={topic === item} onClick={() => setTopic(item)}>{item}</button>)}
          </div>
          <p><label htmlFor="blog-search">Search titles and summaries</label><br /><input id="blog-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search posts..." /></p>
          <p className="fg-note">Historical labels mark designs that have changed. For current commands, use the <Link to="/developer">developer guide</Link>.</p>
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
            Looking for something you can install and open? See <Link to="/apps">Apps</Link>.
          </p>
        </div>
      </section>
    </>
  );
}
