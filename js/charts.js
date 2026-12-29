import { esc } from './ui.js';
// One line chart used everywhere. series: [{name, color, values, dash}], band: {name, low, high}
export function lineChart(box, { x, series, band, format, label, height: h = 270 }) {
  const draw = at => {
    const w = Math.max(280, box.clientWidth), L = 58, R = 14, T = 14, B = 30, all = [...series.flatMap(s => s.values), ...(band ? band.high : [])].filter(v => v != null), top = nice(Math.max(...all, 1)), n = x.length;
    const X = i => L + (n > 1 ? i / (n - 1) : 0) * (w - L - R), Y = v => T + (1 - v / top) * (h - T - B), path = v => v.map((y, i) => y == null ? '' : `${i && v[i - 1] != null ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(y).toFixed(1)}`).join('');
    const every = Math.ceil(n / Math.max(4, Math.floor(w / 80)));
    box.innerHTML = `<ul class="key">${series.map(s => `<li><i style="background:${s.color}${s.dash ? ';height:2px;opacity:.9' : ''}"></i>${s.name}</li>`).join('')}${band ? `<li><i class="wash"></i>${band.name}</li>` : ''}</ul>
      <svg width="${w}" height="${h}" role="img" aria-label="${esc(label)}">${[0, .25, .5, .75, 1].map(k => `<line class="grid" x1="${L}" x2="${w - R}" y1="${Y(top * k)}" y2="${Y(top * k)}"/><text x="${L - 8}" y="${Y(top * k) + 4}" text-anchor="end">${format(top * k, true)}</text>`).join('')}
      ${x.map((v, i) => i % every === 0 ? `<text x="${X(i)}" y="${h - 8}" text-anchor="middle">${v}</text>` : '').join('')}
      ${band ? `<path class="band" d="${path(band.high)}L${band.low.map((y, i) => `${X(i)} ${Y(y)}`).reverse().join('L')}Z"/>` : ''}
      ${series.map(s => `<path d="${path(s.values)}" fill="none" stroke="${s.color}" stroke-width="${s.dash ? 1.8 : 2.5}" ${s.dash ? 'stroke-dasharray="6 5"' : ''} stroke-linejoin="round"/>`).join('')}
      ${at != null ? `<line class="cross" x1="${X(at)}" x2="${X(at)}" y1="${T}" y2="${h - B}"/>${series.filter(s => s.values[at] != null).map(s => `<circle cx="${X(at)}" cy="${Y(s.values[at])}" r="5" fill="${s.color}" stroke="#fff" stroke-width="2"/>`).join('')}` : ''}</svg>
      ${at != null ? `<div class="tipbox" style="${X(at) > w / 2 ? `right:${w - X(at) + 12}px` : `left:${X(at) + 12}px`}"><b>${x[at]}</b>${series.filter(s => s.values[at] != null).map(s => `<span>${s.name}: ${format(s.values[at])}</span>`).join('')}${band ? `<span>${band.name}: ${format(band.low[at])} to ${format(band.high[at])}</span>` : ''}</div>` : ''}`;
    box._at = e => Math.max(0, Math.min(n - 1, Math.round((e.clientX - box.getBoundingClientRect().left - L) / (w - L - R) * (n - 1))));
  };
  box.classList.add('chart'); box.onpointermove = e => draw(box._at(e)); box.onpointerdown = box.onpointermove; box.onpointerleave = () => draw(null); draw(null);
  box._ro?.disconnect(); let first = true; box._ro = new ResizeObserver(() => { if (first) { first = false; return; } if (Math.abs((box._w || 0) - box.clientWidth) > 1) { box._w = box.clientWidth; draw(null); } }); box._ro.observe(box);
}
const nice = v => { const p = 10 ** Math.floor(Math.log10(v)); return [1, 1.2, 1.6, 2, 2.4, 3.2, 4, 6, 8, 10].map(k => k * p).find(k => k >= v); };
