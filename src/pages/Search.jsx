import { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useSearchParams } from 'react-router-dom';

const KINDS = ['All', 'Guide', 'Docs', 'Apps', 'Articles', 'Pages'];
const words = value => value.toLowerCase().match(/[\p{L}\p{N}_]+/gu) || [];
export default function Search() {
  const [params, setParams] = useSearchParams();
  const query = params.get('q') || '';
  const kind = KINDS.includes(params.get('kind')) ? params.get('kind') : 'All';
  const [entries, setEntries] = useState([]);
  const [status, setStatus] = useState('loading');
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
    return entries.filter(entry => (kind === 'All' || kind === entry.kind) && terms.every(term => matches(`${entry.title} ${entry.text}`, term)))
      .map(entry => ({ ...entry, rank: terms.reduce((sum, term) => sum + (matches(entry.title, term) ? 10 : 0), 0) }))
      .sort((a, b) => b.rank - a.rank || a.title.localeCompare(b.title));
  }, [entries, query, kind]);
  function update(key, value) {
    const next = new URLSearchParams(params);
    if (value && value !== 'All') next.set(key, value); else next.delete(key);
    setParams(next, { replace: true });
  }
  return <>
    <Helmet><title>Search — LastDB</title><meta name="description" content="Search LastDB documentation, interactive layers, contracts, apps, and engineering articles." /><link rel="canonical" href="https://thelastdb.com/search" /></Helmet>
    <header className="hero"><p className="eyebrow">Find your next step</p><h1>Search LastDB.</h1><p>Search the website and interactive guide. Historical articles are labeled in the results.</p></header>
    <form className="site-search" role="search" onSubmit={event => event.preventDefault()}>
      <label htmlFor="site-query">What are you looking for?</label>
      <input id="site-query" type="search" value={query} placeholder="Try backup, keys, or sharing" onChange={event => update('q', event.target.value)} />
      <label htmlFor="site-kind">Search within</label><select id="site-kind" value={KINDS.includes(kind) ? kind : 'All'} onChange={event => update('kind', event.target.value)}>{KINDS.map(value => <option key={value}>{value}</option>)}</select>
    </form>
    <p role="status">{status === 'loading' ? 'Loading search…' : status === 'error' ? 'Search is unavailable. Use the page links below.' : query.trim() ? `${results.length} results` : 'Enter a few words to search.'}</p>
    <ol className="search-results">{results.slice(0, 60).map(entry => <li key={entry.url}><a href={entry.url}><span className="eyebrow">{entry.kind}{entry.historical ? ' · Historical article' : ''}</span><h2>{entry.title}</h2></a><p>{entry.summary}</p></li>)}</ol>
    {results.length > 60 && <p>Showing the first 60 results. Add another word or choose a section to narrow your search.</p>}
    {status !== 'loading' && !results.length && <p>Browse <a href="/docs">use guides</a>, <a href="/developer">app development</a>, <a href="/explore/#diagram">system layers</a>, or <a href="/blog">engineering articles</a>.</p>}
  </>;
}
