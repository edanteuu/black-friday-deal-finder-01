// Pages for DealVerdict, built from the deal data in data.js. Every value is escaped before it goes into the page.
import { VERDICTS, checkedText, checkedUtc, escape, pctOff, saved, usd } from './format.js';

function verdictBadge(d) {
  const v = VERDICTS[d.verdict];
  return `<span class="verdict verdict-${d.verdict}" title="${escape(v.note)}">${v.label}</span>`;
}

function card(d) {
  return `<article class="card">
  <div class="card-top"><span class="store">${escape(d.store)}</span><span class="cat">${escape(d.category)}</span></div>
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
  <p class="blurb">${escape(d.blurb)}</p>
  <div class="price-row">
    <span class="price">${usd(d.price)}</span>
    <span class="was"><s>${usd(d.was)}</s></span>
    <span class="off">${pctOff(d)}% off</span>
  </div>
  <div class="card-meta">${verdictBadge(d)}<span class="save">Save ${usd(saved(d))}</span></div>
  <p class="checked">Checked ${checkedText(d.checked)}</p>
  <p class="card-links"><a class="btn" href="#/deal/${encodeURIComponent(d.id)}">Why this verdict</a> <a class="btn ghost" href="${escape(d.url)}" rel="noopener">At ${escape(d.store)} &rarr;</a></p>
</article>`;
}

export function board(deals, state) {
  const cats = [...new Set(deals.map((d) => d.category))].sort();
  const stores = [...new Set(deals.map((d) => d.store))].sort();
  const newLows = deals.filter((d) => d.verdict === 'new-low').length;
  const avgOff = Math.round(deals.reduce((a, d) => a + pctOff(d), 0) / deals.length);
  return `<section class="hero">
  <h1>Black Friday deals, <em>checked today</em></h1>
  <p class="lede">Every deal below was read from a store or a deals source on 27 November 2026. Each one carries a verdict: is it really a deal, or just a sale sticker?</p>
  <ul class="stats">
    <li><strong>${deals.length}</strong> deals checked</li>
    <li><strong>${newLows}</strong> new all-time lows</li>
    <li><strong>${avgOff}%</strong> average discount</li>
    <li><strong>${stores.length}</strong> stores</li>
  </ul>
</section>
<section class="controls" aria-label="Search and filter deals">
  <label class="search">Search <input type="search" data-filter="q" value="${escape(state.q)}" placeholder="Product, store or brand&hellip;"></label>
  <label>Category
    <select data-filter="cat"><option value="">All categories</option>${cats.map((c) => `<option${c === state.cat ? ' selected' : ''}>${escape(c)}</option>`).join('')}</select>
  </label>
  <label>Store
    <select data-filter="store"><option value="">All stores</option>${stores.map((s) => `<option${s === state.store ? ' selected' : ''}>${escape(s)}</option>`).join('')}</select>
  </label>
  <label>Discount
    <select data-filter="minoff">
      <option value="0"${state.minoff === 0 ? ' selected' : ''}>Any discount</option>
      <option value="25"${state.minoff === 25 ? ' selected' : ''}>25% off or more</option>
      <option value="40"${state.minoff === 40 ? ' selected' : ''}>40% off or more</option>
      <option value="50"${state.minoff === 50 ? ' selected' : ''}>50% off or more</option>
    </select>
  </label>
  <label>Sort by
    <select data-filter="sort">
      <option value="off"${state.sort === 'off' ? ' selected' : ''}>Biggest % off</option>
      <option value="saved"${state.sort === 'saved' ? ' selected' : ''}>Most dollars saved</option>
      <option value="price"${state.sort === 'price' ? ' selected' : ''}>Lowest price</option>
      <option value="low"${state.sort === 'low' ? ' selected' : ''}>New lows first</option>
    </select>
  </label>
</section>
<p class="count" data-role="count"></p>
<div class="grid" data-role="grid"></div>
<section class="legend">
  <h2>What the verdict means</h2>
  <ul>
    <li><span class="verdict verdict-new-low">NEW LOW</span> — the lowest price anyone has seen for this product. Buy with confidence.</li>
    <li><span class="verdict verdict-strong">STRONG DEAL</span> — matches the lowest price seen before, or a deep cut on something that rarely drops.</li>
    <li><span class="verdict verdict-fair">FAIR DEAL</span> — a genuine cut, but routine: this price (or close to it) comes around often.</li>
  </ul>
  <p><a href="#/how">How we check every price &rarr;</a></p>
</section>`;
}

export function gridHtml(deals, state) {
  const q = state.q.trim().toLowerCase();
  let shown = deals.filter(
    (d) =>
      (state.cat === '' || d.category === state.cat) &&
      (state.store === '' || d.store === state.store) &&
      pctOff(d) >= state.minoff &&
      (q === '' || `${d.title} ${d.store} ${d.category} ${d.blurb}`.toLowerCase().includes(q)),
  );
  const rank = { 'new-low': 0, strong: 1, fair: 2 };
  if (state.sort === 'off') shown.sort((a, b) => pctOff(b) - pctOff(a) || saved(b) - saved(a));
  else if (state.sort === 'saved') shown.sort((a, b) => saved(b) - saved(a));
  else if (state.sort === 'price') shown.sort((a, b) => a.price - b.price);
  else shown.sort((a, b) => rank[a.verdict] - rank[b.verdict] || pctOff(b) - pctOff(a));
  return { count: shown.length, html: shown.length === 0 ? '<p class="empty">No deal matches those filters. <a href="#/">Clear the filters</a> to see the whole board.</p>' : shown.map(card).join('') };
}

export function dealPage(d, all) {
  const v = VERDICTS[d.verdict];
  const related = all.filter((x) => x.category === d.category && x.id !== d.id).slice(0, 3);
  return `<p class="crumb"><a href="#/">&larr; All deals</a> &middot; <a href="#/best">New lows</a></p>
<article class="detail">
  <div class="card-top"><span class="store">${escape(d.store)}</span><span class="cat">${escape(d.category)}</span></div>
  <h1>${escape(d.title)}</h1>
  <p class="blurb big">${escape(d.blurb)}</p>
  <div class="price-box">
    <div><span class="lbl">Sale price</span><span class="price big">${usd(d.price)}</span></div>
    <div><span class="lbl">Usual price</span><span class="was big"><s>${usd(d.was)}</s></span></div>
    <div><span class="lbl">You save</span><span class="save big">${usd(saved(d))} (${pctOff(d)}%)</span></div>
  </div>
  <div class="verdict-box verdict-${d.verdict}">
    <strong>${v.label} — ${escape(v.note)}</strong>
    <p>${escape(d.verdictNote)}</p>
  </div>
  <dl class="facts">
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Price checked</dt><dd>${checkedText(d.checked)} (${checkedUtc(d.checked)})</dd>
    <dt>Read in</dt><dd>${escape(d.source)} — <a href="${escape(d.sourceUrl)}" rel="noopener">${escape(d.sourceUrl.replace(/^https?:\/\//, '').split('/')[0])}</a></dd>
  </dl>
  <p><a class="btn big" href="${escape(d.url)}" rel="noopener">Find it at ${escape(d.store)} &rarr;</a></p>
  <p class="fine">The store link goes to the product at ${escape(d.store)}. Prices change fast on Black Friday — if the price has moved, the deal is gone; check before you buy.</p>
</article>
${related.length ? `<section><h2>More ${escape(d.category)} deals</h2><div class="grid">${related.map(card).join('')}</div></section>` : ''}`;
}

export function bestPage(deals) {
  const lows = deals.filter((d) => d.verdict === 'new-low').sort((a, b) => pctOff(b) - pctOff(a));
  return `<section class="hero">
  <h1>New all-time lows</h1>
  <p class="lede">${lows.length} products are cheaper today than they have ever been, as far as the deal trackers and roundups we read can tell. These are the deals worth acting on first.</p>
</section>
<div class="grid">${lows.map(card).join('')}</div>
<p class="fine">A "new low" means no lower price was recorded for this product in the sources we checked on 27 November 2026. It is the strongest signal on this board.</p>`;
}

export function howPage(deals) {
  const sources = [...new Map(deals.map((d) => [d.source, d.sourceUrl])).entries()];
  return `<section class="hero">
  <h1>How we check every deal</h1>
  <p class="lede">A deal only makes this board if a store or a named deals source actually showed that price when we looked — on 27 November 2026, Black Friday week. No guessed prices, no copied listicles, no placeholders.</p>
</section>
<section class="how">
  <h2>The check, step by step</h2>
  <ol>
    <li><strong>Find it.</strong> We read live Black Friday roundups and deal trackers published 25–27 November 2026 and note the price each one shows.</li>
    <li><strong>Read the price at the store.</strong> The sale price must appear on the store's own page or in a deals source that names the store. The usual price is the product's list price at that store.</li>
    <li><strong>Judge the verdict.</strong> NEW LOW means no lower price was recorded before; STRONG DEAL matches a previous low or is a deep cut on a product that rarely drops; FAIR DEAL is a genuine cut that comes around often.</li>
    <li><strong>Stamp it.</strong> Every deal shows when its price was checked and where it was read, so you can check it yourself.</li>
  </ol>
  <h2>What we will not do</h2>
  <ul>
    <li>List a price no source showed.</li>
    <li>Call a routine sale a record low.</li>
    <li>Take money from a store to rank its deals higher — this board takes no payment from any store.</li>
  </ul>
  <h2>Sources read for this board</h2>
  <ul class="sources">${sources.map(([name, url]) => `<li><a href="${escape(url)}" rel="noopener">${escape(name)}</a></li>`).join('')}</ul>
  <p class="fine">All ${deals.length} deals were checked on 27 November 2026. Prices move fast during Black Friday — a deal listed here may sell out or change price; always verify at the store before buying.</p>
</section>`;
}

export function missing() {
  return `<h1>Not found</h1><p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
