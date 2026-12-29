import { store } from '../store.js';
import { $, $$, esc } from '../ui.js';
import { answer, STARTERS } from '../brain.js';
export default function advisor(el) {
  el.innerHTML = `<h1>Ask about your money</h1><p class="lead">Answers are worked out from ${store.get('sample') ? 'Dev’s sample numbers' : 'your own entries'}. This uses set rules and maths, not a chatbot, and it is not financial advice.</p><div id="talk" class="talk" role="log" aria-live="polite"></div><div class="starts">${STARTERS.map(s => `<button class="btn ghost">${s}</button>`).join('')}</div><form id="ask" class="mini"><input name="q" aria-label="Your question" maxlength="200" autocomplete="off" placeholder="Can I afford a ₹5,000 watch?"><button class="btn navy">Ask</button></form><button class="link" id="clear">Clear this chat</button>`;
  const talk = $('#talk', el), draw = () => { const chat = store.get('chat'); talk.innerHTML = chat.length ? chat.map(m => m.me ? `<p class="me">${esc(m.me)}</p>` : `<div class="ai">${m.lines.filter(Boolean).map(l => `<p>${esc(l)}</p>`).join('')}${m.link ? `<a href="${m.link[0]}">${m.link[1]}</a>` : ''}</div>`).join('') : '<p class="note">Pick a question below or type your own.</p>'; talk.scrollTop = talk.scrollHeight; };
  const ask = q => { store.set('chat', [...store.get('chat'), { me: q }, answer(q)].slice(-40)); draw(); };
  $$('.starts button', el).forEach(b => b.onclick = () => ask(b.textContent)); $('#ask', el).onsubmit = e => { e.preventDefault(); const q = e.target.elements.q.value.trim(); if (q) { ask(q); e.target.reset(); } }; $('#clear', el).onclick = () => { store.set('chat', []); draw(); }; draw();
}
