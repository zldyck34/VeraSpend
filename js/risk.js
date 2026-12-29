// Yearly growth (mean) and how much it swings (vol), in percent. These are our round-number assumptions for teaching.
export const ASSETS = [
  { id: 'cash', name: 'Savings and FD', mean: 6, vol: 1 }, { id: 'debt', name: 'Debt funds', mean: 7, vol: 4 }, { id: 'gold', name: 'Gold', mean: 8, vol: 15 },
  { id: 'large', name: 'Large company shares', mean: 12, vol: 18 }, { id: 'small', name: 'Small company shares', mean: 14, vol: 28 }, { id: 'crypto', name: 'Crypto', mean: 15, vol: 70 },
];
const link = (a, b) => a === b ? 1 : [a, b].every(x => ['large', 'small'].includes(x)) ? .8 : [a, b].includes('crypto') && [a, b].some(x => ['large', 'small'].includes(x)) ? .35 : .05;

export function mixStats(w) {
  const total = ASSETS.reduce((n, a) => n + w[a.id], 0) || 1, p = ASSETS.map(a => ({ ...a, w: w[a.id] / total }));
  const mean = p.reduce((n, a) => n + a.w * a.mean, 0), vol = Math.sqrt(p.reduce((n, a) => n + p.reduce((m, b) => m + a.w * b.w * a.vol * b.vol * link(a.id, b.id), 0), 0));
  return { mean, vol, badYear: mean - 1.645 * vol, top: p.reduce((a, b) => b.w > a.w ? b : a) };
}
// A seeded random generator keeps the picture steady while sliders move.
function normal(seed) { let s = seed; const r = () => (s = Math.imul(s ^ s >>> 15, s | 1) + 0x6D2B79F5 | 0, ((s ^ s >>> 14) >>> 0) / 4294967296); return () => Math.sqrt(-2 * Math.log(1 - r() * .999999)) * Math.cos(2 * Math.PI * r()); }
export function simulate({ mean, vol }, once, monthly, years, runs = 1500) {
  const n = normal(20261229), s = Math.sqrt(Math.log(1 + (vol / 100) ** 2 / (1 + mean / 100) ** 2)), mu = Math.log(1 + mean / 100) - s * s / 2, all = Array.from({ length: years + 1 }, () => []); let loss = 0;
  for (let i = 0; i < runs; i++) { let v = once; all[0].push(v); for (let y = 1; y <= years; y++) { const g = Math.exp(mu + s * n()); v = v * g + monthly * 12 * (1 + g) / 2; all[y].push(v); } if (v < once + monthly * 12 * years) loss++; }
  const at = q => all.map(a => { a.sort((x, y) => x - y); return a[Math.floor(q * (a.length - 1))]; });
  return { low: at(.1), mid: at(.5), high: at(.9), paid: all.map((_, y) => once + monthly * 12 * y), lossChance: loss / runs };
}
export const QUESTIONS = [
  ['When will you need this money?', ['Within 3 years', 'In 3 to 7 years', 'After 7 years']], ['Your ₹1,00,000 falls to ₹80,000. What do you do?', ['Take it all out', 'Wait and worry', 'Stay, or add more']],
  ['How steady is your income?', ['It changes a lot', 'Mostly steady', 'Very steady']], ['Do you have an emergency fund?', ['Not yet', 'One or two months', 'Three months or more']], ['Have you invested before?', ['Never', 'A little', 'For some years']],
];
export function profileOf(answers) {
  const n = answers.reduce((a, b) => a + b, 0); let level = n <= 3 ? 0 : n <= 7 ? 1 : 2; if (answers[0] === 0) level = 0; if (answers[3] === 0) level = Math.min(level, 1);
  return { answers, level, name: ['Careful', 'Balanced', 'Adventurous'][level], maxVol: [6, 14, 24][level], why: answers[0] === 0 ? 'You need the money soon, so a fall could hurt.' : answers[3] === 0 && n > 7 ? 'Without an emergency fund you may have to sell at a bad time.' : '' };
}
