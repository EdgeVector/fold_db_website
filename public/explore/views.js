/* Rendering only. Navigation and search are in app.js; facts live in the data files. */
window.createGuideViews = function (G, H, stories) {
  'use strict';
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
  const nodes = Object.fromEntries(H.nodes.map(n => [n.id, n]));
  const contracts = Object.fromEntries(H.contracts.map(c => [c.id, c]));
  const parts = Object.fromEntries(G.layers.flatMap(l => l.parts.map(p => ({ ...p, status: p.status || l.status }))).map(p => [p.id, p]));
  const parents = {}, partParents = {};
  for (const n of H.nodes) {
    for (const id of n.children || []) parents[id] = n.id;
    for (const id of n.parts || []) partParents[id] = n.id;
  }
  const layerURL = id => id === H.root ? '#diagram' : `#diagram/${encodeURIComponent(id)}`;
  const layerLink = id => `<a href="${layerURL(id)}">${esc(nodes[id].title)}</a>`;
  const partLink = id => `<a href="#part/${encodeURIComponent(id)}">${esc(parts[id].name)} <span aria-hidden="true">↗</span></a>`;
  const list = values => `<ul>${values.map(v => `<li>${esc(v)}</li>`).join('')}</ul>`;
  const paragraphs = values => values.map(v => `<p>${esc(v)}</p>`).join('');
  function path(id) {
    const result = [];
    for (let current = id; current; current = parents[current]) result.unshift(current);
    return result;
  }
  function crumbs(id, tail = '') {
    return `<nav class="breadcrumbs" aria-label="Location"><ol>${path(id).map((key, i, p) =>
      `<li>${i === p.length - 1 && !tail ? `<span aria-current="page">${esc(nodes[key].title)}</span>` : layerLink(key)}</li>`
    ).join('')}${tail ? `<li><span aria-current="page">${esc(tail)}</span></li>` : ''}</ol></nav>`;
  }
  function card(title, summary, url, label = 'Look inside') {
    return `<a class="layer-card" href="${url}"><h3>${esc(title)}</h3><p>${esc(summary)}</p><span class="card-action">${esc(label)} <span aria-hidden="true">→</span></span></a>`;
  }
  function contractLinks(ids, from) {
    return `<div class="contract-links">${ids.map(id => `<a href="#contracts/${encodeURIComponent(id)}/${encodeURIComponent(from)}">${esc(contracts[id].title)} <span aria-hidden="true">↗</span></a>`).join('')}</div>`;
  }
  function boundary(items, direction) {
    return `<ul class="boundary-list">${items.map(item => `<li><span class="boundary-peer">${direction} ${layerLink(item[direction === 'From' ? 'from' : 'to'])}</span><p>${esc(item.text)}</p></li>`).join('')}</ul>`;
  }
  function layerContract(n) {
    return `<section class="layer-contract" aria-labelledby="contract-heading">
      <div class="section-heading"><h2 id="contract-heading">The contract</h2><span>What this layer takes and promises</span></div>
      <div class="contract-columns"><div><h3>Inputs</h3>${boundary(n.inputs || [], 'From')}</div>
        <div><h3>Outputs</h3>${boundary(n.outputs || [], 'To')}</div>
        <div><h3>Core promise</h3>${list((n.guarantees || []).slice(0, 1))}${n.guarantees?.length > 1 ? `<details><summary>More guarantees & boundaries</summary>${list(n.guarantees.slice(1))}</details>` : ''}</div></div>
      ${(n.contracts || []).length ? `<div class="shared-contracts"><h3>Shared across layers</h3>${contractLinks(n.contracts, n.id)}<p class="caption">Open a contract to see each layer’s responsibility.</p></div>` : ''}
    </section>`;
  }
  function reference(ids, title = 'Explore the parts') {
    if (!ids.length) return '';
    const rows = values => `<div class="reference-list">${values.map(id => `<a href="#part/${id}"><strong>${esc(parts[id].name)}</strong><span>${esc(parts[id].short)}</span><b aria-hidden="true">→</b></a>`).join('')}</div>`;
    return `<section class="reference"><h2>${esc(title)}</h2>${rows(ids.slice(0, 4))}${ids.length > 4 ? `<details><summary>All ${ids.length} parts in this layer</summary>${rows(ids.slice(4))}</details>` : ''}</section>`;
  }
  function layer(id) {
    const n = nodes[id], root = id === H.root;
    const heading = root ? 'One system. Three layers.' : n.title;
    return `${crumbs(id)}<header class="page-heading"><p class="eyebrow">${root ? 'Start with the whole system' : 'Layer · '+esc(nodes[parents[id]].title)}</p><h1>${esc(heading)}</h1><p class="intro">${esc(n.summary)}</p>${!root && n.children.length ? '<button class="jump-inside" data-action="inside">Jump to sublayers ↓</button>' : ''}</header>
      ${root ? `<p class="orientation">Choose a layer. See its contract, then open a sublayer. You can always come back here.</p>` : layerContract(n)}
      ${(n.children || []).length ? `<section aria-labelledby="inside-heading"><div class="section-heading"><h2 id="inside-heading">${root ? 'Choose a layer' : 'Look inside'}</h2><span>${root ? 'Three responsibilities, one system' : 'One level deeper'}</span></div><div class="layer-cards">${n.children.map(key => card(nodes[key].title, nodes[key].summary, layerURL(key))).join('')}</div></section>` : ''}
      ${!root ? `<details class="technical layer-explanation"><summary>Why this layer exists & how it works</summary><p>${esc(n.why)}</p>${paragraphs(n.how || [])}</details>` : ''}
      ${(n.children || []).length && (n.parts || []).length ? `<details class="technical"><summary>Reference parts in this layer (${n.parts.length})</summary>${reference(n.parts)}</details>` : reference(n.parts || [])}
      ${root ? `<section class="learn-callout"><div><h2>Prefer to follow a story?</h2><p>Watch a save, read, shared change, or recovery cross the layers one step at a time.</p></div><a class="button" href="#stories">Choose a guided story →</a></section>
        <details class="root-contracts"><summary>See the contracts that connect the layers</summary><p>Each contract is defined once. Its participating layers link back to the same explanation.</p>${contractLinks(H.contracts.map(c => c.id), H.root)}</details>
        <p class="caption">New to LastDB? <a href="/about">Start with the product overview</a>. These layers explain responsibilities rather than individual source modules.</p>` : `<p class="back-link"><a href="${layerURL(parents[id])}">← Back to ${esc(nodes[parents[id]].title)}</a></p>`}`;
  }
  const statusLabel = status => ({
    'dev-operation': 'DEV only', candidate: 'Unreleased source', current: 'Current source',
    partial: 'Implemented · partial', planned: 'Future design', disabled: 'Release disabled',
    manual: 'Implemented · manual', optin: 'Implemented · optional', configured: 'Requires service setup',
    dev: 'DEV only · release off', unconnected: 'Source only · not connected'
  }[status] || 'Current source');
  function source(p) {
    const url = p.source ? `https://github.com/${p.repository || 'EdgeVector/lastdb'}/blob/${p.revision || G.revision}/${p.source}` : '/explore/sources/design-notes.html';
    return `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${p.source ? 'Read the source' : 'Read the source notes'} ↗</a>`;
  }
  function part(id) {
    const p = parts[id], owner = nodes[partParents[id]], cids = owner.contracts || [];
    return `${crumbs(owner.id, p.name)}<header class="page-heading"><p class="eyebrow">Part · ${esc(owner.title)}</p><h1>${esc(p.name)}</h1><span class="badge">${statusLabel(p.status)}</span><p class="intro">${esc(p.what)}</p></header>
      <section class="part-context"><h2>Its layer contract</h2><p>This part belongs to ${layerLink(owner.id)}. Open the layer for its inputs, outputs, and boundaries.</p>${contractLinks(cids, owner.id)}</section>
      <section class="how-section"><h2>Why it exists</h2><p>${esc(p.why)}</p></section>
      <section class="example"><h2>A concrete example</h2><p>${esc(p.example)}</p></section>
      <details class="technical"><summary>Limits & implementation details</summary><p>${esc(p.limit)}</p>${paragraphs(p.details || [])}</details>
      ${(p.links || []).length ? `<details class="technical"><summary>Connected parts (${p.links.length})</summary><div class="related-parts">${p.links.map(key => `<div>${partLink(key)}<small>${esc(nodes[partParents[key]].title)}</small></div>`).join('')}</div></details>` : ''}
      <div class="source-row"><span>Source reviewed ${esc(G.reviewed)}</span>${source(p)}</div>
      <p class="back-link"><a href="${layerURL(owner.id)}">← Back to ${esc(owner.title)}</a></p>`;
  }
  function contract(id, from) {
    const c = contracts[id], origin = nodes[from] || nodes[H.root];
    return `${crumbs(origin.id, c.title)}<header class="page-heading"><p class="eyebrow">Shared contract</p><h1>${esc(c.title)}</h1><p class="intro">${esc(c.summary)}</p></header>
      <section class="contract-promise"><h2>The agreement</h2>${list(c.guarantees || [])}</section>
      <section><div class="section-heading"><h2>Who does what</h2><span>Follow this contract across layers</span></div><div class="participant-list">${c.participants.map(p => `<article><h3>${layerLink(p.layer)}</h3><p>${esc(p.role)}</p></article>`).join('')}</div></section>
      <section class="how-section"><h2>How it works</h2>${paragraphs(c.how || [])}</section>
      <section class="contract-limits"><h2>Where the promise stops</h2>${list(c.limits || [])}</section>
      <details class="technical"><summary>Implementation & sources</summary><div class="related-parts">${c.parts.map(key => `<div>${partLink(key)}<small>${source(parts[key])}</small></div>`).join('')}</div></details>
      <details class="technical"><summary>All layers using this contract</summary><div class="contract-links">${H.nodes.filter(n => n.contracts.includes(id)).map(n => layerLink(n.id)).join('')}</div></details>
      <p class="back-link"><a href="${layerURL(origin.id)}">← Back to ${esc(origin.title)}</a> · <a href="#contracts">All contracts</a></p>`;
  }
  function contractsPage() {
    return `${crumbs(H.root, 'Shared contracts')}<header class="page-heading"><p class="eyebrow">Across the layers</p><h1>Shared contracts</h1><p class="intro">One agreement, several responsibilities. Choose a contract to see what each layer must provide.</p></header><div class="layer-cards">${H.contracts.map(c => card(c.title, c.summary, `#contracts/${c.id}/${H.root}`, 'Follow the contract')).join('')}</div>`;
  }
  function storyList() {
    return `${crumbs(H.root, 'Guided stories')}<header class="page-heading"><p class="eyebrow">An optional way to learn</p><h1>Follow one request.</h1><p class="intro">Choose a story. See one step at a time, and open a layer or contract whenever you want more detail.</p></header><div class="layer-cards">${stories.map(s => card(s.title, s.summary, `#stories/${s.id}/0`, `${s.steps.length} steps`)).join('')}</div><p class="caption">Illustrative explanations. These stories do not run a database operation.</p>`;
  }
  function story(id, index) {
    const s = stories.find(item => item.id === id), item = s.steps[index];
    const n = nodes[item.layer], top = path(n.id)[1];
    return `${crumbs(H.root, s.title)}<div class="story-header"><a href="#stories">← All stories</a><span>Step ${index + 1} of ${s.steps.length}</span></div>
      <header class="page-heading"><p class="eyebrow">${esc(s.title)}</p><h1>${esc(item.title)}</h1></header>
      <nav class="story-layers" aria-label="Layers in this story">${nodes[H.root].children.map(key => `<a href="${layerURL(key)}" ${key === top ? 'aria-current="step"' : ''}>${esc(nodes[key].title)}${key === top ? '<span>Current layer</span>' : ''}</a>`).join('')}</nav>
      <article class="story-step"><p class="eyebrow">Inside ${esc(n.title)}</p><p class="intro">${esc(item.text)}</p><h2>Why this step matters</h2><p>${esc(item.why)}</p><div class="story-explore"><a href="${layerURL(n.id)}">Open ${esc(n.title)} →</a>${partLink(item.part)}</div>
        ${(n.contracts || []).length ? `<details><summary>Contracts used here</summary>${contractLinks(n.contracts, n.id)}</details>` : ''}</article>
      <nav class="story-controls" aria-label="Story steps">${index ? `<a class="button secondary" href="#stories/${s.id}/${index - 1}">← Previous</a>` : '<span></span>'}${index < s.steps.length - 1 ? `<a class="button" href="#stories/${s.id}/${index + 1}">Next step →</a>` : '<a class="button" href="#stories">Finish story →</a>'}</nav>
      <p class="caption"><a href="#stories/${s.id}/0">Start again</a> · <a href="#diagram">Return to the layers</a></p>`;
  }
  function sources() {
    return `${crumbs(H.root, 'Sources & limits')}<header class="page-heading"><p class="eyebrow">Evidence, not live status</p><h1>Sources & limits</h1><p class="intro">Reviewed ${esc(G.reviewed)} at <code>${G.revision.slice(0, 9)}</code>. Completed reviews cover ${G.reviewedCommits} commits after October 21.</p></header>
      <p>The hierarchy organizes ${Object.keys(parts).length} source-reviewed parts. Each part links to its implementation and distinguishes current, partial, disabled, and proposed behavior.</p>
      <div class="source-cards"><section><h2>Local success</h2><p>A write reaches the ordered disk commit and memory publication before acknowledgement. On macOS, recent acknowledged bytes can remain in the drive cache until a full flush. Cloud storage is separate.</p>${partLink('flush')}</section>
      <section><h2>Recovery</h2><p>Recovery uses the newest checkpoint and later signed entries. There is no older-checkpoint fallback. Frozen streams can leave later data incomplete; source support does not establish PROD recovery.</p>${partLink('restore')}</section>
      <section><h2>Sharing</h2><p>Read permits reading. Submit members send publisher-reviewed proposals without attachments. Write members commit directly on their own signed streams. Grants choose the write path; database creation has no mode selector. Local success does not confirm cloud delivery, and source support does not establish a deployed relay’s behavior.</p>${partLink('member-write-rules')}</section></div>
      <p><a href="#decisions">Why these design choices?</a> · <a href="/explore/sources/design-notes.html" target="_blank" rel="noopener noreferrer">Detailed source notes and deployment evidence ↗</a></p><p>This guide does not connect to your database or establish a primary upgrade.</p>`;
  }
  function decisions(selected) {
    const choices = selected ? G.decisions.filter(item => item[3] === selected) : G.decisions;
    if (selected && !choices.length) return decisions();
    return `${crumbs(H.root, 'Design choices')}<header class="page-heading"><p class="eyebrow">Reasons and trade-offs</p><h1>Why these choices?</h1><p class="intro">Open one choice to see its purpose and the limit that comes with it.</p></header>${choices.map(([title, reason, limit, id]) => `<details class="technical" ${selected ? 'open' : ''}><summary>${esc(title)}</summary><p>${esc(reason)}</p><h2>The trade-off</h2><p>${esc(limit)}</p>${partLink(id)}</details>`).join('')}${selected ? '<p class="back-link"><a href="#decisions">← All design choices</a></p>' : ''}`;
  }
  return { esc, nodes, contracts, parts, parents, partParents, path, layerURL, layer, part, contract, contractsPage, storyList, story, sources, decisions };
};
