// main.js — the router. Hash routes, no network: the site is its own files.
//
//   #/                          home: world picture, country explorer
//   #/country/<code>           one country's full profile
//   #/compare[/a/b/c]          side-by-side comparison (up to 3)
//   #/rankings?ind=<key>       ranked table for one indicator
//   #/indicators               what each indicator means
//   #/about                    sources and method
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { countryByCode } from './data.js';
import { aboutPage, comparePage, countryPage, home, indicatorsPage, missing, rankingsPage } from './views.js';

const app = document.getElementById('app');

function parseQuery(hash) {
  const q = hash.indexOf('?');
  if (q === -1) return {};
  return Object.fromEntries(new URLSearchParams(hash.slice(q + 1)));
}

function render() {
  window.__shotReady = false;
  const hash = location.hash || '#/';
  const query = parseQuery(hash);
  const path = hash.split('?')[0];
  const countryMatch = path.match(/^#\/country\/([^/?]+)/);
  const compareMatch = path.match(/^#\/compare(?:\/(.*))?/);
  if (path === '#/' || path === '#') {
    document.title = 'Meridian — National Statistics Atlas';
    app.innerHTML = home();
    wireSearch();
  } else if (countryMatch) {
    const found = countryByCode(decodeURIComponent(countryMatch[1]));
    document.title = `${found ? found.name : 'Not found'} | Meridian`;
    app.innerHTML = found ? countryPage(found) : missing();
  } else if (compareMatch) {
    const codes = compareMatch[1] ? compareMatch[1].split('/').filter(Boolean).slice(0, 3) : [];
    document.title = 'Compare countries | Meridian';
    app.innerHTML = comparePage(codes);
  } else if (path === '#/rankings') {
    document.title = 'Rankings | Meridian';
    app.innerHTML = rankingsPage(query.ind || 'gdp', query.region || null);
  } else if (path === '#/indicators') {
    document.title = 'Indicators | Meridian';
    app.innerHTML = indicatorsPage();
  } else if (path === '#/about') {
    document.title = 'About | Meridian';
    app.innerHTML = aboutPage();
  } else {
    document.title = 'Not found | Meridian';
    app.innerHTML = missing();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

// The home page's live country filter: typing narrows the 24-country grid.
function wireSearch() {
  const input = document.getElementById('country-search');
  const grid = document.getElementById('country-grid');
  const none = document.getElementById('no-match');
  if (!input || !grid) return;
  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    let visible = 0;
    grid.querySelectorAll('.country-card').forEach((card) => {
      const hit = !q || card.dataset.name.includes(q);
      card.style.display = hit ? '' : 'none';
      if (hit) visible += 1;
    });
    if (none) none.hidden = visible !== 0;
  });
}

window.addEventListener('hashchange', render);
render();
