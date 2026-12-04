import { useEffect, useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';
import { capture } from '../analytics';

// Keep the source-reviewed guide files separate from the site shell. Load once
// on demand; the guide's listeners belong to its mounted page, not the document.
let guideFiles;
function loadGuide() {
  if (!guideFiles) {
    guideFiles = (async () => {
      for (const name of ['content', 'layers', 'stories', 'views', 'app']) {
        await new Promise((resolve, reject) => {
          const script = document.createElement('script');
          script.src = `/explore/${name}.js`;
          script.onload = () => { script.remove(); resolve(); };
          script.onerror = () => { script.remove(); reject(new Error('The guide could not load.')); };
          document.head.append(script);
        });
      }
    })().catch(error => { guideFiles = undefined; throw error; });
  }
  return guideFiles;
}

export default function Explore() {
  const root = useRef(null);
  const guide = useRef(null);
  const { hash } = useLocation();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let cancelled = false;
    loadGuide().then(() => {
      if (!cancelled) guide.current = window.mountLastDBGuide(root.current, { onEvent: capture });
    }).catch(() => { if (!cancelled) setFailed(true); });
    return () => { cancelled = true; guide.current?.dispose(); guide.current = null; };
  }, []);
  useEffect(() => { guide.current?.render(); }, [hash]);

  return <div ref={root} className="explore-guide">
    <Helmet>
      <title>Inside LastDB — layers and contracts</title>
      <meta name="description" content="Explore Apps, LastDB, and LastDB Cloud one layer at a time. See each layer’s inputs, outputs, and shared contracts, or follow a guided story." />
      <link rel="canonical" href="https://thelastdb.com/explore/" />
      <link rel="stylesheet" href="/explore/style.css" />
    </Helmet>
    <nav className="guide-nav" aria-label="Explore navigation">
      <a id="nav-layers" href="#diagram" aria-current="page">Layers</a>
      <a id="nav-stories" href="#stories">Guided stories</a>
      <button type="button" data-action="search" aria-label="Search layers, contracts, and parts">Search <kbd>⌘ K</kbd></button>
    </nav>
    {failed && <p role="alert">The guide could not load. <a href="/explore/#diagram">Reload Explore</a> or <a href="/docs">read the documentation</a>.</p>}
    <div id="guide-content" tabIndex={-1}>
      <h1>One system. Three layers.</h1>
      <p>Apps ask for data. LastDB saves and checks it. LastDB Cloud carries encrypted data between devices.</p>
      <p>Open a layer to see its contract, then look inside. Guided stories show one request at a time.</p>
      <noscript><p>Enable JavaScript to explore the layers, or <a href="/explore/sources/design-notes.html">read the source notes</a>.</p></noscript>
    </div>
    <div className="guide-footer"><span>Illustrative guide · No connection to your database</span><a id="source-review" href="#sources">Sources &amp; limits</a></div>
    <div id="announcement" className="sr-only" role="status" aria-live="polite" />
    <dialog id="search-dialog" aria-labelledby="search-heading">
      <div className="dialog-head"><h2 id="search-heading">Find a layer, contract, or part</h2><button type="button" data-action="close-search" aria-label="Close search">×</button></div>
      <label className="sr-only" htmlFor="search-input">Search the guide</label>
      <input id="search-input" type="search" placeholder="Try “ack”, “memory”, or “sharing”…" autoComplete="off" />
      <p id="search-status" className="search-count" role="status" aria-live="polite" />
      <div id="search-results" />
    </dialog>
  </div>;
}
