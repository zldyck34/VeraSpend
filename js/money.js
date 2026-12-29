import { store } from './store.js';
import { CATEGORIES, NEEDS, today } from './data.js';

export const rupee = n => (n < 0 ? '−' : '') + '₹' + Math.abs(Math.round(n)).toLocaleString('en-IN');
export const short = n => { const a = Math.abs(n); return (n < 0 ? '−' : '') + '₹' + (a >= 1e7 ? +(a / 1e7).toFixed(1) + ' cr' : a >= 1e5 ? +(a / 1e5).toFixed(1) + ' L' : a >= 1000 ? +(a / 1000).toFixed(a < 10000 ? 1 : 0) + 'k' : Math.round(a)); };
export const monthOf = d => d.slice(0, 7);
export const thisMonth = () => monthOf(today());
export const monthName = m => new Date(m + '-01T00:00').toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
export const months = () => [...new Set([thisMonth(), ...store.get('tx').map(t => monthOf(t.date))])].sort().reverse();
const sum = a => a.reduce((n, t) => n + t.amount, 0);

export function summary(month = thisMonth()) {
  const tx = store.get('tx').filter(t => monthOf(t.date) === month), by = Object.fromEntries(CATEGORIES.map(c => [c, sum(tx.filter(t => t.type === 'out' && t.cat === c))]));
  const income = sum(tx.filter(t => t.type === 'in')), spent = sum(tx.filter(t => t.type === 'out')), saved = sum(tx.filter(t => t.type === 'save'));
  return { tx, by, income, spent, saved, left: income - spent - saved, needs: NEEDS.reduce((n, c) => n + by[c], 0) };
}
// Average of finished months, so half a month does not look like cheap living.
export function typical() {
  let list = months().filter(m => m < thisMonth()).slice(0, 3).map(summary).filter(s => s.spent); if (!list.length) list = [summary()];
  const avg = f => list.reduce((n, s) => n + f(s), 0) / list.length;
  return { income: avg(s => s.income), spent: avg(s => s.spent), basics: avg(s => s.by.Home + s.by.Food + s.by.Bills + s.by.Health + s.by.Travel * .5), wants: avg(s => s.by.Shopping + s.by.Fun), by: Object.fromEntries(CATEGORIES.map(c => [c, avg(s => s.by[c])])) };
}
export function addTx(t) { const all = store.get('tx'); return store.set('tx', [...all, { ...t, id: Date.now() + Math.random() }]); }

export function fund() {
  const f = store.get('fund'), t = typical(), monthsNeeded = 3 + (f.job === 'changing' ? 2 : 0) + (f.job === 'own' ? 3 : 0) + Math.min(3, Math.max(0, f.family - 1));
  const basics = f.basics || Math.round(t.basics / 100) * 100, target = basics * monthsNeeded, have = f.start + sum(store.get('tx').filter(x => x.type === 'save')), gap = Math.max(0, target - have);
  return { ...f, basics, monthsNeeded, target, have, gap, wait: f.monthly > 0 ? Math.ceil(gap / f.monthly) : Infinity };
}
// Monthly payments that grow at a steady yearly rate.
export function grow(monthly, years, rate) { const r = rate / 1200, n = years * 12; return r ? monthly * ((1 + r) ** n - 1) / r * (1 + r) : monthly * n; }
export const monthlyFor = (goal, years, rate) => goal / grow(1, years, rate);
