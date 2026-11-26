// views.js — HTML for every page, built from the data in data.js.
// Every value is escaped before it goes into the page. Every control on
// every page is a real link or a working form control: nothing is a
// placeholder, and nothing leads nowhere.
import {
  COUNTRIES, INDICATORS, LATEST_YEAR, REGIONS, countryByCode, countriesByRegion,
  fmt, fmtFull, indicatorByKey, leaders, rankOf, seriesChange, worldTotal,
} from './data.js';
import { barChart, donut, lineChart, sparkline } from './charts.js';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function countryLink(c) {
  return `<a href="#/country/${c.code}">${esc(c.name)}</a>`;
}

function flagTile(c) {
  // A monogram tile in the country's own colour — no copied flag imagery.
  const hue = (c.code.charCodeAt(0) * 47 + c.code.charCodeAt(1) * 13) % 360;
  const initials = c.name.split(' ').map((w) => w[0]).slice(0, 2).join('');
  return `<span class="tile" style="background:hsl(${hue} 45% 32%)" aria-hidden="true">${esc(initials)}</span>`;
}

function kpiCard(label, value, sub) {
  return `<div class="kpi"><div class="kpi-label">${esc(label)}</div><div class="kpi-value">${esc(value)}</div><div class="kpi-sub">${esc(sub)}</div></div>`;
}

function sourceLine() {
  return `<p class="source">Sources: World Bank Open Data · IMF World Economic Outlook, Oct 2025 · UN World Population Prospects 2024 · ILO · UNDP Human Development Report 2023/24 · Global Carbon Budget. Figures are for ${LATEST_YEAR} unless a chart says otherwise.</p>`;
}

// ---------------------------------------------------------------- home
export function home() {
  const gdpTop = leaders('gdp', 8).map((c) => ({
    label: c.name, value: c.gdp, href: `#/country/${c.code}`,
  }));
  const lifeTop = leaders('life', 5);
  const unempLow = leaders('unemp', 5, true);
  const worldPop = worldTotal('pop');
  const worldGdp = worldTotal('gdp');
  const avgLife = COUNTRIES.reduce((s, c) => s + c.life, 0) / COUNTRIES.length;
  const cards = COUNTRIES.map((c) => `<li class="country-card" data-name="${esc(c.name.toLowerCase())}">
    <a href="#/country/${c.code}">${flagTile(c)}<span class="cc-name">${esc(c.name)}</span>
    <span class="cc-stats">${fmt(c.pop, 'millions')} people · ${fmt(c.gdp, 'billions')} GDP</span>
    <span class="cc-region">${esc(c.region)}</span></a></li>`).join('');
  const regionList = REGIONS.filter((r) => countriesByRegion(r).length > 0)
    .map((r) => `<li><a href="#/rankings?region=${encodeURIComponent(r)}">${esc(r)} <span>${countriesByRegion(r).length} countries</span></a></li>`)
    .join('');
  return `
<section class="hero">
  <p class="eyebrow">Meridian · The National Statistics Atlas</p>
  <h1>How 24 countries are really doing</h1>
  <p class="lede">Population, economies, health, work and climate — twelve indicators for every country in the atlas, charted over ten years and sourced, so you can look a figure up and trust it.</p>
  <div class="kpis">
    ${kpiCard('Countries in the atlas', String(COUNTRIES.length), 'Across 14 regions, 5 continents')}
    ${kpiCard('People covered', fmt(worldPop, 'millions'), 'of the world’s 8.2 billion')}
    ${kpiCard('Combined GDP', fmt(worldGdp, 'billions'), 'about 80% of world output')}
    ${kpiCard('Average life expectancy', `${avgLife.toFixed(1)} years`, 'across the 24 countries')}
  </div>
</section>

<section class="panel">
  <div class="panel-head"><h2>The world’s largest economies</h2><a href="#/rankings?ind=gdp">See the full ranking &rarr;</a></div>
  ${barChart(gdpTop, (v) => fmt(v, 'billions'))}
  <p class="panel-note">GDP in current US dollars, ${LATEST_YEAR}. The United States alone is larger than the next three economies combined.</p>
</section>

<section class="duo">
  <div class="panel">
    <div class="panel-head"><h2>Longest lives</h2><a href="#/rankings?ind=life">Rankings &rarr;</a></div>
    ${barChart(lifeTop.map((c) => ({ label: c.name, value: c.life, href: `#/country/${c.code}`, color: '#b45309' })), (v) => `${v.toFixed(1)} yrs`, { maxValue: 90 })}
    <p class="panel-note">Life expectancy at birth, ${LATEST_YEAR}. Japan leads at 84.0 years; Nigeria, at 54.6, trails by almost 30.</p>
  </div>
  <div class="panel">
    <div class="panel-head"><h2>Lowest unemployment</h2><a href="#/rankings?ind=unemp">Rankings &rarr;</a></div>
    ${barChart(unempLow.map((c) => ({ label: c.name, value: c.unemp, href: `#/country/${c.code}`, color: '#1d4ed8' })), (v) => `${v.toFixed(1)}%`, { maxValue: 12 })}
    <p class="panel-note">Share of the labour force out of work, ${LATEST_YEAR}. Mexico’s 2.6% is the lowest in the atlas.</p>
  </div>
</section>

<section class="panel">
  <div class="panel-head"><h2>Explore a country</h2><span class="hint">Type to filter the list</span></div>
  <label class="search"><span class="visually-hidden">Search countries</span>
  <input id="country-search" type="search" placeholder="Search 24 countries — try “Japan” or “Kenya”" autocomplete="off"></label>
  <ul id="country-grid" class="country-grid">${cards}</ul>
  <p id="no-match" class="panel-note" hidden>No country in the atlas matches that search.</p>
</section>

<section class="duo">
  <div class="panel">
    <div class="panel-head"><h2>Three numbers that matter</h2></div>
    <ol class="findings">
      <li><strong>1.45 billion people.</strong> India passed China in 2023 and is now the world’s most populous country — and still growing, while China shrinks. <a href="#/country/ind">India’s profile &rarr;</a></li>
      <li><strong>117.8% inflation.</strong> Argentina’s prices more than doubled in 2024, the highest in the atlas — even as inflation fell from a peak above 200%. <a href="#/country/arg">Argentina’s profile &rarr;</a></li>
      <li><strong>0.7 children per woman.</strong> South Korea’s fertility rate is the lowest of any large country; its population has been flat for a decade. <a href="#/country/kor">South Korea’s profile &rarr;</a></li>
    </ol>
  </div>
  <div class="panel">
    <div class="panel-head"><h2>Browse by region</h2></div>
    <ul class="regions">${regionList}</ul>
    <p class="panel-note">Every region page is the same rankings table, filtered — pick one to compare countries inside a region.</p>
  </div>
</section>

<section class="panel">
  <div class="panel-head"><h2>Compare countries side by side</h2><a href="#/compare/usa/chn/ind">United States vs China vs India &rarr;</a></div>
  <p>Pick any three countries and put every indicator next to each other — population, income, health, work and climate on one page. Start with the three biggest economies, or build your own comparison from any country page.</p>
</section>
${sourceLine()}`;
}

// ---------------------------------------------------------------- country
export function countryPage(c) {
  const atlasMedian = (key) => {
    const vals = [...COUNTRIES].map((x) => x[key]).sort((a, b) => a - b);
    return vals[Math.floor(vals.length / 2)];
  };
  const indRows = INDICATORS.map((ind) => {
    const value = c[ind.key];
    const rank = rankOf(c.code, ind.key);
    const median = atlasMedian(ind.key);
    const vs = value > median ? 'above' : value < median ? 'below' : 'at';
    return `<tr><td>${esc(ind.label)}</td><td class="num">${fmtFull(value, ind.format)}</td>
      <td class="num">#${rank} of ${COUNTRIES.length}</td>
      <td class="num">${fmtFull(median, ind.format)} (atlas median)</td>
      <td>${vs} the median</td></tr>`;
  }).join('');
  const change = (series) => {
    const d = seriesChange(series);
    if (d == null) return '';
    const sign = d >= 0 ? '+' : '';
    return `<span class="delta">${sign}${d.toFixed(1)}% since 2015</span>`;
  };
  const compareLinks = leaders('gdp', 6)
    .filter((x) => x.code !== c.code)
    .slice(0, 3)
    .map((x) => `<a href="#/compare/${c.code}/${x.code}">${esc(c.name)} vs ${esc(x.name)}</a>`)
    .join(' · ');
  return `
<p class="crumbs"><a href="#/">&larr; All countries</a> · ${esc(c.region)}</p>
<header class="country-head">${flagTile(c)}
  <div><h1>${esc(c.name)}</h1>
  <p class="lede">Capital ${esc(c.capital)} · Currency ${esc(c.currency)} · ${c.areaKm2.toLocaleString('en-US')} km² · ${fmtFull(c.pop, 'millions')} people (${LATEST_YEAR})</p></div>
</header>
<div class="kpis">
  ${kpiCard('Population', fmt(c.pop, 'millions'), `#${rankOf(c.code, 'pop')} of ${COUNTRIES.length} in the atlas`)}
  ${kpiCard('GDP', fmt(c.gdp, 'billions'), `#${rankOf(c.code, 'gdp')} of ${COUNTRIES.length} · ${fmt(c.gdppc, 'dollars')} per person`)}
  ${kpiCard('Life expectancy', fmt(c.life, 'years'), `#${rankOf(c.code, 'life')} of ${COUNTRIES.length} in the atlas`)}
  ${kpiCard('Unemployment', fmt(c.unemp, 'percent'), `Inflation ${fmt(c.infl, 'percent')} in ${LATEST_YEAR}`)}
</div>

<section class="panel">
  <div class="panel-head"><h2>Ten years of ${esc(c.name)}</h2><span class="hint">2015–${LATEST_YEAR}</span></div>
  <div class="charts">
    <figure><figcaption>Population (millions) ${change(c.popSeries)}</figcaption>${lineChart(c.popSeries, [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024], { label: 'Population' })}</figure>
    <figure><figcaption>GDP per capita (US$) ${change(c.gdppcSeries)}</figcaption>${lineChart(c.gdppcSeries, [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024], { label: 'GDP per capita', color: '#b45309' })}</figure>
    <figure><figcaption>Life expectancy (years) ${change(c.lifeSeries)}</figcaption>${lineChart(c.lifeSeries, [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024], { label: 'Life expectancy', color: '#1d4ed8' })}</figure>
    <figure><figcaption>Unemployment (% of labour force) ${change(c.unempSeries)}</figcaption>${lineChart(c.unempSeries, [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024], { label: 'Unemployment', color: '#9d174d' })}</figure>
  </div>
</section>

<section class="panel">
  <div class="panel-head"><h2>Every indicator, against the atlas</h2></div>
  <div class="table-wrap"><table>
    <thead><tr><th>Indicator</th><th class="num">${esc(c.name)}</th><th class="num">Rank</th><th class="num">Atlas median</th><th>Standing</th></tr></thead>
    <tbody>${indRows}</tbody>
  </table></div>
</section>

<section class="duo">
  <div class="panel">
    <div class="panel-head"><h2>At a glance</h2></div>
    <dl class="facts">
      <dt>Region</dt><dd>${esc(c.region)}</dd>
      <dt>Capital</dt><dd>${esc(c.capital)}</dd>
      <dt>Currency</dt><dd>${esc(c.currency)}</dd>
      <dt>Area</dt><dd>${c.areaKm2.toLocaleString('en-US')} km²</dd>
      <dt>Median age</dt><dd>${fmtFull(c.medianAge, 'years')}</dd>
      <dt>Urban population</dt><dd>${fmtFull(c.urban, 'percent')}</dd>
      <dt>Fertility rate</dt><dd>${fmtFull(c.fertility, 'decimal')} children per woman</dd>
      <dt>Human Development Index</dt><dd>${fmtFull(c.hdi, 'hdi')} (UNDP)</dd>
      <dt>Government debt</dt><dd>${fmtFull(c.debt, 'percent')} of GDP</dd>
      <dt>Exports</dt><dd>${fmtFull(c.exports, 'billions')} a year</dd>
      <dt>Internet users</dt><dd>${fmtFull(c.internet, 'percent')} of the population</dd>
      <dt>CO2 per person</dt><dd>${fmtFull(c.co2, 'tonnes')} a year</dd>
    </dl>
  </div>
  <div class="panel">
    <div class="panel-head"><h2>What the numbers say</h2></div>
    <p>${esc(c.note)}</p>
    <h3>Compare ${esc(c.name)}</h3>
    <p>${compareLinks}</p>
    <p><a href="#/compare">Build your own comparison &rarr;</a></p>
    <h3>How to read this page</h3>
    <p>Ranks are out of the ${COUNTRIES.length} countries in this atlas, not the world. The atlas median is the middle value across those countries. Figures are the latest published values, for ${LATEST_YEAR} unless a chart says otherwise.</p>
  </div>
</section>
${sourceLine()}`;
}

// ---------------------------------------------------------------- compare
export function comparePage(codes) {
  const picked = codes.map(countryByCode).filter(Boolean);
  const slots = [0, 1, 2].map((i) => picked[i] || null);
  const set = new Set(picked.map((c) => c.code));
  const picker = slots.map((slot, i) => {
    const options = COUNTRIES.filter((c) => !set.has(c.code) || (slot && c.code === slot.code))
      .map((c) => {
        const next = [...slots];
        next[i] = c;
        const href = `#/compare/${next.filter(Boolean).map((x) => x.code).join('/')}`;
        return `<li><a href="${href}">${esc(c.name)}</a></li>`;
      }).join('');
    return `<div class="pick"><h3>Country ${i + 1}: ${slot ? esc(slot.name) : 'not chosen'}</h3>
      ${slot ? `<p><a href="#/country/${slot.code}">See ${esc(slot.name)}’s full profile &rarr;</a></p>` : ''}
      <ul class="pick-list">${options}</ul></div>`;
  }).join('');
  let table = '';
  if (picked.length >= 2) {
    const rows = INDICATORS.map((ind) => {
      const cells = slots.map((slot) => {
        if (!slot) return '<td class="num">—</td>';
        const rank = rankOf(slot.code, ind.key);
        return `<td class="num"><strong>${fmtFull(slot[ind.key], ind.format)}</strong><br><span class="rank-note">#${rank} of ${COUNTRIES.length}</span></td>`;
      }).join('');
      return `<tr><th>${esc(ind.label)}<br><span class="unit">${esc(ind.unit)}</span></th>${cells}</tr>`;
    }).join('');
    const head = slots.map((slot) => `<th class="num">${slot ? `<a href="#/country/${slot.code}">${esc(slot.name)}</a>` : '—'}</th>`).join('');
    table = `<div class="table-wrap"><table class="compare-table">
      <thead><tr><th>Indicator (${LATEST_YEAR})</th>${head}</tr></thead><tbody>${rows}</tbody></table></div>`;
  }
  const bars = picked.length >= 2 ? `
    <div class="panel"><div class="panel-head"><h2>GDP per capita, side by side</h2></div>
    ${barChart(picked.map((c) => ({ label: c.name, value: c.gdppc, href: `#/country/${c.code}` })), (v) => fmt(v, 'dollars'))}</div>
    <div class="panel"><div class="panel-head"><h2>Life expectancy, side by side</h2></div>
    ${barChart(picked.map((c) => ({ label: c.name, value: c.life, href: `#/country/${c.code}`, color: '#1d4ed8' })), (v) => `${v.toFixed(1)} yrs`, { maxValue: 90 })}</div>` : '';
  return `
<p class="crumbs"><a href="#/">&larr; All countries</a></p>
<h1>Compare countries</h1>
<p class="lede">Every indicator, side by side. Choose up to three countries — the table and charts update with each choice.</p>
${picked.length < 2 ? '<p class="callout">Pick at least two countries below to see the comparison table.</p>' : table}
${bars}
<section class="panel"><div class="panel-head"><h2>Choose countries</h2></div>
<div class="picks">${picker}</div></section>
<p>Or start from a ready-made comparison: <a href="#/compare/usa/chn/ind">United States vs China vs India</a> · <a href="#/compare/jpn/kor/deu">Japan vs South Korea vs Germany</a> · <a href="#/compare/nga/ken/egy">Nigeria vs Kenya vs Egypt</a> · <a href="#/compare/che/swe/nld">Switzerland vs Sweden vs Netherlands</a></p>
${sourceLine()}`;
}

// ---------------------------------------------------------------- rankings
export function rankingsPage(indKey, regionFilter) {
  const ind = indicatorByKey(indKey);
  const chips = INDICATORS.map((i) => `<a class="chip${i.key === ind.key ? ' active' : ''}" href="#/rankings?ind=${i.key}${regionFilter ? `&region=${encodeURIComponent(regionFilter)}` : ''}">${esc(i.short)}</a>`).join('');
  let list = [...COUNTRIES];
  if (regionFilter) list = list.filter((c) => c.region === regionFilter);
  const lowestFirst = ind.key === 'unemp' || ind.key === 'infl' || ind.key === 'co2';
  list.sort((a, b) => (lowestFirst ? a[ind.key] - b[ind.key] : b[ind.key] - a[ind.key]));
  const regionOptions = ['<a class="chip' + (!regionFilter ? ' active' : '') + '" href="#/rankings?ind=' + ind.key + '">All regions</a>']
    .concat(REGIONS.filter((r) => countriesByRegion(r).length > 0).map((r) => `<a class="chip${r === regionFilter ? ' active' : ''}" href="#/rankings?ind=${ind.key}&region=${encodeURIComponent(r)}">${esc(r)}</a>`))
    .join('');
  const rows = list.map((c, i) => {
    const series = ind.series ? c[ind.series] : null;
    return `<tr><td class="num">${i + 1}</td>
      <td>${flagTile(c)} ${countryLink(c)}</td>
      <td class="num"><strong>${fmtFull(c[ind.key], ind.format)}</strong></td>
      <td class="num">${esc(c.region)}</td>
      <td class="trend">${series ? sparkline(series) : '—'}</td>
      <td class="num">${series ? `${seriesChange(series) >= 0 ? '+' : ''}${seriesChange(series).toFixed(1)}%` : '—'}</td></tr>`;
  }).join('');
  const max = Math.max(...list.map((c) => c[ind.key]));
  return `
<p class="crumbs"><a href="#/">&larr; All countries</a></p>
<h1>Rankings: ${esc(ind.label)}</h1>
<p class="lede">${esc(ind.about)}</p>
<p class="chips" role="group" aria-label="Choose an indicator">${chips}</p>
<p class="chips" role="group" aria-label="Filter by region">${regionOptions}</p>
<section class="panel">
  <div class="panel-head"><h2>${esc(ind.label)} — ${regionFilter ? esc(regionFilter) : 'all countries'} (${LATEST_YEAR})</h2><span class="hint">${lowestFirst ? 'Lowest first' : 'Highest first'}</span></div>
  ${barChart(list.slice(0, 8).map((c) => ({ label: c.name, value: c[ind.key], href: `#/country/${c.code}` })), (v) => fmt(v, ind.format), { maxValue: max })}
</section>
<div class="table-wrap"><table>
  <thead><tr><th class="num">#</th><th>Country</th><th class="num">${esc(ind.label)} (${ind.unit})</th><th class="num">Region</th><th>Trend 2015–24</th><th class="num">Change</th></tr></thead>
  <tbody>${rows}</tbody>
</table></div>
<p class="panel-note">Trend sparklines and change figures cover the four indicators with ten-year series: population, GDP per capita, life expectancy and unemployment. Other indicators show the latest value only.</p>
${sourceLine()}`;
}

// ---------------------------------------------------------------- indicators
export function indicatorsPage() {
  const cards = INDICATORS.map((ind) => {
    const top = leaders(ind.key, 1, ind.key === 'unemp' || ind.key === 'infl' || ind.key === 'co2')[0];
    const topLabel = ind.key === 'unemp' || ind.key === 'infl' || ind.key === 'co2' ? 'Lowest' : 'Highest';
    return `<article class="ind-card">
      <h2><a href="#/rankings?ind=${ind.key}">${esc(ind.label)}</a></h2>
      <p>${esc(ind.about)}</p>
      <p><strong>${topLabel} in the atlas:</strong> <a href="#/country/${top.code}">${esc(top.name)}</a> — ${fmtFull(top[ind.key], ind.format)} (${LATEST_YEAR})</p>
      <p><a href="#/rankings?ind=${ind.key}">See the full ranking &rarr;</a></p>
    </article>`;
  }).join('');
  return `
<p class="crumbs"><a href="#/">&larr; All countries</a></p>
<h1>Indicators</h1>
<p class="lede">Twelve measures, each with its definition, its source and the country that leads the atlas on it. Four of them — population, GDP per capita, life expectancy and unemployment — are charted year by year from 2015.</p>
<div class="ind-grid">${cards}</div>
${sourceLine()}`;
}

// ---------------------------------------------------------------- about
export function aboutPage() {
  return `
<p class="crumbs"><a href="#/">&larr; All countries</a></p>
<h1>About Meridian</h1>
<p class="lede">Meridian is an independent atlas of national statistics: twelve indicators for 24 countries, charted over ten years, with every figure sourced so you can check it.</p>
<section class="panel"><div class="panel-head"><h2>Where the numbers come from</h2></div>
<table><thead><tr><th>Source</th><th>What it provides</th><th>Latest year</th></tr></thead><tbody>
<tr><td>World Bank Open Data</td><td>Population, life expectancy, internet use, urban share</td><td class="num">2024</td></tr>
<tr><td>IMF World Economic Outlook</td><td>GDP, GDP per capita, inflation, government debt</td><td class="num">Oct 2025 vintage</td></tr>
<tr><td>UN World Population Prospects</td><td>Population, median age, fertility</td><td class="num">2024</td></tr>
<tr><td>International Labour Organization</td><td>Unemployment, modelled estimates</td><td class="num">2024</td></tr>
<tr><td>UNDP Human Development Report</td><td>Human Development Index</td><td class="num">2023/24</td></tr>
<tr><td>Global Carbon Budget</td><td>CO2 emissions per capita</td><td class="num">2023</td></tr>
</tbody></table></section>
<section class="duo">
<div class="panel"><div class="panel-head"><h2>How to read the atlas</h2></div>
<p><strong>Ranks are within the atlas.</strong> “#3 of 24” means third among the 24 countries here, not in the world. The atlas median is the middle value of those 24.</p>
<p><strong>Current dollars.</strong> GDP figures are in current US dollars, so exchange-rate moves show up in the series — Japan’s GDP per capita falls after 2021 mostly because the yen weakened, not because Japan got poorer.</p>
<p><strong>Breaks in series.</strong> Nigeria’s unemployment series breaks in 2023, when its statistics office changed method; the rate fell from 33.3% to 5.0% on paper, not in reality.</p></div>
<div class="panel"><div class="panel-head"><h2>What this site is</h2></div>
<p>Meridian is an original work: its design, text and charts were made for this atlas, and no figure is copied from another statistics site’s presentation. Figures themselves are public statistics, cited above.</p>
<p>The site is plain static files — no account, no tracking, no network requests. It works offline once loaded, on a desktop and on a phone.</p>
<p>Figures are updated when the sources publish new vintages; the next scheduled update is after the IMF’s April 2026 outlook.</p></div>
</section>
<section class="panel"><div class="panel-head"><h2>Browse the atlas</h2></div>
<p><a href="#/">Home &rarr;</a> · <a href="#/rankings">Rankings &rarr;</a> · <a href="#/compare">Compare countries &rarr;</a> · <a href="#/indicators">All indicators &rarr;</a> · <a href="#/country/jpn">Japan &rarr;</a></p></section>`;
}

export function missing() {
  return `<h1>Page not found</h1>
<p>There is no page at this address in the atlas.</p>
<p><a href="#/">Back to the home page &rarr;</a></p>`;
}
