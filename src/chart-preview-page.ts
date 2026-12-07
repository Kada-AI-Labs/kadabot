import { kadaWebTheme } from './web-theme.js';
import { kadaBrandMark, kadaBrandSymbol } from './kada-brand.js';
import { workspaceIcon, workspaceIcons } from './workspace-shell.js';

export function chartPage(nonce: string, chart: unknown) {
  const data = JSON.stringify(chart).replace(/</g, '\\u003c');
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Kada 图表</title>
<style>
  ${kadaWebTheme}
  body.kada-desktop { height: 100dvh; min-height: 0; padding: 0; overflow: hidden; background: var(--surface); }
  main.kada-window { display: grid; grid-template-rows: auto minmax(0, 1fr); width: 100%; height: 100dvh; min-height: 0;
    overflow: hidden; margin: 0; border: 0; border-radius: 0; box-shadow: none; }
  .kada-titlebar { display: flex; align-items: center; gap: 12px; min-width: 0; min-height: 52px; padding: 8px 20px;
    padding-inline-end: calc(20px + var(--desktop-controls-inset)); border-radius: 0; font-size: 13px;
    background: var(--toolbar); border-bottom: 1px solid var(--line);
    -webkit-backdrop-filter: blur(18px) saturate(1.3); backdrop-filter: blur(18px) saturate(1.3); }
  .viewer-heading { display: flex; align-items: center; gap: 10px; flex: 1; min-width: 0; }
  .kada-titlebar h1 { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 15px; font-weight: 600; }
  .viewer-source { flex: none; padding: 2px 8px; border: 1px solid var(--line); border-radius: 999px; background: var(--panel); color: var(--muted); font-size: 11px; }
  .kada-title-identity { flex: none; font-weight: 600; border-right: 1px solid var(--line); padding-right: 12px; }
  .kada-brand-mark { width: 28px; height: 28px; }
  .kada-action-row { flex: none; gap: 6px; }
  .kada-action-row button { padding-inline: 10px; min-height: 34px; font-size: 13px; }
  #download { display: inline-flex; align-items: center; gap: .55em; }
  #download .workspace-icon { width: 1.15em; height: 1.15em; fill: none; stroke: currentColor;
    stroke-width: 1.55; stroke-linecap: round; stroke-linejoin: round; }
  #show-data { border-color: transparent; background: transparent; }
  #show-data:hover { background: var(--hover); }
  #show-data::after { content: ''; display: inline-block; width: .45em; height: .45em; margin-left: .65em;
    border: solid currentColor; border-width: 0 1.5px 1.5px 0; transform: translateY(-.13em) rotate(45deg); }
  #show-data[aria-expanded=true]::after { transform: rotate(225deg); }
  .kada-content { min-height: 0; overflow: auto; padding: 24px; background: var(--inspector-bg); }
  .chart-canvas { min-width: 0; width: min(100%, 1280px); margin-inline: auto; padding: 24px; border: 1px solid var(--line);
    border-radius: 12px; background: var(--surface); box-shadow: var(--card-shadow); }
  #chart-title { margin: 0; font-size: 22px; font-weight: 650;
    line-height: 1.3; letter-spacing: -.02em; overflow-wrap: anywhere; }
  .chart-summary { display: flex; align-items: center; justify-content: flex-end; flex-wrap: wrap; gap: 12px 20px;
    margin-top: 16px; color: var(--muted); }
  #chart-subtitle { min-width: 0; margin: 0 auto 0 0; font-size: 14px; overflow-wrap: anywhere; }
  #legend { display: flex; justify-content: flex-end; flex-wrap: wrap; min-width: 0; gap: 6px;
    font-size: 13px; }
  #legend label { display: flex; min-height: 36px; align-items: center; gap: 8px; padding: 5px 9px;
    max-width: 100%; border: 1px solid var(--line); border-radius: var(--control-radius);
    background: var(--panel); color: var(--ink); cursor: pointer; overflow-wrap: anywhere; }
  #legend label:hover { background: var(--hover); }
  #legend label:has(input:focus-visible) { outline: 2px solid var(--focus); outline-offset: 2px; }
  #legend label:has(input:not(:checked)) { color: var(--muted); text-decoration: line-through; background: transparent; }
  #legend input { position: absolute; width: 1px; height: 1px; margin: 0; clip-path: inset(50%); }
  .swatch { display: grid; place-items: center; width: 1.6em; height: 1em;
    background: linear-gradient(var(--series), var(--series)) center / 100% 2px no-repeat; flex: none; }
  .swatch::after { content: ''; width: .55em; aspect-ratio: 1; border: 2px solid var(--series); border-radius: 50%; background: var(--surface); }
  .plot { min-width: 0; overflow: auto; margin-top: 12px; }
  canvas { display: block; width: 100%; min-width: 500px; height: auto; background: var(--surface); }
  .data { overflow-x: auto; border-top: 1px solid var(--line); margin-top: 14px; }
  table { border-collapse: collapse; margin-top: 10px; width: 100%; font-size: 13px; font-variant-numeric: tabular-nums; }
  th, td { padding: 10px 12px; border-bottom: 1px solid var(--line); text-align: start; }
  th { font-weight: 600; overflow-wrap: anywhere; }
  thead th { background: var(--panel); color: var(--muted); }
  td, th:not(:first-child) { text-align: end; }
  @media (max-width: 680px) {
    .kada-titlebar { flex-wrap: wrap; gap: 8px; padding: max(8px, env(safe-area-inset-top)) 12px 8px; padding-inline-end: calc(12px + var(--desktop-controls-inset)); }
    .viewer-source { font-size: 11px; }
    .kada-action-row { flex-basis: 100%; }
    .kada-action-row button { min-height: 44px; }
    .kada-content { padding: 12px 12px max(12px, env(safe-area-inset-bottom)); }
    .chart-canvas { padding: 16px; }
    #legend label { min-height: 44px; }
  }
</style>
</head>
<body class="kada-desktop kada-controls">
${kadaBrandSymbol}
${workspaceIcons}
<main class="kada-window">
  <header class="kada-titlebar">
    <div class="kada-title-identity">${kadaBrandMark}<span>Kada</span></div>
    <div class="viewer-heading"><h1 id="heading"></h1><span class="viewer-source">图表交付</span></div>
    <div class="kada-action-row">
      <button type="button" id="download">${workspaceIcon('download')}下载 PNG</button>
      <button type="button" id="show-data" aria-expanded="false" aria-controls="chart-data">图表数据</button>
    </div>
  </header>
  <div class="kada-content">
    <section class="chart-canvas" aria-labelledby="chart-title">
    <h2 id="chart-title"></h2>
    <div class="chart-summary">
      <p id="chart-subtitle" hidden></p>
      <div id="legend" aria-label="图表序列"></div>
    </div>
    <div class="plot" tabindex="0" aria-label="图表绘图区">
      <canvas id="plot" width="1200" height="520" role="img" aria-labelledby="chart-title"></canvas>
    </div>
    <div id="chart-data" class="data" hidden><table aria-label="图表数据"></table></div>
    </section>
  </div>
</main>
<script id="chart" type="application/json" nonce="${nonce}">${data}</script>
<script nonce="${nonce}">
const chart = JSON.parse(document.querySelector('#chart').textContent);
const canvas = document.querySelector('#plot');
const context = canvas.getContext('2d');
const colors = ['#7040bf', '#0f764b', '#2563eb', '#d97706', '#db2777', '#475569'];
const visible = chart.series.map(() => true);
const active = document.querySelector('#legend');
document.querySelector('#heading').textContent = chart.title;
document.querySelector('#chart-title').textContent = chart.title;
if (chart.subtitle) {
  const subtitle = document.querySelector('#chart-subtitle');
  subtitle.textContent = chart.subtitle;
  subtitle.hidden = false;
  canvas.setAttribute('aria-describedby', subtitle.id);
}
document.title = chart.title + ' · Kada';
const dataButton = document.querySelector('#show-data'), dataPanel = document.querySelector('#chart-data');
dataButton.addEventListener('click', () => {
  dataPanel.hidden = !dataPanel.hidden;
  dataButton.setAttribute('aria-expanded', String(!dataPanel.hidden));
});
document.querySelector('#download').addEventListener('click', () => {
  const link = document.createElement('a');
  link.href = canvas.toDataURL('image/png');
  link.download = 'kada-chart.png';
  link.click();
});
const table = document.querySelector('table'), head = table.createTHead().insertRow();
for (const value of ['类别', ...chart.series.map(series => series.name)]) {
  const cell = document.createElement('th'); cell.scope = 'col'; cell.textContent = value; head.append(cell);
}
const body = table.createTBody();
chart.labels.forEach((name, index) => {
  const row = body.insertRow(), label = document.createElement('th');
  label.scope = 'row'; label.textContent = name; row.append(label);
  for (const series of chart.series) row.insertCell().textContent = String(series.values[index]);
});
chart.series.forEach((series, index) => {
  const label = document.createElement('label'), control = document.createElement('input');
  const swatch = document.createElement('span');
  swatch.className = 'swatch'; swatch.style.setProperty('--series', index === 0 ? 'var(--brand)' : colors[index]); swatch.setAttribute('aria-hidden', 'true');
  control.type = 'checkbox'; control.checked = true;
  control.addEventListener('change', () => { visible[index] = control.checked; draw(); });
  label.append(control, swatch, series.name); active.append(label);
});
const values = chart.series.flatMap(series => series.values);
const minimum = Math.min(...values), maximum = Math.max(...values);
const padding = (maximum - minimum) * .08;
const low = chart.type === 'bar' ? Math.min(0, minimum) : minimum - padding;
const high = chart.type === 'bar' ? Math.max(0, maximum) : maximum + padding;
const magnitude = Math.max(Math.abs(low), Math.abs(high));
const interval = magnitude ? Math.max((high - low) / 4, low === high ? magnitude / 8 : 0,
  magnitude * Number.EPSILON, Number.MIN_VALUE) : 1;
const power = 10 ** Math.floor(Math.log10(interval)) || Number.MIN_VALUE;
const tick = ([1, 2, 5].find(factor => factor * power >= interval) ?? 10) * power;
const lower = Math.floor((low === high ? low - tick : low) / tick) * tick;
const upper = Math.ceil((low === high ? high + tick : high) / tick) * tick;
const tickCount = Math.round((upper - lower) / tick);
const tickLabel = new Intl.NumberFormat('zh-CN', { maximumSignificantDigits: 6 });

function draw() {
  const theme = getComputedStyle(document.documentElement);
  const surface = theme.getPropertyValue('--surface').trim();
  const series = chart.series.map((value, index) => ({ ...value,
    color: index === 0 ? theme.getPropertyValue('--brand').trim() : colors[index] })).filter((_, index) => visible[index]);
  const left = 92, right = 1194, top = 63, bottom = 433;
  const gap = (right - left) / chart.labels.length;
  const lineInset = (right - left) * .085;
  const point = index => {
    if (chart.type === 'bar' || chart.labels.length === 1) return left + (index + .5) * gap;
    return left + lineInset + index * (right - left - 2 * lineInset) / (chart.labels.length - 1);
  };
  const height = value => bottom - (value - lower) * (bottom - top) / (upper - lower);
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = surface; context.fillRect(0, 0, canvas.width, canvas.height);
  context.font = '22px ' + theme.getPropertyValue('--ui-font').trim();
  context.lineWidth = 1; context.strokeStyle = theme.getPropertyValue('--line').trim(); context.beginPath();
  context.fillStyle = theme.getPropertyValue('--muted').trim(); context.textAlign = 'right';
  for (let i = 0; i <= tickCount; i++) {
    const value = lower + i * tick, y = height(value);
    context.moveTo(left, y); context.lineTo(right, y);
    const label = Math.abs(value) < tick * .01 ? '0' : Math.abs(value) < .001 || Math.abs(value) >= 1e7
      ? value.toExponential(2) : tickLabel.format(value);
    context.fillText(label, left - 14, y + 8, left - 16);
  }
  context.stroke();
  context.strokeStyle = theme.getPropertyValue('--control-line').trim();
  context.beginPath(); context.moveTo(left, top); context.lineTo(left, bottom); context.lineTo(right, bottom);
  if (chart.type === 'bar') { context.moveTo(left, height(0)); context.lineTo(right, height(0)); }
  context.stroke();
  context.textAlign = 'center';
  context.fillStyle = theme.getPropertyValue('--ink').trim();
  const step = Math.ceil(chart.labels.length / 8);
  chart.labels.forEach((label, index) => {
    if (index % step === 0) context.fillText(label, point(index), bottom + 37, Math.min(160, gap * step - 6));
  });
  const barWidth = Math.max(1, gap * .72 / Math.max(1, series.length));
  series.forEach((row, position) => {
    context.strokeStyle = context.fillStyle = row.color;
    if (chart.type === 'bar') {
      row.values.forEach((value, index) => {
        const x = point(index) + (position - series.length / 2) * barWidth;
        const y = height(value), baseline = height(0);
        context.fillRect(x, Math.min(y, baseline), Math.max(1, barWidth - 2), Math.abs(y - baseline));
      });
      return;
    }
    context.lineWidth = 2.5; context.beginPath();
    row.values.forEach((value, index) => {
      if (index === 0) context.moveTo(point(index), height(value));
      else context.lineTo(point(index), height(value));
    });
    context.stroke();
    row.values.forEach((value, index) => {
      context.beginPath(); context.arc(point(index), height(value), 6, 0, 2 * Math.PI);
      context.fillStyle = surface; context.fill(); context.stroke();
    });
  });
}
draw();
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', draw);
</script>
</body>
</html>`;
}
