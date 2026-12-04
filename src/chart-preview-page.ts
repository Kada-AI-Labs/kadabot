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
  body { display: grid; place-items: center; }
  main { display: flex; flex-direction: column; min-height: min(860px, calc(100dvh - 2 * var(--window-block-gutter)));
    max-height: calc(100dvh - 2 * var(--window-gutter)); overflow: hidden; margin-block-end: 12px; }
  .kada-titlebar { display: grid; grid-template-columns: minmax(max-content, 1fr) minmax(0, 2fr) minmax(max-content, 1fr);
    align-items: center; gap: 12px; min-height: clamp(54px, 5.2vw, 79px);
    padding-inline: clamp(15px, 2vw, 30px); font-size: clamp(15px, 1.3vw, 20px); }
  .kada-titlebar h1 { text-align: center; font-size: 1.14em; }
  .kada-title-identity { font-weight: 650; width: max-content; border-right: 1px solid var(--line); padding-right: 20px; }
  .kada-brand-mark { width: clamp(28px, 3vw, 46px); height: clamp(28px, 3vw, 46px); }
  .kada-action-row button { padding-inline: .85em; min-height: clamp(36px, 3.1vw, 48px); }
  #download { display: inline-flex; align-items: center; gap: .55em; }
  #download .workspace-icon { width: 1.15em; height: 1.15em; fill: none; stroke: currentColor;
    stroke-width: 1.55; stroke-linecap: round; stroke-linejoin: round; }
  #show-data { border-color: transparent; background: transparent; }
  #show-data:hover { background: var(--hover); }
  #show-data::after { content: ''; display: inline-block; width: .45em; height: .45em; margin-left: .65em;
    border: solid currentColor; border-width: 0 1.5px 1.5px 0; transform: translateY(-.13em) rotate(45deg); }
  #show-data[aria-expanded=true]::after { transform: rotate(225deg); }
  .kada-content { min-height: 0; overflow: auto; padding: clamp(24px, 4.8vw, 74px) clamp(18px, 8.4vw, 129px) 38px; }
  #chart-title { margin: 0; font-size: clamp(24px, 3vw, 46px); font-weight: 550;
    line-height: 1.2; letter-spacing: -.025em; overflow-wrap: anywhere; }
  .chart-summary { display: flex; justify-content: flex-end; flex-wrap: wrap; gap: 3px 20px;
    margin-top: clamp(12px, 1.85vw, 28px); color: var(--muted); }
  #chart-subtitle { min-width: 0; margin: 0 auto 0 0; font-size: clamp(15px, 1.65vw, 25px); overflow-wrap: anywhere; }
  #legend { display: flex; justify-content: flex-end; flex-wrap: wrap; min-width: 0; gap: 3px 20px;
    font-size: clamp(14px, 1.4vw, 21px); }
  #legend label { display: flex; min-height: 42px; align-items: center; gap: .65em; padding: 3px 5px;
    max-width: 100%; border-radius: var(--control-radius); cursor: pointer; overflow-wrap: anywhere; }
  #legend label:has(input:focus-visible) { outline: 2px solid var(--focus); }
  #legend label:has(input:not(:checked)) { text-decoration: line-through; }
  #legend input { position: absolute; width: 1px; height: 1px; margin: 0; clip-path: inset(50%); }
  .swatch { display: grid; place-items: center; width: 1.6em; height: 1em;
    background: linear-gradient(var(--series), var(--series)) center / 100% 2px no-repeat; flex: none; }
  .swatch::after { content: ''; width: .55em; aspect-ratio: 1; border: 2px solid var(--series); border-radius: 50%; background: white; }
  .plot { overflow: auto; }
  canvas { display: block; width: 100%; min-width: 500px; height: auto; background: white; }
  .data { overflow-x: auto; border-top: 1px solid var(--line); margin-top: 14px; }
  table { border-collapse: collapse; margin-top: 10px; width: 100%; font-variant-numeric: tabular-nums; }
  th, td { padding: 7px 10px; border-bottom: 1px solid var(--line); text-align: start; }
  th { overflow-wrap: anywhere; }
  @media (max-width: 680px) {
    body { align-items: start; }
    main { min-height: 100dvh; max-height: none; margin-block-end: 0; }
    .kada-titlebar { grid-template-columns: auto minmax(0, 1fr); padding-block: 9px; }
    .kada-titlebar h1 { text-align: left; }
    .kada-title-identity { padding-right: 12px; }
    .kada-action-row { grid-column: 1 / -1; }
    .kada-action-row button { min-height: 44px; }
  }
</style>
</head>
<body class="kada-desktop kada-controls">
${kadaBrandSymbol}
${workspaceIcons}
<main class="kada-window">
  <header class="kada-titlebar">
    <div class="kada-title-identity">${kadaBrandMark}<span>Kada</span></div>
    <h1 id="heading"></h1>
    <div class="kada-action-row">
      <button type="button" id="download">${workspaceIcon('download')}下载 PNG</button>
      <button type="button" id="show-data" aria-expanded="false" aria-controls="chart-data">图表数据</button>
    </div>
  </header>
  <div class="kada-content">
    <h2 id="chart-title"></h2>
    <div class="chart-summary">
      <p id="chart-subtitle" hidden></p>
      <div id="legend" aria-label="图表序列"></div>
    </div>
    <div class="plot" tabindex="0" aria-label="图表绘图区">
      <canvas id="plot" width="1200" height="520" role="img" aria-labelledby="chart-title"></canvas>
    </div>
    <div id="chart-data" class="data" hidden><table aria-label="图表数据"></table></div>
  </div>
</main>
<script id="chart" type="application/json" nonce="${nonce}">${data}</script>
<script nonce="${nonce}">
const chart = JSON.parse(document.querySelector('#chart').textContent);
const canvas = document.querySelector('#plot');
const context = canvas.getContext('2d');
const colors = ['#4b87bf', '#8b67bb', '#176b56', '#a04c24', '#656316', '#a23c5a'];
const theme = getComputedStyle(document.documentElement);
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
  swatch.className = 'swatch'; swatch.style.setProperty('--series', colors[index]); swatch.setAttribute('aria-hidden', 'true');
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
  const series = chart.series.map((value, index) => ({ ...value, color: colors[index] })).filter((_, index) => visible[index]);
  const left = 92, right = 1194, top = 63, bottom = 433;
  const gap = (right - left) / chart.labels.length;
  const lineInset = (right - left) * .085;
  const point = index => {
    if (chart.type === 'bar' || chart.labels.length === 1) return left + (index + .5) * gap;
    return left + lineInset + index * (right - left - 2 * lineInset) / (chart.labels.length - 1);
  };
  const height = value => bottom - (value - lower) * (bottom - top) / (upper - lower);
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.font = '25px ' + theme.getPropertyValue('--ui-font').trim();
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
      context.fillStyle = '#fff'; context.fill(); context.stroke();
    });
  });
}
draw();
</script>
</body>
</html>`;
}
