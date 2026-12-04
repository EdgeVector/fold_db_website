import { Link } from 'react-router-dom';

export default function Footer() {
  return <footer className="site-footer editorial-footer">
    <div className="footer-signature"><Link to="/" className="footer-wordmark">LastDB</Link><p>Local data. Encrypted sharing.</p></div>
    <nav className="footer-links" aria-label="Footer">
      <Link to="/docs/install">Install</Link>
      <Link to="/cloud">Cloud</Link>
      <Link to="/about">About</Link>
      <Link to="/features">Capabilities</Link>
      <Link to="/blog">Journal</Link>
      <a href="https://github.com/EdgeVector/lastdb" target="_blank" rel="noreferrer">GitHub</a>
      <a href="/cloud/privacy/">Privacy</a>
      <a href="/cloud/terms/">Terms</a>
    </nav>
    <div className="footer-colophon"><span>Open source. Independent by design.</span><span>© 2025–2026 LastDB · Edge Vector</span></div>
  </footer>;
}
