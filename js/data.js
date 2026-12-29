export const CATEGORIES = ['Home', 'Food', 'Travel', 'Shopping', 'Bills', 'Fun', 'Health'];
export const NEEDS = ['Home', 'Bills', 'Health', 'Travel', 'Food'];

// Dev is the character from our deck. One coin in the jar is ₹1,000 of his ₹45,000 salary.
export const DEV = {
  salary: 45000,
  without: [[1, 'Rent', 12000, 'Home'], [3, 'Groceries', 3000, 'Food'], [5, 'New earbuds', 4500, 'Shopping'], [7, 'Dinner with friends', 2200, 'Food'], [9, 'Phone, power, Wi-Fi', 2800, 'Bills'], [11, 'Online sale', 5200, 'Shopping'], [13, 'Cabs to work', 1800, 'Travel'], [15, 'Laptop EMI', 4000, 'Bills'], [17, 'Food delivery', 2600, 'Food'], [19, 'Concert', 3400, 'Fun'], [22, 'Weekend trip', 3500, 'Travel']],
  withPlan: [[1, 'Rent', 12000], [1, 'Moved to emergency fund', 5000], [3, 'Groceries', 3000], [7, 'Dinner with friends', 1200], [9, 'Phone, power, Wi-Fi', 2800], [13, 'Metro pass', 900], [15, 'Laptop EMI', 4000], [17, 'Food delivery', 1000], [19, 'Concert', 1700], [22, 'Day trip', 1500], [26, 'Medicine', 1500]],
};
export const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const today = () => iso(new Date());
export function sampleMonths() {
  const now = new Date(), out = []; let id = 1;
  [[-2, .88], [-1, .95], [0, 1]].forEach(([back, k]) => {
    const at = d => iso(new Date(now.getFullYear(), now.getMonth() + back, d)), add = (d, note, amount, cat, type) => { if (at(d) <= today()) out.push({ id: id++, date: at(d), note, amount, cat, type }); };
    add(1, 'Salary', DEV.salary, 'Income', 'in');
    DEV.without.forEach(([d, note, amount, cat]) => add(d, note, ['Home', 'Bills'].includes(cat) ? amount : Math.round(amount * k / 50) * 50, cat, 'out'));
  });
  return out;
}

export const SAMPLE_POSTS = [
  { id: 1, who: 'Riya (sample)', kind: 'Mistake', text: 'I paid only the minimum on my credit card for eight months. The interest was more than the phone I had bought. Now I pay the full bill on salary day.', likes: 24, comments: [{ who: 'Arjun (sample)', text: 'Same here. Auto-pay for the full amount fixed it for me.' }] },
  { id: 2, who: 'Kabir (sample)', kind: 'Story', text: 'My bike broke down the week my rent was due. I had ₹18,000 in my emergency fund, so I did not have to borrow. It took me seven months to build and one day to be thankful for.', likes: 41, comments: [] },
  { id: 3, who: 'Sana (sample)', kind: 'Question', text: 'I live with my parents and earn ₹28,000. Should I still follow 50-30-20, or save more while I have no rent?', likes: 12, comments: [{ who: 'Meera (sample)', text: 'I saved 40% while I was at home. It made moving out much easier.' }] },
];

export const LESSONS = [
  { id: 'budget', title: 'Where should my salary go?', mins: 3, body: ['A budget is a plan for your money before you spend it. A simple start is 50-30-20: half for needs, 30% for wants, 20% for saving.', 'On ₹45,000 that is ₹22,500 for rent, food and bills, ₹13,500 for fun and shopping, and ₹9,000 saved.', 'It is a starting point, not a law. If your rent is high, shrink wants first and keep saving something, even ₹500.', 'Move the saving part on salary day. If you wait for what is left at month end, there is usually nothing left.'],
    quiz: [['In 50-30-20, what is the 20 for?', ['Shopping', 'Saving', 'Rent'], 1], ['When is the best time to save?', ['On salary day', 'At month end', 'Once a year'], 0], ['You earn ₹30,000. What is half for needs?', ['₹10,000', '₹15,000', '₹20,000'], 1]] },
  { id: 'emergency', title: 'What is an emergency fund?', mins: 3, body: ['An emergency fund is money kept only for bad surprises: a hospital bill, a lost job, an urgent trip home.', 'Many planners suggest three to six months of basic costs. If your income changes a lot or family depends on you, aim higher.', 'Count only what you must pay: rent, food, bills, medicine, EMI. Do not count holidays.', 'Keep it where you can reach it quickly and where the value does not jump around, such as a savings account.'],
    quiz: [['Which is an emergency?', ['A phone sale', 'A hospital bill', 'A concert'], 1], ['Your basic costs are ₹20,000 a month. What is a three month fund?', ['₹60,000', '₹20,000', '₹2,00,000'], 0], ['Where should it be kept?', ['In one company’s shares', 'Somewhere easy to reach', 'Lent to a friend'], 1]] },
  { id: 'compound', title: 'How does money grow?', mins: 3, calc: true, body: ['Compounding means you earn on your earlier earnings too. In the first years it looks slow. Later it speeds up.', 'Time matters more than a big start. Try the sliders below and compare 10 years with 25 years.', 'Real returns go up and down every year. A steady rate is only used here to make the idea clear.'],
    quiz: [['What does compounding mean?', ['Earning on past earnings', 'Paying less tax', 'Spending less'], 0], ['What helps compounding most?', ['Checking daily', 'More time', 'A lucky day'], 1], ['Are investment returns the same every year?', ['Yes', 'No'], 1]] },
  { id: 'inflation', title: 'Why does ₹100 buy less each year?', mins: 2, body: ['Inflation is the slow rise in prices. If prices rise 6% a year, something that costs ₹100 today costs about ₹179 in ten years.', 'Cash at home loses buying power quietly. The notes are the same but they buy less.', 'For goals many years away, compare the return you may get with inflation. The gap between them is your real growth.'],
    quiz: [['Prices rise 6% a year. After ten years ₹100 of goods costs about', ['₹106', '₹160', '₹179'], 2], ['What happens to cash kept at home?', ['It buys less over time', 'It grows', 'Nothing changes'], 0], ['If you earn 7% and inflation is 6%, real growth is about', ['13%', '1%', '6%'], 1]] },
  { id: 'risk', title: 'What does risk really mean?', mins: 3, body: ['Risk is how far the result can be from what you expected, in both directions. Shares may rise a lot or fall a lot. A savings account barely moves.', 'Spreading money over different things is called diversification. If one falls, the others may not.', 'Money you need within three years should usually not depend on share prices, because you may have to sell on a bad day.', 'If someone promises high returns with no risk, treat it as a warning sign.'],
    quiz: [['What is diversification?', ['Putting all money in one share', 'Spreading money across different things', 'Buying every day'], 1], ['You need the money in one year. Which is riskier?', ['Savings account', 'Shares'], 1], ['“Double your money in 3 months, zero risk” is', ['A great offer', 'A warning sign'], 1]] },
  { id: 'debt', title: 'Which loan should I pay first?', mins: 3, body: ['Not all debt costs the same. Credit card interest in India is often above 30% a year. A home loan is usually far lower.', 'List each loan with its interest rate. Pay the minimum on all of them, then put every extra rupee on the highest rate.', 'Paying only the minimum on a card keeps you in debt for years, because most of it goes to interest.', 'Clearing a 36% card is like earning 36% with no risk. Few investments can match that.'],
    quiz: [['Which should get your extra money first?', ['The highest interest rate', 'The newest loan', 'The biggest logo'], 0], ['What happens if you only pay the card minimum?', ['It clears quickly', 'Interest keeps piling up'], 1], ['What should you list for each loan?', ['The colour of the card', 'The interest rate'], 1]] },
];
