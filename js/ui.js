export const $ = (s, el = document) => el.querySelector(s);
export const $$ = (s, el = document) => [...el.querySelectorAll(s)];
export const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export function toast(msg, bad) { const el = document.createElement('div'); el.className = 'toast' + (bad ? ' bad' : ''); el.textContent = msg; const box = $('#toasts'); while (box.children.length > 1) box.firstChild.remove(); box.append(el); setTimeout(() => el.remove(), 4500); }
export function fail(form, name, msg) { const b = $(`[data-err=${name}]`, form); if (b) b.textContent = msg; const i = form.elements[name]; i?.setAttribute?.('aria-invalid', 'true'); i?.focus?.(); return false; }
export const clearErrors = f => { $$('[data-err]', f).forEach(e => e.textContent = ''); $$('[aria-invalid]', f).forEach(e => e.removeAttribute('aria-invalid')); };
const jobs = [];
export const onLeave = f => jobs.push(f);
export const leave = () => { while (jobs.length) jobs.pop()(); };

// The coin jar: 46 pictures rendered in Blender, one for each number of coins from 0 to 45.
const sheet = new Image(); sheet.src = 'img/jar.webp'; const loaded = sheet.decode().catch(() => {});
export function jar(canvas, label) {
  canvas.width = 380; canvas.height = 490; canvas.setAttribute('role', 'img'); const ctx = canvas.getContext('2d'); let now = 0, goal = 0, timer, alive = true;
  const paint = () => { const n = Math.max(0, Math.min(45, Math.round(now))); ctx.clearRect(0, 0, 380, 490); if (sheet.naturalWidth) ctx.drawImage(sheet, n % 8 * 380, Math.floor(n / 8) * 490, 380, 490, 0, 0, 380, 490); };
  loaded.then(() => alive && paint()); onLeave(() => { alive = false; clearInterval(timer); });
  return (coins, text) => {
    goal = coins; canvas.setAttribute('aria-label', text || label); clearInterval(timer);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { now = goal; return paint(); }
    timer = setInterval(() => { if (Math.round(now) === Math.round(goal)) { clearInterval(timer); return; } now += Math.sign(goal - now); paint(); }, 32);
  };
}
