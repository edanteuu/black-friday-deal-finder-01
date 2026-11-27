// Router + live filters for DealVerdict. Hash routes:
//   #/            the board, with search and filters
//   #/deal/<id>   one deal, with its verdict and evidence
//   #/best        new all-time lows only
//   #/how         how every price was checked
//
// window.__shotReady is false while a page renders and true once it is on screen,
// so a screenshot script knows when to capture.
import { deals } from './data.js';
import { bestPage, dealPage, gridHtml, howPage, board, missing } from './views.js';

const app = document.getElementById('app');

const state = { q: '', cat: '', store: '', minoff: 0, sort: 'off' };

function renderGrid() {
  const grid = app.querySelector('[data-role="grid"]');
  const count = app.querySelector('[data-role="count"]');
  if (!grid) return;
  const { count: n, html } = gridHtml(deals, state);
  grid.innerHTML = html;
  count.textContent = n === deals.length ? `${n} deals on the board.` : `${n} of ${deals.length} deals match.`;
}

function render() {
  window.__shotReady = false;
  const hash = location.hash || '#/';
  const dealMatch = hash.match(/^#\/deal\/([^/?]+)/);
  if (dealMatch) {
    const found = deals.find((d) => d.id === decodeURIComponent(dealMatch[1]));
    document.title = `${found ? found.title : 'Not found'} | DealVerdict`;
    app.innerHTML = found ? dealPage(found, deals) : missing();
  } else if (hash.startsWith('#/best')) {
    document.title = 'New all-time lows | DealVerdict';
    app.innerHTML = bestPage(deals);
  } else if (hash.startsWith('#/how')) {
    document.title = 'How we check | DealVerdict';
    app.innerHTML = howPage(deals);
  } else if (hash === '#/' || hash === '#' || hash === '') {
    document.title = 'DealVerdict — Black Friday deals, checked today';
    app.innerHTML = board(deals, state);
    renderGrid();
    const q = app.querySelector('[data-filter="q"]');
    q.addEventListener('input', () => { state.q = q.value; renderGrid(); });
    for (const sel of app.querySelectorAll('select[data-filter]')) {
      sel.addEventListener('change', () => {
        const key = sel.dataset.filter;
        state[key] = key === 'minoff' ? Number(sel.value) : sel.value;
        renderGrid();
      });
    }
  } else {
    document.title = 'Not found | DealVerdict';
    app.innerHTML = missing();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
