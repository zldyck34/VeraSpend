# VeraSpend

A personal money app for young earners in India.

In 2025 my team and I pitched the idea with an early website prototype at Techstars Startup Weekend Varanasi. I designed and built this full version later, on my own.

**Live demo:** https://veraspend.vercel.app

![VeraSpend](img/og.jpg)

## Run it
```
python -m http.server 5202
```
Open http://localhost:5202.

## What it does
- **Free:** track spending, set limits, download a CSV, take six short lessons with quizzes, and post in the community.
- **Premium (free demo switch, no payment):** advisor, investment risk check and emergency fund planner.
- Waitlist, referral codes and points.

## Honest notes
- The advisor uses set rules and maths on the user's own entries. It is not a chatbot model and not financial advice.
- The risk check runs 1,500 simulated futures using round-number growth and swing figures that we chose. They are listed on the page.
- Everything is saved in the browser, so community posts and referrals do not reach other people. That would need a server.
- The 58% and 76% figures come from our deck. We have not traced their original source.
- The coin jar was modelled and rendered in Blender: 46 pictures, one for each coin count.

## Where things are
`js/pages/` has one file per page, `js/money.js` the sums, `js/brain.js` the advisor, `js/risk.js` the risk model and `js/data.js` the lessons and sample month.

The Blender script for the jar is in `blender/`. Run: `blender -b -P blender/coins.py -- <output folder>`
