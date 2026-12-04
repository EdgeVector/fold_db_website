import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import Ferrofluid from '../components/Ferrofluid';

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
    <section className="ferro-hero" aria-labelledby="home-title">
      <header className="ferro-copy">
        <p className="ferro-eyebrow">Local-first. Open source.</p>
        <h1 id="home-title">Massively multi‑user apps.<em>No central database.</em></h1>
        <p className="ferro-intro">Your app runs on each person’s device. LastDB Cloud connects them through encrypted sync and sharing.</p>
      </header>
      <Ferrofluid />
    </section>
    <nav className="destination-links" aria-label="Explore LastDB">
      <Link to="/cloud" className="destination-cloud"><span>LastDB Cloud</span><p>Encrypted backup, sync, and sharing.</p></Link>
      <Link to="/about"><span>How it works</span><p>Your data, your apps, and how sharing connects them.</p></Link>
      <Link to="/developer"><span>Build an app</span><p>Create a notes app, then explore the API.</p></Link>
      <Link to="/apps"><span>Browse apps</span><p>Find apps to run on your own LastDB.</p></Link>
    </nav>
  </>;
}
