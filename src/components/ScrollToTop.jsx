import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { capturePageview } from '../analytics';

// Record a PostHog $pageview only when the route pathname changes (not on
// in-page #hash jumps), and scroll to the hash target or top on navigation.
export default function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    capturePageview(pathname);
  }, [pathname]);

  useEffect(() => {
    if (hash) {
      const id = hash.replace(/^#/, '');
      // Wait a tick so the target route has painted (lazy pages included).
      requestAnimationFrame(() => {
        const el = document.getElementById(id);
        if (el) {
          el.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
        } else {
          window.scrollTo(0, 0);
        }
      });
      return;
    }

    window.scrollTo(0, 0);
  }, [pathname, hash]);

  return null;
}
