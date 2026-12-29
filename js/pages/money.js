import { store } from '../store.js';
import { CATEGORIES, today } from '../data.js';
import { $, $$, esc, toast, fail, clearErrors } from '../ui.js';
import { rupee, short, months, monthName, summary, addTx, thisMonth } from '../money.js';
import { lineChart } from '../charts.js';
import { icon } from '../icons.js';

export default function money(el) {
  let month = thisMonth(), find = '', cat = '';
  const page = () => {
    const s = summary(month), days = new Date(+month.slice(0, 4), +month.slice(5), 0).getDate(), last = month === thisMonth() ? +today().slice(8) : days, limits = store.get('limits'), cap = CATEGORIES.reduce((n, c) => n + limits[c], 0);
    el.innerHTML = `${store.get('sample') ? `<div class="sample"><p>You are looking at Dev’s sample month.</p><button class="btn navy" id="fresh">Start with my own numbers</button></div>` : ''}
      <div class="title"><h1>${s.left < 0 ? 'You are over by' : 'You have'} <span class="${s.left <= 0 ? 'zero' : ''}">${rupee(Math.abs(s.left))}</span>${s.left < 0 ? '' : ' left'}</h1><label>Month<select id="month">${months().map(m => `<option value="${m}" ${m === month ? 'selected' : ''}>${monthName(m)}</option>`).join('')}</select></label></div>
      <dl class="sums"><div><dt>Came in</dt><dd>${rupee(s.income)}</dd></div><div><dt>Spent</dt><dd>${rupee(s.spent)}</dd></div><div><dt>Saved</dt><dd>${rupee(s.saved)}</dd></div><div><dt>${month === thisMonth() ? 'Safe to spend each day' : 'Kept from income'}</dt><dd>${month === thisMonth() ? rupee(Math.max(0, s.left) / (days - last + 1)) : s.income ? Math.round((s.income - s.spent) / s.income * 100) + '%' : '–'}</dd></div></dl>
      <div class="two"><section><h2>Spending through the month</h2><div id="line"></div></section><section><h2>Add money in or out</h2><form id="add" novalidate>
        <div class="seg" role="group" aria-label="Type">${[['out', 'Spent'], ['in', 'Came in'], ['save', 'Saved']].map(([k, v], i) => `<label><input type="radio" name="type" value="${k}" ${i ? '' : 'checked'}><span>${v}</span></label>`).join('')}</div>
        <label>Amount in ₹<input name="amount" inputmode="decimal" placeholder="450"><em data-err="amount"></em></label><label>What was it?<input name="note" maxlength="50" placeholder="Lunch"><em data-err="note"></em></label>
        <div class="row"><label id="catbox">Category<select name="cat">${CATEGORIES.map(c => `<option>${c}</option>`).join('')}</select></label><label>Date<input name="date" type="date" max="${today()}" value="${today()}"><em data-err="date"></em></label></div><button class="btn navy">Add</button></form></section></div>
      <section><h2>Limits</h2><p class="note">Type a new number to change a limit. Red means you are over it.</p><ul class="limits">${CATEGORIES.map(c => { const n = s.by[c], l = limits[c], over = n > l; return `<li class="${over ? 'over' : ''}">${icon(c)}<b>${c}</b><span class="track"><i style="width:${l ? Math.min(100, n / l * 100) : n ? 100 : 0}%"></i></span><span class="nums">${rupee(n)} of ₹<input aria-label="${c} limit" data-limit="${c}" inputmode="numeric" value="${l}"></span><em>${over ? `Over by ${rupee(n - l)}` : `${rupee(l - n)} left`}</em></li>`; }).join('')}</ul></section>
      <section><div class="title"><h2>All entries</h2><button class="btn ghost" id="csv">Download as CSV</button></div><div class="row"><label>Search<input id="find" type="search" value="${esc(find)}" placeholder="Rent, dinner…"></label><label>Category<select id="cat"><option value="">All</option>${['Income', 'Savings', ...CATEGORIES].map(c => `<option ${c === cat ? 'selected' : ''}>${c}</option>`).join('')}</select></label></div><ul id="list" class="entries"></ul></section>`;
    const run = Array.from({ length: days }, (_, i) => i + 1 > last ? null : s.tx.filter(t => t.type === 'out' && +t.date.slice(8) <= i + 1).reduce((n, t) => n + t.amount, 0));
    lineChart($('#line', el), { x: run.map((_, i) => i + 1), series: [{ name: 'Spent so far', color: '#1f5fa8', values: run }, { name: 'Total of your limits', color: '#a86a00', dash: 1, values: run.map(() => cap) }], format: (v, axis) => axis ? short(v) : rupee(v), height: innerWidth > 940 ? 400 : 270, label: `Spent ${rupee(s.spent)} by day ${last}` });
    list(); wire(s);
  };
  const list = () => {
    const rows = summary(month).tx.filter(t => (!cat || t.cat === cat) && t.note.toLowerCase().includes(find.toLowerCase())).sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
    $('#list', el).innerHTML = rows.length ? rows.map(t => `<li>${icon(t.cat)}<time>${new Date(t.date + 'T00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</time><span><b>${esc(t.note)}</b><small>${t.cat}</small></span><strong class="${t.type}">${t.type === 'in' ? '+' : t.type === 'save' ? '' : '−'}${rupee(t.amount)}</strong><button data-del="${t.id}" aria-label="Delete ${esc(t.note)}">Delete</button></li>`).join('') : `<li class="none">${find || cat ? 'Nothing matches. Clear the search to see everything.' : 'No entries yet. Add your salary first, then your expenses.'}</li>`;
    $$('[data-del]', el).forEach(b => b.onclick = () => { store.set('tx', store.get('tx').filter(t => String(t.id) !== b.dataset.del)); toast('Entry deleted'); page(); });
  };
  const wire = s => {
    const fresh = $('#fresh', el); if (fresh) fresh.onclick = () => { if (confirm('Remove Dev’s sample entries and start empty?')) { store.startFresh(); month = thisMonth(); page(); } };
    $('#month', el).onchange = e => { month = e.target.value; page(); }; $('#find', el).oninput = e => { find = e.target.value; list(); }; $('#cat', el).onchange = e => { cat = e.target.value; list(); };
    $$('[data-limit]', el).forEach(i => i.onchange = () => { const n = Number(i.value.replace(/[₹,\s]/g, '')); if (!(n >= 0) || i.value.trim() === '') { toast('Enter a limit like 5000.', true); return page(); } store.set('limits', { ...store.get('limits'), [i.dataset.limit]: Math.round(n) }); page(); toast('Limit saved'); });
    const f = $('#add', el); f.onchange = () => { $('#catbox', el).hidden = f.elements.type.value !== 'out'; };
    f.onsubmit = e => { e.preventDefault(); clearErrors(f); const type = f.elements.type.value, amount = Number(f.elements.amount.value.replace(/[₹,\s]/g, '')), note = f.elements.note.value.trim(), date = f.elements.date.value; if (!(amount > 0) || amount > 1e9) return fail(f, 'amount', 'Enter an amount above zero.'); if (!note) return fail(f, 'note', 'Add a short note, like Lunch.'); if (!date || date > today()) return fail(f, 'date', 'Choose today or an earlier day.');
      if (!addTx({ type, amount: Math.round(amount * 100) / 100, note, date, cat: type === 'in' ? 'Income' : type === 'save' ? 'Savings' : f.elements.cat.value })) return toast('This browser could not save. Free some space and try again.', true); month = date.slice(0, 7); const got = store.earn('log-' + today(), 5); page(); toast(got ? 'Added. You earned 5 points for tracking today.' : 'Added'); };
    $('#csv', el).onclick = () => { const cell = v => { v = String(v); if (/^[=+\-@\t]/.test(v)) v = "'" + v; return `"${v.replace(/"/g, '""')}"`; }, a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeffDate,Type,Category,Note,Amount\n' + s.tx.map(t => [t.date, { in: 'Came in', out: 'Spent', save: 'Saved' }[t.type], t.cat, t.note].map(cell).join(',') + ',' + t.amount).join('\n')], { type: 'text/csv' })); a.download = `veraspend-${month}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };
  };
  page();
}
