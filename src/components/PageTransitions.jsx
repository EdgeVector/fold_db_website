import { useEffect, useRef } from 'react';
import { flushSync } from 'react-dom';
import { useNavigate } from 'react-router-dom';

// BrowserRouter keeps its normal links and history. Enhance unmodified clicks
// only; the policy documents use native cross-document transitions.
export default function PageTransitions() {
  const navigate = useNavigate();
  const navigateRef = useRef(navigate);
  navigateRef.current = navigate;
  useEffect(() => {
    let current;
    function follow(event) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const link = event.target.closest?.('a[data-discover="true"][href]');
      if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
      const url = new URL(link.href);
      if (url.origin !== location.origin || /^\/cloud\/(privacy|terms)(?:\/|$)/.test(url.pathname)) return;
      if (url.pathname === location.pathname && url.search === location.search) return;
      event.preventDefault();
      current?.skipTransition();
      document.documentElement.dataset.fluidNavigation = location.pathname === '/' ? 'enter' : url.pathname === '/' ? 'leave' : 'within';
      current = document.startViewTransition(() => {
        flushSync(() => navigateRef.current(url.pathname + url.search + url.hash));
        document.querySelector('main')?.focus({ preventScroll: true });
      });
      // A second click may skip an animation; navigation still completes.
      current.ready.catch(error => {
        if (error.name !== 'AbortError') console.warn('Page transition skipped:', error.message);
      });
      const transition = current;
      const finish = () => {
        if (current === transition) delete document.documentElement.dataset.fluidNavigation;
      };
      transition.finished.then(finish, finish);
    }
    document.addEventListener('click', follow, true);
    return () => { document.removeEventListener('click', follow, true); current?.skipTransition(); };
  }, []);
  return null;
}
