import { store } from '../store.js';
import { $, $$, toast } from '../ui.js';
import { ASSETS, QUESTIONS, profileOf, mixStats, simulate } from '../risk.js';
import { rupee, short } from '../money.js';
import { lineChart } from '../charts.js';
const PRESETS = { Careful: [60, 25, 10, 5, 0, 0], Balanced: [20, 25, 15, 35, 5, 0], Adventurous: [5, 5, 10, 55, 20, 5] };
export default function risk(el) {
  let mix = {}; const fill = a => ASSETS.forEach((x, i) => mix[x.id] = a[i]); fill(PRESETS[store.get('profile')?.name || 'Balanced']);
  el.innerHTML = `<h1>How bad could it get?</h1><p class="lead">Build a mix, then see 1,500 possible futures for it. Look at the bad ones first.</p><section><h2>How much risk suits you?</h2><div id="prof"></div></section>
    <div class="two"><section><h2>Your mix</h2><div class="seg2" role="group" aria-label="Example mixes">${Object.keys(PRESETS).map(k => `<button data-p="${k}">${k}</button>`).join('')}</div><div class="mix">${ASSETS.map(a => `<label><span>${a.name}</span><input type="range" min="0" max="100" step="5" data-a="${a.id}"><output></output></label>`).join('')}</div><div class="row"><label>Start with ₹<input id="once" inputmode="numeric" value="50000"></label><label>Add monthly ₹<input id="monthly" inputmode="numeric" value="2000"></label><label>Years<input id="years" type="number" min="1" max="30" value="7"></label></div></section>
    <section><h2>What could happen</h2><div id="say" role="status"></div><div id="chart"></div></section></div>
    <details><summary>The numbers we assume</summary><div class="scroll"><table><thead><tr><th scope="col">Type</th><th scope="col">Average growth a year</th><th scope="col">Usual swing</th></tr></thead><tbody>${ASSETS.map(a => `<tr><th scope="row">${a.name}</th><td>${a.mean}%</td><td>${a.vol}%</td></tr>`).join('')}</tbody></table></div><p class="note">These are round numbers we chose for teaching. They are not predictions, and tax and fees are left out.</p></details>`;
  const num = id => { const n = Number($('#' + id, el).value.replace(/[₹,\s]/g, '')); return n >= 0 && Number.isFinite(n) ? Math.min(n, 1e9) : 0; };
  const go = () => {
    const total = Object.values(mix).reduce((a, b) => a + b, 0); $$('[data-a]', el).forEach(i => { i.value = mix[i.dataset.a]; i.nextElementSibling.textContent = total ? Math.round(mix[i.dataset.a] / total * 100) + '%' : '0%'; });
    if (!total) { $('#say', el).innerHTML = '<p>Move at least one slider to build a mix.</p>'; $('#chart', el).innerHTML = ''; return; }
    const years = Math.max(1, Math.min(30, Math.round(num('years')) || 1)), s = mixStats(mix), r = simulate(s, num('once'), num('monthly'), years), p = store.get('profile'), warn = [], safe = ['cash', 'debt'];
    if (p && s.vol > p.maxVol) warn.push(`This mix swings more than suits a ${p.name.toLowerCase()} investor.`); if (s.top.w > .6 && !safe.includes(s.top.id)) warn.push(`${Math.round(s.top.w * 100)}% is in ${s.top.name.toLowerCase()}. One bad year there would hurt a lot.`); if (years < 3 && s.vol > 6) warn.push('You need the money soon, and there may be no time to recover from a fall.'); if (mix.crypto / total > .1) warn.push('More than 10% is in crypto, which has lost over half its value several times.');
    $('#say', el).innerHTML = `<p class="big">In a bad year this mix could ${s.badYear < 0 ? `fall about <b class="zero">${Math.round(-s.badYear)}%</b>` : `still grow about <b>${Math.round(s.badYear)}%</b>`}</p><p>After ${years} year${years > 1 ? 's' : ''} you would have put in ${rupee(r.paid.at(-1))}. The middle result is ${rupee(r.mid.at(-1))}. The chance of ending with less than you put in is ${r.lossChance < .01 ? 'under 1' : 'about ' + Math.round(r.lossChance * 100)}%.</p>${warn.map(w => `<p class="warn">${w}</p>`).join('')}`;
    lineChart($('#chart', el), { x: r.mid.map((_, i) => i ? 'Yr ' + i : 'Now'), band: { name: '8 in 10 results', low: r.low, high: r.high }, series: [{ name: 'Middle result', color: '#1f5fa8', values: r.mid }, { name: 'You put in', color: '#a86a00', dash: 1, values: r.paid }], format: (v, a) => a ? short(v) : rupee(v), label: 'Range of possible results by year' });
  };
  const prof = redo => {
    const p = store.get('profile'); if (p && !redo) { $('#prof', el).innerHTML = `<p class="big">You look like a <b>${p.name.toLowerCase()}</b> investor.</p><p>${p.why || 'Your answers fit together well.'}</p><button class="btn ghost">Answer again</button>`; $('#prof button', el).onclick = () => prof(true); return; }
    $('#prof', el).innerHTML = `<form class="qs">${QUESTIONS.map(([q, a], i) => `<fieldset><legend>${q}</legend>${a.map((x, j) => `<label><input type="radio" name="q${i}" value="${j}"> ${x}</label>`).join('')}</fieldset>`).join('')}<button class="btn navy">See my type</button></form>`;
    $('.qs', el).onsubmit = e => { e.preventDefault(); const a = QUESTIONS.map((_, i) => e.target.elements['q' + i].value); if (a.includes('')) return toast('Answer all five questions first.', true); const r = profileOf(a.map(Number)); store.set('profile', r); fill(PRESETS[r.name]); prof(); go(); };
  };
  $$('[data-a]', el).forEach(i => i.oninput = () => { mix[i.dataset.a] = +i.value; go(); }); $$('[data-p]', el).forEach(b => b.onclick = () => { fill(PRESETS[b.dataset.p]); go(); }); ['once', 'monthly', 'years'].forEach(i => $('#' + i, el).oninput = go); prof(); go();
}
