import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';
import Nav from './Nav';
import Footer from './Footer';
import AmbientFerrofluid from './AmbientFerrofluid';
import { PRODUCT } from '../content/product';

export default function Layout({ children }) {
  const { pathname } = useLocation();
  const url = 'https://thelastdb.com' + pathname;
  return (
    <>
      <a className="skip-link" href="#main-content" onClick={event => {
        event.preventDefault();
        const main = document.getElementById('main-content');
        main?.focus({ preventScroll: true });
        main?.scrollIntoView();
      }}>Skip to content</a>
      <Helmet>
        <meta property="og:title" content="LastDB — Local data for your apps" />
        <meta property="og:description" content="Local app data with declared keys and permissions. Optional encrypted cloud backup and sharing. Open source, alpha." />
        <meta property="og:url" content={url} />
        <meta name="twitter:title" content="LastDB — Local data for your apps" />
        <meta name="twitter:description" content="Local app data with declared keys and permissions. Optional encrypted cloud backup and sharing." />
        <link rel="canonical" href={url} />
      </Helmet>
      <header className="site-header">
        <aside className="site-alpha" aria-labelledby="alpha-banner-title">
          <p>
            <strong id="alpha-banner-title">{PRODUCT.stage} — Heavy development</strong>
            <span>Use at your own risk. <strong>Data loss is possible.</strong></span>
          </p>
        </aside>
        <div className="page"><Nav /></div>
      </header>
      <div className="page site-content">
        <main id="main-content" tabIndex={-1}>{children}</main>
        <Footer />
      </div>
      {pathname !== '/' && <AmbientFerrofluid />}
    </>
  );
}
