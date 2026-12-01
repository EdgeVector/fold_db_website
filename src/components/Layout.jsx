import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';
import Nav from './Nav';
import Footer from './Footer';

export default function Layout({ children }) {
  const { pathname } = useLocation();
  const url = 'https://thelastdb.com' + pathname;
  return (
    <div className="page">
      <Helmet>
        <meta property="og:title" content="LastDB - Massively multi-user apps with no central database" />
        <meta property="og:description" content="Each person keeps their own data on their own Mac and shares what they choose over an end-to-end encrypted cloud. Your app runs on those machines. You host nothing. Open source, alpha." />
        <meta property="og:url" content={url} />
        <meta name="twitter:title" content="LastDB - Massively multi-user apps with no central database" />
        <meta name="twitter:description" content="Each person keeps their own data on their own Mac and shares what they choose. Your app runs on those machines. You host nothing." />
        <link rel="canonical" href={url} />
      </Helmet>
      <Nav />
      {children}
      <Footer />
    </div>
  );
}
