import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import HubToMesh from '../components/HubToMesh';
import { PRODUCT } from '../content/product';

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
      <aside className="alpha-notice" aria-labelledby="alpha-notice-title">
        <p id="alpha-notice-title" className="alpha-notice-title">{PRODUCT.stage} — Heavy development</p>
        <p>Use at your own risk. <strong>Data loss is possible.</strong></p>
      </aside>
      <p className="fg-eyebrow">{PRODUCT.platform} · Open source</p>
      <h1>Massively multi-user apps with <em>no central database.</em></h1>
      <p className="hero-sub">Build an app that lets people choose who they share data with. Their devices encrypt each change before LastDB Cloud relays it. The relay can’t read their records, and each device can check the history it receives.</p>
      <div className="fg-actions"><Link className="fg-btn fg-btn-primary" to="/developer">Build with LastDB</Link><Link className="fg-btn" to="/docs/sharing">See how sharing works</Link></div>
    </header>
    <HubToMesh />
    <section className="home-explore" aria-labelledby="home-explore-title">
      <h2 id="home-explore-title">Explore LastDB</h2>
      <nav className="home-explore-links" aria-label="Explore LastDB">
        <Link to="/apps">
          <span className="home-explore-label">App Registry <span aria-hidden="true">→</span></span>
          <span className="home-explore-description">Find apps to run on your own device.</span>
        </Link>
        <Link to="/developer">
          <span className="home-explore-label">Developer guide <span aria-hidden="true">→</span></span>
          <span className="home-explore-description">Build and publish an app.</span>
        </Link>
        <Link to="/cloud">
          <span className="home-explore-label">LastDB Cloud <span aria-hidden="true">→</span></span>
          <span className="home-explore-description">Encrypted backup, sync, and sharing.</span>
        </Link>
        <a href="/explore/#diagram">
          <span className="home-explore-label">How it works <span aria-hidden="true">→</span></span>
          <span className="home-explore-description">Explore the layers and their contracts.</span>
        </a>
      </nav>
    </section>
  </>;
}
