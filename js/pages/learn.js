import { LESSONS } from '../data.js';
import { store } from '../store.js';
import { $, $$, toast } from '../ui.js';
import { grow, rupee, short } from '../money.js';
import { lineChart } from '../charts.js';

export default function learn(el, query) {
  const l = LESSONS.find(x => x.id === query.get('id')); if (l) return lesson(el, l);
  const done = store.get('lessons'), n = Object.keys(done).length;
  el.innerHTML = `<h1>From confusion to clarity</h1><p class="lead">Short lessons in plain words. Get all three quiz answers right to earn 20 points.</p><p class="prog"><span class="track"><i style="width:${n / LESSONS.length * 100}%"></i></span>${n} of ${LESSONS.length} finished</p>
    <ul class="lessons">${LESSONS.map((x, i) => `<li class="${done[x.id] ? 'done' : ''}"><a href="#/learn?id=${x.id}"><i>${done[x.id] ? '✓' : i + 1}</i><b>${x.title}</b><span>${x.mins} min</span><em>${done[x.id] ? 'Finished' : 'Start'}</em></a></li>`).join('')}</ul>`;
}
function lesson(el, l) {
  const next = LESSONS[LESSONS.indexOf(l) + 1];
  el.innerHTML = `<article class="lesson"><p><a href="#/learn">All lessons</a></p><h1>${l.title}</h1>${l.body.map(p => `<p>${p}</p>`).join('')}${l.calc ? `<section class="calc"><h2>Try it</h2><div class="row"><label>Each month <output id="om"></output><input id="m" type="range" min="500" max="20000" step="500" value="3000"></label><label>Years <output id="oy"></output><input id="y" type="range" min="5" max="30" value="20"></label><label>Yearly growth <output id="or"></output><input id="r" type="range" min="4" max="14" value="10"></label></div><p id="res"></p><div id="chart"></div></section>` : ''}
    <form id="quiz"><h2>Quick check</h2>${l.quiz.map(([q, a], i) => `<fieldset><legend>${q}</legend>${a.map((x, j) => `<label><input type="radio" name="q${i}" value="${j}"> ${x}</label>`).join('')}<em data-r="${i}"></em></fieldset>`).join('')}<button class="btn navy">Check my answers</button><p id="score" role="status"></p></form></article>`;
  $('#quiz', el).onsubmit = e => {
    e.preventDefault(); const got = l.quiz.map((_, i) => e.target.elements['q' + i].value); if (got.includes('')) { $('#score', el).textContent = 'Answer all three questions first.'; return; }
    const right = l.quiz.filter(([, , ok], i) => { const good = +got[i] === ok, r = $(`[data-r="${i}"]`, el); r.textContent = good ? 'Right' : 'Not quite. Read the lesson again and try once more.'; r.className = good ? 'good' : 'bad'; return good; }).length;
    $('#score', el).innerHTML = right === l.quiz.length ? `All correct. ${next ? `<a href="#/learn?id=${next.id}">Next: ${next.title}</a>` : '<a href="#/learn">Back to all lessons</a>'}` : `${right} of ${l.quiz.length} right.`;
    if (right === l.quiz.length) { store.set('lessons', { ...store.get('lessons'), [l.id]: true }); if (store.earn('lesson-' + l.id, 20)) toast('Lesson finished. You earned 20 points.'); }
  };
  if (l.calc) { const go = () => { const m = +$('#m', el).value, y = +$('#y', el).value, r = +$('#r', el).value, v = Array.from({ length: y + 1 }, (_, i) => i ? grow(m, i, r) : 0), paid = v.map((_, i) => m * 12 * i); $('#om', el).textContent = rupee(m); $('#oy', el).textContent = y; $('#or', el).textContent = r + '%'; $('#res', el).innerHTML = `You put in <b>${rupee(paid.at(-1))}</b>. It becomes <b>${rupee(v.at(-1))}</b>.`; lineChart($('#chart', el), { x: v.map((_, i) => i), series: [{ name: 'Value', color: '#1f5fa8', values: v }, { name: 'You put in', color: '#a86a00', dash: 1, values: paid }], format: (n, a) => a ? short(n) : rupee(n), label: 'Growth of monthly savings by year' }); }; $$('.calc input', el).forEach(i => i.oninput = go); go(); }
}
