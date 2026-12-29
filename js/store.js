import { sampleMonths, SAMPLE_POSTS } from './data.js';
const KEY = 'veraspend';
const fresh = () => ({ sample: true, tx: sampleMonths(), limits: { Home: 12500, Food: 6000, Travel: 3000, Shopping: 4000, Bills: 7000, Fun: 3500, Health: 1500 },
  premium: false, points: 0, earned: {}, lessons: {}, posts: SAMPLE_POSTS, liked: [], code: '', friend: '', waitlist: null, fund: { job: 'steady', family: 1, monthly: 3000, start: 8000 }, profile: null, chat: [] });
let data;
try { data = { ...fresh(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { data = fresh(); }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); return true; } catch { return false; } };
export const store = {
  get: k => data[k],
  set(k, v) { data[k] = v; return save(); },
  // Give points once for each reason, so refreshing or repeating does not add more.
  earn(reason, n) { if (data.earned[reason]) return 0; data.earned[reason] = n; data.points += n; save(); dispatchEvent(new Event('points')); return n; },
  startFresh() { data.sample = false; data.tx = []; data.chat = []; data.fund = { ...data.fund, start: 0 }; save(); },
  reset() { data = fresh(); save(); dispatchEvent(new Event('points')); },
};
