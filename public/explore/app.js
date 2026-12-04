window.mountLastDBGuide = function (root, options = {}) {
  'use strict';
  const emit = typeof options?.onEvent === 'function' ? options.onEvent : () => {};
  const listeners = new AbortController();
  let lastRouteKey = null;
  let initialRender = true;
  const startedStories = new Set();
  const completedStories = new Set();
  const listen = (target, type, handler) => target.addEventListener(type, handler, { signal: listeners.signal });
  const G = window.GUIDE, H = window.GUIDE_LAYERS, stories = window.GUIDE_STORIES;
  const V = window.createGuideViews(G, H, stories), main = root.querySelector('#guide-content');
  const dialog = root.querySelector('#search-dialog'), input = root.querySelector('#search-input');
  const legacyLayers = { overview: H.root, model: 'engine', lifetime: 'changes-deletion', cloud: 'sync', share: 'sharing', protection: 'engine', services: 'interface' };
  const partID = id => Object.hasOwn(V.parts, id) ? V.parts[id].id : Object.hasOwn(G.aliases, id) ? G.aliases[id] : undefined;
  const layerID = id => id === 'all' ? H.root : Object.hasOwn(V.nodes, id) ? V.nodes[id].id : Object.hasOwn(legacyLayers, id) ? legacyLayers[id] : undefined;
  function route() {
    let tokens;
    try { tokens = decodeURIComponent(location.hash.slice(1)).split('/'); }
    catch { return { type: 'missing' }; }
    const [kind, id, detail] = tokens;
    if (!kind || kind === 'overview') return { type: 'layer', id: H.root };
    if (kind === 'part' && V.parts[partID(id)]) return { type: 'part', id: partID(id) };
    if (kind === 'diagram') {
      const selected = tokens.slice(2).reverse().map(partID).find(key => V.parts[key]);
      if (selected) return { type: 'part', id: selected };
      const layer = id ? layerID(id) : H.root;
      if (layer) return { type: 'layer', id: layer };
    }
    if (kind === 'contracts') {
      if (!id) return { type: 'contracts' };
      if (Object.hasOwn(V.contracts, id)) return { type: 'contract', id: V.contracts[id].id, from: Object.hasOwn(V.nodes, detail) ? V.nodes[detail].id : H.root };
    }
    if (kind === 'sources') return { type: 'sources' };
    if (kind === 'decisions') {
      const choice = G.decisions.find(item => item[3] === id);
      return { type: 'decisions', id: choice?.[3] };
    }
    if (kind === 'glossary') return { type: 'search' };
    if (kind === 'journeys' || kind === 'stories') {
      const aliases = { write: 'save', restore: 'recover' };
      if (kind === 'journeys' && id === 'backup') return { type: 'layer', id: 'recovery' };
      if (kind === 'journeys' && id === 'delete') return { type: 'part', id: 'record-delete' };
      const story = stories.find(s => s.id === (aliases[id] || id));
      if (!id) return { type: 'stories' };
      if (story) return { type: 'story', id: story.id, index: Math.min(story.steps.length - 1, Math.max(0, Number.parseInt(detail, 10) || 0)) };
    }
    if (G.layers.some(l => l.id === kind)) {
      if (V.parts[partID(id)]) return { type: 'part', id: partID(id) };
      if (!id && layerID(kind)) return { type: 'layer', id: layerID(kind) };
    }
    return { type: 'missing' };
  }
  function render() {
    const r = route();
    let page;
    switch (r.type) {
      case 'layer': page = V.layer(r.id); break;
      case 'part': page = V.part(r.id); break;
      case 'contract': page = V.contract(r.id, r.from); break;
      case 'contracts': page = V.contractsPage(); break;
      case 'stories': page = V.storyList(); break;
      case 'story': page = V.story(r.id, r.index); break;
      case 'sources': page = V.sources(); break;
      case 'decisions': page = V.decisions(r.id); break;
      case 'search': page = '<h1>Find a part or a definition</h1><p>Search every layer, shared contract, and detailed part.</p><button class="button" data-action="search">Search the guide</button>'; break;
      default: page = '<h1>This guide link is not available.</h1><p>The layers and search can help you find it.</p><a class="button" href="#diagram">Return to the whole system</a>';
    }
    main.innerHTML = page;
    root.querySelector('#nav-layers').toggleAttribute('aria-current', !['stories', 'story'].includes(r.type));
    root.querySelector('#nav-stories').toggleAttribute('aria-current', ['stories', 'story'].includes(r.type));
    root.querySelectorAll('.guide-nav [aria-current]').forEach(a => a.setAttribute('aria-current', 'page'));
    root.querySelector('#source-review').textContent = `Source review · ${G.reviewed}`;
    const title = main.querySelector('h1').textContent;
    document.title = `${title} · Inside LastDB`;
    root.querySelector('#announcement').textContent = title;
    window.scrollTo(0, 0);
    main.focus({ preventScroll: true });
    if (r.type === 'search') openSearch();
    const routeKey = JSON.stringify(r);
    if (routeKey !== lastRouteKey) {
      const isInitial = initialRender;
      initialRender = false;
      lastRouteKey = routeKey;
      if (r.type === 'layer') {
        emit('explore_layer_opened', { layer: r.id, initial: isInitial, source: 'lastdb-site' });
      } else if (r.type === 'part') {
        emit('explore_part_opened', { part: r.id, source: 'lastdb-site' });
      } else if (r.type === 'contract') {
        emit('explore_contract_opened', { contract: r.id, from: r.from, source: 'lastdb-site' });
      } else if (r.type === 'story') {
        const activeStory = stories.find(s => s.id === r.id);
        const totalSteps = activeStory ? activeStory.steps.length : 0;
        if (!startedStories.has(r.id)) {
          startedStories.add(r.id);
          emit('explore_story_started', { story: r.id, total_steps: totalSteps, source: 'lastdb-site' });
        }
        if (totalSteps > 0 && r.index >= totalSteps - 1 && !completedStories.has(r.id)) {
          completedStories.add(r.id);
          emit('explore_story_completed', { story: r.id, total_steps: totalSteps, source: 'lastdb-site' });
        }
      } else if (r.type === 'decisions') {
        emit('explore_decisions_opened', { decision: r.id || 'index', source: 'lastdb-site' });
      }
    }
  }
  const searchItems = [
    ...G.decisions.map(([title, reason, limit, id]) => ({ title, summary: reason, kind: 'Design choice', href: `#decisions/${id}`, text: `${reason} ${limit}` })),
    ...H.nodes.filter(n => n.id !== H.root).map(n => ({ title: n.title, summary: n.summary, kind: 'Layer', href: V.layerURL(n.id), text: [n.summary, n.why, ...(n.guarantees || [])].join(' ') })),
    ...H.contracts.map(c => ({ title: c.title, summary: c.summary, kind: 'Contract', href: `#contracts/${c.id}`, text: [c.summary, ...(c.guarantees || []), ...(c.limits || [])].join(' ') })),
    ...Object.values(V.parts).map(p => ({ title: p.name, summary: p.short, kind: V.nodes[V.partParents[p.id]].title, href: `#part/${p.id}`, text: [p.name, p.short, p.what, p.why, p.example, p.limit, p.glossary, ...(p.details || []), ...Object.keys(G.aliases).filter(key => G.aliases[key] === p.id)].join(' ') }))
  ];
  function search(value) {
    const words = value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const rank = item => words.every(word => item.title.toLowerCase().includes(word)) ? 0 : 1;
    const results = words.length ? searchItems.filter(item => words.every(word => `${item.title} ${item.kind} ${item.text}`.toLowerCase().includes(word))).sort((a, b) => rank(a) - rank(b)) : searchItems.filter(item => item.kind === 'Layer').slice(0, 10);
    root.querySelector('#search-status').textContent = words.length ? `${results.length} matches${results.length > 30 ? ' · showing the first 30' : ''}` : 'Start with a layer';
    root.querySelector('#search-results').innerHTML = results.length ? results.slice(0, 30).map(item => `<a class="search-result" href="${item.href}"><span>${V.esc(item.kind)}</span><strong>${V.esc(item.title)}</strong><small>${V.esc(item.summary)}</small></a>`).join('') : '<p class="empty">Try a shorter phrase, such as “memory” or “ack”.</p>';
  }
  let searchOpener;
  function openSearch() {
    searchOpener = document.activeElement;
    if (!dialog.open) {
      dialog.showModal();
      emit('explore_search_used', { action: 'open', source: 'lastdb-site' });
    }
    input.value = '';
    search('');
    input.focus();
  }
  listen(root, 'click', event => {
    const action = event.target.closest('[data-action]')?.dataset.action;
    if (action === 'search') openSearch();
    if (action === 'close-search') dialog.close();
    if (action === 'inside') {
      const heading = root.querySelector('#inside-heading');
      heading.setAttribute('tabindex', '-1'); heading.focus(); heading.scrollIntoView({ block: 'start' });
    }
    const result = event.target.closest('.search-result');
    if (result) {
      emit('explore_search_used', { action: 'select', target: result.getAttribute('href') || '', source: 'lastdb-site' });
      dialog.close();
      if (result.hash === location.hash) { event.preventDefault(); render(); }
    }
  });
  listen(dialog, 'close', () => { if (searchOpener?.isConnected) searchOpener.focus(); });
  listen(dialog, 'click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
  listen(input, 'input', () => search(input.value));
  listen(document, 'keydown', event => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); openSearch(); }
  });
  render();
  return { render, dispose() { listeners.abort(); if (dialog.open) dialog.close(); } };
};
