import { BrowserRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import Layout from './components/Layout';
import ScrollToTop from './components/ScrollToTop';
import AppRoutes from './AppRoutes';
import PageTransitions from './components/PageTransitions';

export default function App() {
  return (
    <HelmetProvider>
      {/* The native view transition owns the animation. Commit its route
          synchronously so it captures the destination, not the previous page. */}
      <BrowserRouter useTransitions={false}>
        <PageTransitions />
        <ScrollToTop />
        <Layout>
          <AppRoutes />
        </Layout>
      </BrowserRouter>
    </HelmetProvider>
  );
}
