import { store } from './store.js';
import { $, leave, toast } from './ui.js';
import { icon } from './icons.js';

const APP = { money: 'Money', learn: 'Learn', community: 'Community', advisor: 'Advisor', risk: 'Risk check', fund: 'Emergency fund', rewards: 'Rewards' };
const PREMIUM = { advisor: ['Your smart money guide', 'Ask about your own spending, goals, loans and buying decisions.'], risk: ['Invest wise, not blind', 'See how much a mix could fall before you put money in it.'], fund: ['Your safety net, always ready', 'Find your target and the month you will reach it.'] };

function chrome(page) {
  const inApp = page in APP;
  $('#header').innerHTML = `<div class="bar"><a class="brand" href="#/"><img src="img/logo.svg" alt="" width="40" height="40">VeraSpend</a>${inApp ? `<a class="points" href="#/rewards"><b>${store.get('points')}</b> points</a>` : `<nav class="top" aria-label="Main"><a href="#/?to=features">Features</a><a href="#/learn">Learn</a><a href="#/community">Community</a><a href="#/?to=plans">Plans</a></nav>`}<a class="btn ${inApp ? 'ghost' : 'gold'}" href="${inApp ? '#/' : '#/money'}">${inApp ? 'Home page' : 'Open the app'}</a></div>`;
  const side = $('#side'); side.hidden = !inApp; $('#shell').classList.toggle('app', inApp);
  side.innerHTML = Object.entries(APP).map(([k, v]) => `<a href="#/${k}" ${k === page ? 'aria-current="page"' : ''}>${icon(k)}<span>${v}</span>${k in PREMIUM && !store.get('premium') ? '<span class="lock">Premium</span>' : ''}</a>`).join('');
  $('[aria-current]', side)?.scrollIntoView({ block: 'nearest', inline: 'center' });
}
function gate(main, page) {
  const [title, text] = PREMIUM[page];
  main.innerHTML = `<section class="gate">${icon(page)}<h1>${title}</h1><p>${text}</p><button class="btn gold">Try Premium free</button><p class="note">This is a demo. No card, no payment, and you can switch it off on the Rewards page.</p></section>`;
  $('button', main).onclick = () => { store.set('premium', true); toast('Premium is on'); show(); };
}
let turn = 0;
export async function show() {
  const [path, query] = location.hash.replace(/^#\/?/, '').split('?'), page = path in APP ? path : 'home', mine = ++turn, main = $('#main');
  const { default: draw } = await import(`./pages/${page}.js`); if (mine !== turn) return;
  leave(); chrome(page); main.innerHTML = ''; main.className = `page-${page}`; document.title = `${APP[page] || 'From confusion to clarity'} | VeraSpend`;
  if (page in PREMIUM && !store.get('premium')) gate(main, page); else draw(main, new URLSearchParams(query));
  if (!query?.includes('to=')) scrollTo({ top: 0, behavior: 'instant' });
}
$('.skip').onclick = e => { e.preventDefault(); $('#main').focus(); };
addEventListener('hashchange', async () => { await show(); $('#main').focus({ preventScroll: true }); });
addEventListener('points', () => { const p = $('.points b'); if (p) p.textContent = store.get('points'); });
show();
