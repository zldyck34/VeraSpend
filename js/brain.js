import { store } from './store.js';
import { summary, typical, fund, rupee, monthlyFor, grow } from './money.js';

// The advisor matches your question to a topic, then does the maths on your own numbers. It is not a chatbot model.
export function amounts(text) {
  return [...text.toLowerCase().replace(/,/g, '').matchAll(/(?:₹|rs\.?\s*)?(\d+(?:\.\d+)?)\s*(k|thousand|lakhs?|lacs?|l|crores?|cr)?\b(?!\s*(?:years?|yrs?|months?|%))/g)].map(m => +m[1] * ({ k: 1e3, t: 1e3, l: 1e5, c: 1e7 }[m[2]?.[0]] || 1));
}
const time = text => { const m = text.toLowerCase().match(/(\d+(?:\.\d+)?)\s*(years?|yrs?|months?)/); return m ? (m[2][0] === 'm' ? +m[1] / 12 : +m[1]) : null; };

const TOPICS = [
  { ask: /(emergency|safety net|lost my job|lose my job)/, run: emergency }, { ask: /(credit card|loan|debt|emi|borrow)/, run: debt }, { ask: /(afford|can i buy|should i buy|want to buy|\bbuy\b)/, run: afford },
  { ask: /(goal|need .*in \d|save .*(in|for|by) .*\d+ ?(year|month|yr)|reach)/, run: goal }, { ask: /(sip|invest|mutual|stock|share|crypto|gold|\bfd\b)/, run: invest }, { ask: /(save more|cut|reduce|spend less|how (can|do) i save|saving)/, run: cut }, { ask: /(where|going|spent|spend|summary|how am i|month|budget|50)/, run: overview },
];
export const STARTERS = ['Where is my money going?', 'How can I save more?', 'Can I afford a phone for ₹18,000?', 'I need ₹2 lakh in 3 years', 'How big should my emergency fund be?', 'Which loan should I pay first?'];

export function answer(text) {
  if (!store.get('tx').length) return { lines: ['I need some numbers first. Add your salary and a few expenses on the Money page, then ask me again.'], link: ['#/money', 'Add money details'] };
  const topic = TOPICS.find(t => t.ask.test(text.toLowerCase()));
  return topic ? topic.run(text) : { lines: ['I can help with spending, saving, goals, loans, buying decisions and your emergency fund. Try one of the questions below.'] };
}
function overview() {
  const s = summary(), list = Object.entries(s.by).filter(x => x[1]).sort((a, b) => b[1] - a[1]), limits = store.get('limits'), over = list.filter(([c, n]) => n > limits[c]), wants = s.by.Shopping + s.by.Fun;
  if (!s.income && !s.spent) return { lines: ['There is nothing recorded for this month yet.'], link: ['#/money', 'Add money details'] };
  return { lines: [`This month ${rupee(s.income)} came in, ${rupee(s.spent)} was spent and ${rupee(s.saved)} was saved. You have ${rupee(s.left)} left.`, list.length ? `Biggest costs: ${list.slice(0, 3).map(([c, n]) => `${c} ${rupee(n)}`).join(', ')}.` : '', s.income ? `Needs take ${Math.round(s.needs / s.income * 100)}% and shopping and fun take ${Math.round(wants / s.income * 100)}% of your income. The 50-30-20 guide is 50% and 30%.` : '', over.length ? `Over your limit: ${over.map(([c, n]) => `${c} by ${rupee(n - limits[c])}`).join(', ')}.` : 'You are inside every limit you set.'], link: ['#/money', 'See the details'] };
}
function cut() {
  const t = typical(), save = t.income - t.spent, target = t.income * .2, picks = ['Shopping', 'Fun', 'Food', 'Travel'].map(c => [c, t.by[c] * (c === 'Shopping' || c === 'Fun' ? .3 : .15)]).filter(x => x[1] > 100).sort((a, b) => b[1] - a[1]).slice(0, 3), extra = picks.reduce((n, x) => n + x[1], 0);
  return { lines: [`In a usual month you keep ${rupee(save)} of ${rupee(t.income)}. A 20% goal would be ${rupee(target)}.`, picks.length ? `Try these cuts: ${picks.map(([c, n]) => `${c} down by ${rupee(n)}`).join(', ')}. Together that is ${rupee(extra)} a month, or ${rupee(extra * 12)} a year.` : 'Your flexible spending is already low, so earning more may help more than cutting.', 'Move the money on salary day, before you can spend it.'], link: ['#/fund', 'Set up a monthly amount'] };
}
function afford(text) {
  const price = Math.max(0, ...amounts(text)), s = summary(), f = fund();
  if (!price) return { lines: ['Tell me the price too, for example: can I afford a phone for ₹18,000?'] };
  const t = typical(), spare = Math.max(0, t.income - t.spent), wait = spare ? Math.ceil(price / spare) : null;
  if (s.left >= price && f.have >= f.basics) return { lines: [`You have ${rupee(s.left)} left this month, so ${rupee(price)} fits and leaves ${rupee(s.left - price)}.`, 'You also have at least one month of basic costs saved. Wait two days before paying. If you still want it, it is a real want.'] };
  return { lines: [s.left < price ? `Not from this month’s money. You have ${rupee(s.left)} left and it costs ${rupee(price)}.` : `The money is there, but your emergency fund is only ${rupee(f.have)}. One month of basics is ${rupee(f.basics)}, so fill that first.`, wait ? `You usually keep ${rupee(spare)} a month, so saving for it takes about ${wait} month${wait > 1 ? 's' : ''}.` : 'You usually spend all you earn, so free up some money first.', 'Paying by EMI does not make it cheaper. It uses next month’s salary today.'] };
}
function goal(text) {
  const want = Math.max(0, ...amounts(text)), years = time(text);
  if (!want || !years) return { lines: ['Tell me the amount and the time, for example: I need ₹2 lakh in 3 years.'] };
  const t = typical(), spare = Math.max(0, t.income - t.spent), plain = want / (years * 12), six = monthlyFor(want, years, 6);
  return { lines: [`To reach ${rupee(want)} in ${years < 1 ? Math.round(years * 12) + ' months' : +years.toFixed(1) + (years === 1 ? ' year' : ' years')}, save ${rupee(plain)} a month with no growth, or about ${rupee(six)} a month if it grows 6% a year.`, spare >= six ? `You usually keep ${rupee(spare)} a month, so this fits.` : `You usually keep ${rupee(spare)} a month, so you are short by about ${rupee(six - spare)}. You can cut spending, take longer or lower the goal.`, years <= 3 ? 'This goal is close, so share prices could hurt it. Steadier choices are usually used for short goals.' : 'For longer goals, check how much ups and downs you can accept.'], link: ['#/risk', 'Check the risk'] };
}
function emergency() {
  const f = fund();
  return { lines: [`Your basic costs are about ${rupee(f.basics)} a month. For your situation we use ${f.monthsNeeded} months, so the target is ${rupee(f.target)}.`, f.gap ? `You have ${rupee(f.have)}. At ${rupee(f.monthly)} a month you will get there in ${Number.isFinite(f.wait) ? f.wait + ' months' : 'no set time, because the monthly amount is zero'}.` : `You have ${rupee(f.have)}. Your fund is full.`], link: ['#/fund', 'Open the planner'] };
}
function debt() {
  const t = typical(), extra = Math.max(500, (t.income - t.spent) * .5);
  return { lines: ['Pay the minimum on every loan so there are no late fees. Then put all extra money on the loan with the highest interest rate.', 'Credit cards usually cost the most, often above 30% a year. Clearing one is like a sure gain of the same size.', `From your numbers, about ${rupee(extra)} extra a month looks possible.`], link: ['#/learn?id=debt', 'Read the 3 minute lesson'] };
}
function invest() {
  const f = fund(), t = typical(), spare = Math.max(0, t.income - t.spent);
  return { lines: [f.have < f.basics * 3 ? `Build your safety net first. You have ${rupee(f.have)} and three months of basics is ${rupee(f.basics * 3)}.` : 'Your safety net covers three months of basics, which is a good base.', spare > 500 ? `As an example, ${rupee(spare / 2)} a month for 10 years becomes ${rupee(grow(spare / 2, 10, 6))} at 6% or ${rupee(grow(spare / 2, 10, 10))} at 10%. Real results go up and down.` : 'You have little money left each month right now, so work on that first.', 'I cannot tell you which share or fund to buy. The risk page shows what could go wrong with a mix before you decide.'], link: ['#/risk', 'Check the risk'] };
}
