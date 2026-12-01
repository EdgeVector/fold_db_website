import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';
import Nav from './Nav';
import Footer from './Footer';

export default function Layout({ children }) {
  const { pathname } = useLocation();
  const url = 'https://thelastdb.com' + pathname;
  return (
    <div className="page">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <Helmet>
        <meta property="og:title" content="LastDB — Local data for your apps" />
        <meta property="og:description" content="Local app data with declared keys and permissions. Optional encrypted cloud backup and sharing. Open source, alpha." />
        <meta property="og:url" content={url} />
        <meta name="twitter:title" content="LastDB — Local data for your apps" />
        <meta name="twitter:description" content="Local app data with declared keys and permissions. Optional encrypted cloud backup and sharing." />
        <link rel="canonical" href={url} />
      </Helmet>
      <Nav />
      <main id="main-content" tabIndex={-1}>{children}</main>
      <Footer compact={pathname === '/'} />
    </div>
  );
}
