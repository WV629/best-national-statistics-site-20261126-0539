// charts.js — small SVG chart builders. No library: every chart is drawn
// from the data in data.js, so the site has no dependency to load.
// All charts are plain inline SVG with text labels, so they read well
// in a screenshot and at a phone's width.

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function niceTicks(min, max, count = 4) {
  if (min === max) { min -= 1; max += 1; }
  const step = (max - min) / count;
  const ticks = [];
  for (let i = 0; i <= count; i++) ticks.push(min + step * i);
  return ticks;
}

function formatTick(v) {
  if (Math.abs(v) >= 1000) return Math.round(v).toLocaleString('en-US');
  if (Math.abs(v) >= 100) return v.toFixed(0);
  if (Math.abs(v) >= 10) return v.toFixed(1);
  return v.toFixed(2).replace(/\.?0+$/, '');
}

// A line chart with labelled axes and a dot on the last point.
// `series` is an array of numbers, `years` the matching year labels.
export function lineChart(series, years, { label = '', color = '#0f766e', height = 180 } = {}) {
  const w = 560;
  const h = height;
  const padL = 52;
  const padR = 14;
  const padT = 12;
  const padB = 28;
  const min = Math.min(...series);
  const max = Math.max(...series);
  const span = max - min || 1;
  const lo = min - span * 0.08;
  const hi = max + span * 0.08;
  const x = (i) => padL + ((w - padR - padL) * i) / (series.length - 1);
  const y = (v) => padT + ((h - padT - padB) * (hi - v)) / (hi - lo);
  const points = series.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  const area = `${padL},${y(lo)} ${points} ${x(series.length - 1).toFixed(1)},${y(lo)}`;
  const ticks = niceTicks(min, max, 3);
  const grid = ticks
    .map((t) => `<line x1="${padL}" y1="${y(t)}" x2="${w - padR}" y2="${y(t)}" class="grid"/>
      <text x="${padL - 6}" y="${y(t) + 4}" class="axis" text-anchor="end">${formatTick(t)}</text>`)
    .join('');
  const xlabels = years
    .filter((_, i) => i % 3 === 0 || i === years.length - 1)
    .map((yr) => {
      const i = years.indexOf(yr);
      return `<text x="${x(i)}" y="${h - 8}" class="axis" text-anchor="middle">${yr}</text>`;
    })
    .join('');
  const last = series[series.length - 1];
  return `<svg viewBox="0 0 ${w} ${h}" class="chart" role="img" aria-label="${escape(label)} line chart, latest value ${formatTick(last)}">
  ${grid}
  <polygon points="${area}" class="area" fill="${color}" fill-opacity="0.10"/>
  <polyline points="${points}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>
  <circle cx="${x(series.length - 1)}" cy="${y(last)}" r="4.5" fill="${color}" stroke="#fff" stroke-width="1.5"/>
  <text x="${x(series.length - 1) - 8}" y="${y(last) - 10}" class="chart-value" text-anchor="end">${formatTick(last)}</text>
  ${xlabels}
</svg>`;
}

// Horizontal bars, one per item: label on the left, value at the end.
// `items` is [{label, value, href?, color?}]. Values are formatted by `fmt`.
export function barChart(items, fmt, { maxValue = null, color = '#0f766e' } = {}) {
  const max = maxValue || Math.max(...items.map((i) => i.value));
  const rows = items
    .map((item) => {
      const pct = Math.max(2, (item.value / max) * 100);
      const inner = `<span class="bar-label">${escape(item.label)}</span>
      <span class="bar-track"><span class="bar-fill" style="width:${pct.toFixed(1)}%;background:${item.color || color}"></span></span>
      <span class="bar-value">${fmt(item.value)}</span>`;
      return item.href
        ? `<a class="bar-row" href="${item.href}">${inner}</a>`
        : `<div class="bar-row">${inner}</div>`;
    })
    .join('');
  return `<div class="bars">${rows}</div>`;
}

// A thin sparkline (no axes) for table cells and cards.
export function sparkline(series, { color = '#0f766e', width = 120, height = 30 } = {}) {
  const min = Math.min(...series);
  const max = Math.max(...series);
  const span = max - min || 1;
  const x = (i) => (width * i) / (series.length - 1);
  const y = (v) => 3 + ((height - 6) * (max - v)) / span;
  const points = series.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  return `<svg viewBox="0 0 ${width} ${height}" class="spark" aria-hidden="true"><polyline points="${points}" fill="none" stroke="${color}" stroke-width="1.8"/></svg>`;
}

// A simple donut: one value against a 0–100 scale (used for HDI, internet use).
export function donut(value, max, { color = '#0f766e', size = 92 } = {}) {
  const r = 38;
  const c = 2 * Math.PI * r;
  const frac = Math.max(0, Math.min(1, value / max));
  const off = c * (1 - frac);
  return `<svg viewBox="0 0 ${size} ${size}" class="donut" role="img" aria-label="${value} out of ${max}">
  <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="#e2e8f0" stroke-width="10"/>
  <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${color}" stroke-width="10"
    stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}" stroke-linecap="round"
    transform="rotate(-90 ${size / 2} ${size / 2})"/>
  <text x="50%" y="50%" class="donut-value" text-anchor="middle" dy=".35em">${value}</text>
</svg>`;
}
