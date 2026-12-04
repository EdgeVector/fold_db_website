import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

export const NAV_LINKS = [
  { to: '/explore/#diagram', label: 'Explore' },
  { to: '/developer', label: 'Developers' },
  { to: '/docs', label: 'Docs' },
  { to: '/apps', label: 'Apps' },
  { to: '/blog', label: 'Journal' },
  { to: '/search', label: 'Search' },
  { to: '/cloud', label: 'Cloud' },
];

export default function Nav() {
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => { setMenuOpen(false); }, [pathname]);
  return <nav className="site-nav" aria-label="Main navigation" onKeyDown={event => {
    if (event.key === 'Escape') { setMenuOpen(false); event.currentTarget.querySelector('.nav-toggle').focus(); }
  }}>
    <Link to="/" className="nav-brand" aria-label="LastDB home"><span className="nav-brand-text">LastDB</span></Link>
    <span className="nav-spacer" />
    <Link to="/cloud" className="mobile-cloud" aria-current={pathname === '/cloud' ? 'page' : undefined}>Cloud</Link>
    <button type="button" className="nav-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen} aria-controls="navigation-links">{menuOpen ? 'Close' : 'Menu'}</button>
    <div id="navigation-links" className={`nav-links${menuOpen ? ' open' : ''}`}>
      {NAV_LINKS.map(link => {
        const section = link.to.split('#')[0].replace(/\/$/, '');
        const active = pathname === section || pathname.startsWith(`${section}/`);
        const className = `link-btn${active ? ' active' : ''}${link.to === '/cloud' ? ' nav-cloud' : ''}`;
        return link.document
          ? <a key={link.to} href={link.to} className={className}>{link.label}</a>
          : <Link key={link.to} to={link.to} className={className} aria-current={active ? 'page' : undefined} onClick={() => setMenuOpen(false)}>{link.label}</Link>;
      })}
    </div>
  </nav>;
}
