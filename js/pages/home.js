import { DEV, LESSONS } from '../data.js';
import { rupee, short } from '../money.js';
import { icon } from '../icons.js';
import { lineChart } from '../charts.js';
import { mixStats, simulate } from '../risk.js';
import { store } from '../store.js';
import { $, $$, jar, onLeave, toast, fail, clearErrors } from '../ui.js';
import { validCode } from '../refer.js';

export default function home(el, query) {
  el.innerHTML = `<section class="hero"><div class="say"><h1 id="head"></h1><p>Meet Dev. He earns ₹45,000 and wonders where it goes. One coin is ₹1,000. Drag the month and watch.</p>
      <div class="switch" role="group" aria-label="Dev's month"><button data-plan="0">Without a plan</button><button data-plan="1">With VeraSpend</button></div><p class="go"><a class="btn navy" href="#/money">Open the app</a></p></div>
    <div class="jarbox"><canvas id="jar"></canvas></div>
    <div class="ledger"><p class="left"><span>Left on day <b id="day"></b></span><strong id="left"></strong></p><ol id="events"></ol></div>
    <div class="month"><label for="slide">Day of the month</label><input id="slide" type="range" min="1" max="30" value="1"><div class="ticks" aria-hidden="true"><span>1</span><span>10</span><span>20</span><span>30</span></div></div></section>
  <section class="know"><div class="in"><h2>Dev is not alone</h2><div class="three"><p><strong>58%</strong> of households in India say they struggle to manage expenses.</p><p><strong>76%</strong> of Indians feel they need more education in financial planning.</p><p class="survey">In our own survey, people named <b>managing money</b> as the biggest worry, then <b>financial literacy</b>, then <b>investing</b>.</p></div><p class="note">Figures from our project presentation.</p></div></section>
  <section class="in shows" id="features">
    <div class="show"><div><h2>See where every rupee goes</h2><p>Add what you spend in seconds. Set a limit for each category and VeraSpend shows the moment you cross it.</p><a class="btn navy" href="#/money">Track my money</a></div><div class="shot"><h3>Dev’s limits this month</h3><ul class="limits mini-limits">${[['Home', 12000, 12500], ['Shopping', 9700, 4000], ['Food', 7800, 6000], ['Bills', 6800, 7000]].map(([c, n, l]) => `<li class="${n > l ? 'over' : ''}">${icon(c)}<b>${c}</b><em>${n > l ? `Over by ${rupee(n - l)}` : `${rupee(l - n)} left`}</em><span class="track"><i style="width:${Math.min(100, n / l * 100)}%"></i></span></li>`).join('')}</ul></div></div>
    <div class="show flip"><div><h2>Know how bad it could get</h2><p>Before you invest, look at 1,500 possible futures for your mix. The shaded area shows where 8 in 10 of them end up.</p><a class="btn navy" href="#/risk">Check a mix</a></div><div class="shot"><h3>₹2,000 a month in a balanced mix</h3><div id="fan"></div></div></div>
    <div class="show"><div><h2>Build a net before you need it</h2><p>Tell us about your job and family. You get a target, a monthly amount and the month you will finish.</p><a class="btn navy" href="#/fund">Plan my fund</a></div><div class="shot net"><canvas id="jar2"></canvas><div><p class="big"><b>₹34,000</b> of ₹85,200</p><p>At ₹3,000 a month, the rest takes 18 months.</p></div></div></div></section>
  <section class="school"><div class="in"><h2>Learn it in three minutes</h2><p class="lead">Short lessons in plain words, each with a quick check at the end.</p><ul>${LESSONS.map(l => `<li><a href="#/learn?id=${l.id}"><b>${l.title}</b><span>${l.mins} min</span></a></li>`).join('')}</ul></div></section>
  <section class="in" id="plans"><h2>Plans</h2><div class="plans"><div class="plan"><h3>Free</h3><p class="price">₹0</p><p>For getting your money in order.</p><ul><li>Track spending and set limits</li><li>All lessons and quizzes</li><li>Community</li><li>Referral codes and points</li></ul><a class="btn ghost" href="#/money">Start free</a></div>
    <div class="plan best"><h3>Premium</h3><p class="price">₹0 <small>while this is a demo</small></p><p>For planning what comes next.</p><ul><li>Everything in Free</li><li>Personal advisor on your own numbers</li><li>Investment risk check</li><li>Emergency fund planner</li></ul><a class="btn gold" href="#/advisor">${store.get('premium') ? 'Open Premium' : 'Try Premium free'}</a></div></div></section>
  <section class="in faq"><h2>Common questions</h2><div>${[['Do you connect to my bank?', 'No. You type in what you spend, and it stays in this browser.'], ['Is the advisor a real AI chatbot?', 'No. It uses set rules and maths on your own numbers, so the answers can be checked.'], ['Will it tell me which share to buy?', 'No. It shows what could go wrong with a mix. The decision is yours.'], ['Can other people read my community posts?', 'Not in this demo. Posts are saved only in your browser.']].map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>
  <section class="next"><div class="in"><div><h2>Coming later</h2><ul><li><b>ITR filing</b> File your income tax return from the app.</li><li><b>Stocks</b> Invest without leaving VeraSpend.</li><li><b>Payments</b> Our own payment gateway.</li></ul></div>
    <form id="wait" novalidate><h3>Join the waitlist</h3><div id="joined"></div><label>Email<input name="email" type="email" autocomplete="email" maxlength="80"><em data-err="email"></em></label><label>Referral code (optional)<input name="code" maxlength="12" autocapitalize="characters"><em data-err="code"></em></label><button class="btn gold">Join the waitlist</button><p class="note">Demo form. Your email is saved only in this browser.</p></form></div></section>`;
  previews(el);
  let plan = 0, timer; const slide = $('#slide', el), setJar = jar($('#jar', el), 'Coin jar'), end = () => clearInterval(timer);
  const paint = () => {
    const day = +slide.value, list = plan ? DEV.withPlan : DEV.without, done = list.filter(e => e[0] <= day), left = DEV.salary - done.reduce((n, e) => n + e[2], 0);
    $('#head', el).textContent = plan ? 'With a plan, Dev has money left' : 'Dev’s salary is gone by the 22nd'; $('#day', el).textContent = day; $('#left', el).textContent = rupee(left); $('#left', el).className = left ? '' : 'zero';
    setJar(left / 1000, `Coin jar with ${rupee(left)} left on day ${day}`); slide.style.setProperty('--p', (day - 1) / 29 * 100 + '%'); slide.setAttribute('aria-valuetext', `Day ${day}, ${rupee(left)} left`);
    $('#events', el).innerHTML = [...done].reverse().slice(0, 5).map(e => `<li><span>${e[0]}</span>${e[1]}<b>${e[1].startsWith('Moved') ? '' : '−'}${rupee(e[2])}</b></li>`).join(''); $$('[data-plan]', el).forEach(b => b.setAttribute('aria-pressed', +b.dataset.plan === plan));
  };
  const play = () => { end(); slide.value = 1; paint(); timer = setInterval(() => { if (+slide.value >= 30) return end(); slide.value = +slide.value + 1; paint(); }, 260); };
  slide.oninput = () => { end(); paint(); }; $$('[data-plan]', el).forEach(b => b.onclick = () => { plan = +b.dataset.plan; play(); }); onLeave(end);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { slide.value = 22; paint(); } else { paint(); const t = setTimeout(play, 900); onLeave(() => clearTimeout(t)); slide.addEventListener('pointerdown', () => clearTimeout(t)); }

  const form = $('#wait', el), w = store.get('waitlist'); if (query.get('ref')) form.elements.code.value = query.get('ref');
  const joined = () => { const x = store.get('waitlist'); $('#joined', el).innerHTML = x ? '<p class="good">You are on the waitlist. We added 25 points.</p>' : ''; }; if (w) joined();
  form.onsubmit = e => { e.preventDefault(); clearErrors(form); const email = form.elements.email.value.trim(), code = form.elements.code.value.trim().toUpperCase(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return fail(form, 'email', 'Enter an email like name@example.com.'); if (code && !validCode(code)) return fail(form, 'code', 'This code is not right. Check it or leave it empty.'); if (code && code === store.get('code')) return fail(form, 'code', 'This is your own code. Use a friend’s code.'); store.set('waitlist', { email, code }); store.earn('waitlist', 25); if (code) { store.set('friend', code); store.earn('friend', 50); } form.reset(); joined(); toast('You are on the waitlist'); };
  const to = { wait: 'wait', plans: 'plans', features: 'features' }[query.get('to')]; if (to) $('#' + to, el).scrollIntoView({ block: to === 'wait' ? 'center' : 'start' });
}
// Real parts of the app, filled with sample numbers.
function previews(el) {
  const r = simulate(mixStats({ cash: 20, debt: 25, gold: 15, large: 35, small: 5, crypto: 0 }), 0, 2000, 10);
  lineChart($('#fan', el), { x: r.mid.map((_, i) => i ? 'Yr ' + i : 'Now'), band: { name: '8 in 10 results', low: r.low, high: r.high }, series: [{ name: 'Middle result', color: '#14734f', values: r.mid }, { name: 'You put in', color: '#7a4fc4', dash: 1, values: r.paid }], format: (v, a) => a ? short(v) : rupee(v), label: 'Example range of results over ten years' });
  const fill = jar($('#jar2', el), 'Emergency fund jar, 40% full'), eye = new IntersectionObserver(([e]) => { if (e.isIntersecting) { fill(18); eye.disconnect(); } }); eye.observe($('#jar2', el)); onLeave(() => eye.disconnect());
}
