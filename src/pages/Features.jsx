import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { PRODUCT, FACTS } from '../content/product';

/**
 * Features: a short list of what LastDB does today, each item linked to the
 * page that covers it. Shared product facts live in src/content/product.js.
 *
 * The page also indexes the feature posts under /features/<slug>. A feature
 * post is about something you can install and open; engineering notes live
 * in the Journal (/blog).
 */
const GROUPS = [
  {
    id: 'one-person', rail: '01 · Local data', heading: 'Store and query on your Mac.',
    items: [
      { title: 'Keyed records', body: FACTS.reads + ' Schema fields can provide alternate lookups.', to: '/developer#schema', link: 'Schemas and keys' },
      { title: 'Encrypted disk storage', body: FACTS.writes + ' Data is encrypted at rest.', to: '/docs/how-storage-works', link: 'Storage and durability' },
    ],
  },
  {
    id: 'many-people', rail: '02 · Sharing', heading: 'Choose the database and its members.',
    items: [
      { title: 'Share a whole database', body: 'Every authorized reader receives the whole database. Keep data for different audiences in separate databases.', to: '/docs/sharing', link: 'Sharing steps and limits' },
      { title: 'Three access roles', body: FACTS.sharing, to: '/docs/sharing', link: 'Read, Submit, and Write' },
    ],
  },
  {
    id: 'cloud', rail: '03 · Cloud', heading: 'Back up, sync, and recover.',
    items: [
      { title: 'Encrypted cloud storage', body: 'LastDB Cloud stores and relays encrypted data. It cannot read record contents. Local use works without an account; cloud storage is paid.', to: '/cloud', link: 'Cloud and pricing' },
      { title: 'Recovery onto a new Mac', body: 'Use your recovery phrase and relay access to restore the personal database. Additional owned databases need their IDs; received shares need their own access material.', to: '/docs/backup-recovery', link: 'Recovery guide' },
    ],
  },
  {
    id: 'apps', rail: '04 · Apps', heading: 'Install an app or build your own.',
    items: [
      { title: 'Signed app catalog', body: 'Choose optional apps such as Brain, LastSecrets, and LastSeek. The live catalog shows current channels, requirements, and permissions.', to: '/apps', link: 'Browse apps' },
      { title: 'Develop and publish', body: 'Start with a local TypeScript app. Publishing to the signed registry needs a paid Cloud subscription. Installing and using published apps is free.', to: '/developer#starter', link: 'Create an app' },
    ],
  },
];

// Feature posts. Keep every entry, its date, and its order.
const POSTS = [
  {
    slug: 'kanban-factory',
    title: 'Kanban Factory',
    date: '2026-08-05',
    tag: 'DASHBOARD',
    blurb:
      'Archived demo from August 2026. The legacy page preserves its setup and dashboard behavior; its commands are not a current LastDB installation guide.',
  },
];

export default function Features() {
  return (
    <>
      <Helmet>
        <title>Features - LastDB</title>
        <meta
          name="description"
          content={`What LastDB does today: reads and writes by key, whole-database sharing, encrypted cloud, and apps installed by name. ${PRODUCT.stage}, ${PRODUCT.platform}.`}
        />
        <meta property="og:title" content="Features - LastDB" />
        <meta
          property="og:description"
          content="A short list of what LastDB does today, each item linked to the page that covers it."
        />
        <link rel="canonical" href="https://thelastdb.com/features" />
      </Helmet>

      {/* HERO */}
      <section className="fg-hero">
        <div className="fg-eyebrow">Features &middot; {PRODUCT.stage.toLowerCase()} &middot; {PRODUCT.platform}</div>
        <h1>What LastDB <em>does today.</em></h1>
        <div className="fg-hero-row">
          <p>
            A capability checklist for the current alpha. Open a task guide for commands, or <Link to="/about">read the overview</Link> to understand the product.
          </p>
          <div className="fg-actions">
            <Link to="/docs/install" className="fg-btn fg-btn-primary">Install LastDB</Link>
            <Link to="/developer" className="fg-btn">Developer guide</Link>
          </div>
        </div>
      </section>

      {GROUPS.map((group) => (
        <section className="fg-section" id={group.id} key={group.id}>
          <div className="fg-rail">{group.rail}</div>
          <div className="fg-body">
            <h2>{group.heading}</h2>
            <ol className="fg-steps">
              {group.items.map((item, i) => (
                <li key={item.title}>
                  <span className="fg-num">{String(i + 1).padStart(2, '0')}</span>
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.body}</p>
                    <p>{item.document ? <a href={item.to}>{item.link} &rarr;</a> : <Link to={item.to}>{item.link} &rarr;</Link>}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
      ))}

      {/* 05 STATUS */}
      <section className="fg-section" id="status">
        <div className="fg-rail">05 &middot; Status</div>
        <div className="fg-body">
          <h2>Alpha, and what that means.</h2>
          <dl className="fg-faq" style={{ marginTop: '28px' }}>
            <div>
              <dt>Platform</dt>
              <dd>{PRODUCT.platform}. There is no Intel, Linux, or Windows release today.</dd>
            </div>
            <div>
              <dt>Readiness</dt>
              <dd>Not ready for production. The storage format and the socket requests can still change between releases.</dd>
            </div>
            <div>
              <dt>Interface</dt>
              <dd>LastDB is a background service with a command line. There is no desktop app. Apps bring their own interface.</dd>
            </div>
            <div>
              <dt>Cost</dt>
              <dd>The database and the apps are free. Cloud storage for backup and publishing an app are paid subscriptions.</dd>
            </div>
            <div>
              <dt>Source</dt>
              <dd>
                Apache-2.0 at{' '}
                <a href="https://github.com/EdgeVector/lastdb" target="_blank" rel="noreferrer">github.com/EdgeVector/lastdb</a>.
              </dd>
            </div>
          </dl>
          <p className="fg-more"><Link to="/docs">Read the documentation &rarr;</Link></p>
        </div>
      </section>

      {/* 06 FEATURE POSTS */}
      <section className="fg-section" id="posts">
        <div className="fg-rail">
          06 &middot; Feature posts
          <p>Feature pages describe apps or demos. Check each page’s status before using any archived setup steps.</p>
        </div>
        <div className="fg-body">
          <h2>Built on LastDB.</h2>
          <ol className="fg-steps">
            {POSTS.map((post) => (
              <li key={post.slug}>
                <span className="fg-num">{post.date}</span>
                <div>
                  <h3><Link to={`/features/${post.slug}`}>{post.title}</Link> <span className="label">Archived demo</span></h3>
                  <p>{post.blurb}</p>
                  <p><Link to={`/features/${post.slug}`}>Read &rarr;</Link></p>
                </div>
              </li>
            ))}
          </ol>
          <p className="fg-note">
            Engineering notes on how LastDB is built are in the <Link to="/blog">Journal</Link>.
          </p>
        </div>
      </section>
    </>
  );
}
