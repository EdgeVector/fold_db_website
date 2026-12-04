import { useEffect, useMemo, useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useSearchParams } from 'react-router-dom';
import { capture } from '../analytics';

const KINDS = ['All', 'Guide', 'Docs', 'Apps', 'Articles', 'Pages'];
// Match the ordinary task words people use without stemming unrelated identifiers.
const taskWords = { sharing: 'share', shared: 'share', shares: 'share', installation: 'install', installing: 'install', installed: 'install', publishing: 'publish', published: 'publish', backups: 'backup', restoring: 'restore', restored: 'restore', keys: 'key', schemas: 'schema', records: 'record', apps: 'app' };
const words = value => (value.toLowerCase().match(/[\p{L}\p{N}_]+/gu) || []).map(word => Object.hasOwn(taskWords, word) ? taskWords[word] : word);
export default function Search() {
  const [params, setParams] = useSearchParams();
  const query = params.get('q') || '';
  const kind = KINDS.includes(params.get('kind')) ? params.get('kind') : 'All';
  const [entries, setEntries] = useState([]);
  const [status, setStatus] = useState('loading');
  const lastTrackedQuery = useRef('');
  useEffect(() => {
    const controller = new AbortController();
    fetch('/search-index.json', { signal: controller.signal }).then(response => {
      if (!response.ok) throw new Error('Search unavailable');
      return response.json();
    }).then(data => { setEntries(data.entries); setStatus('ready'); }).catch(error => {
      if (error.name !== 'AbortError') setStatus('error');
    });
    return () => controller.abort();
  }, []);
  const results = useMemo(() => {
    const terms = words(query);
    if (!terms.length) return [];
    const matches = (value, term) => words(value).some(word => word.startsWith(term));
    return entries.filter(entry => (kind === 'All' || kind === entry.kind) && terms.every(term => matches(`${entry.title} ${entry.keywords || ''} ${entry.summary} ${entry.text}`, term)))
      .map(entry => {
        const relevance = terms.reduce((sum, term) => sum +
          (matches(`${entry.title} ${entry.keywords || ''}`, term) ? 16 : matches(entry.summary, term) ? 8 : 0), 0);
        const exactTitle = words(entry.title).join(' ') === terms.join(' ') ? (terms.length > 1 ? 40 : 8) : 0;
        const currentTask = entry.kind === 'Articles' ? -12 : ({ Docs: 12, Apps: 12, Pages: 4, Guide: 2 }[entry.kind] || 0);
        return { ...entry, rank: relevance + exactTitle + currentTask };
      })
      .sort((a, b) => b.rank - a.rank || a.title.localeCompare(b.title));
  }, [entries, query, kind]);
  useEffect(() => {
    const trimmed = query.trim();
    if (status !== 'ready' || trimmed.length < 2) return;
    const key = `${kind}:${trimmed.length}:${results.length}`;
    if (key === lastTrackedQuery.current) return;
    const timer = window.setTimeout(() => {
      lastTrackedQuery.current = key;
      capture('site_search_used', {
        kind,
        query_length: trimmed.length,
        result_count: results.length,
        zero_results: results.length === 0,
        source: 'lastdb-site',
      });
    }, 800);
    return () => window.clearTimeout(timer);
  }, [status, query, kind, results.length]);

  function update(key, value) {
    const next = new URLSearchParams(params);
    if (value && value !== 'All') next.set(key, value); else next.delete(key);
    setParams(next, { replace: true });
  }
  return <>
    <Helmet><title>Search — LastDB</title><meta name="description" content="Search LastDB documentation, interactive layers, contracts, apps, and engineering articles." /><link rel="canonical" href="https://thelastdb.com/search" /></Helmet>
    <header className="hero"><p className="eyebrow">Find your next step</p><h1>Search LastDB.</h1><p>Search the website and interactive guide. Current task guides come first when they match. Historical articles are labeled.</p></header>
    <form className="site-search" role="search" onSubmit={event => event.preventDefault()}>
      <label htmlFor="site-query">What are you looking for?</label>
      <input id="site-query" type="search" value={query} placeholder="Try backup, keys, or sharing" onChange={event => update('q', event.target.value)} />
      <label htmlFor="site-kind">Search within</label><select id="site-kind" value={KINDS.includes(kind) ? kind : 'All'} onChange={event => update('kind', event.target.value)}>{KINDS.map(value => <option key={value}>{value}</option>)}</select>
    </form>
    <p role="status">{status === 'loading' ? 'Loading search…' : status === 'error' ? 'Search is unavailable. Use the page links below.' : query.trim() ? `${results.length} results` : 'Enter a few words to search.'}</p>
    <ol className="search-results">{results.slice(0, 60).map(entry => <li key={entry.url}><a href={entry.url} onClick={() => capture('site_search_result_clicked', { target_url: entry.url, kind: entry.kind, historical: Boolean(entry.historical), source: 'lastdb-site' })}><span className="eyebrow">{entry.kind}{entry.historical ? ' · Historical article' : entry.kind === 'Articles' ? ' · Dated article' : ''}</span><h2>{entry.title}</h2></a><p>{entry.summary}</p></li>)}</ol>
    {results.length > 60 && <p>Showing the first 60 results. Add another word or choose a section to narrow your search.</p>}
    {status !== 'loading' && !results.length && <p>Browse <a href="/docs">use guides</a>, <a href="/developer">app development</a>, <a href="/explore/#diagram">system layers</a>, or <a href="/blog">engineering articles</a>.</p>}
  </>;
}
