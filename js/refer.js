import { store } from './store.js';
// Codes look like VERA-7KQ4X. The last letter is a check letter, so typing mistakes are caught.
const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const check = s => ABC[[...s].reduce((n, c, i) => n + ABC.indexOf(c) * (i * 2 + 3), 7) % 32];
export const validCode = c => /^VERA-[A-HJ-NP-Z2-9]{5}$/.test(c) && check(c.slice(5, 9)) === c[9];
export function myCode() { let c = store.get('code'); if (!c) { const s = Array.from(crypto.getRandomValues(new Uint8Array(4)), b => ABC[b % 32]).join(''); c = `VERA-${s}${check(s)}`; store.set('code', c); } return c; }
