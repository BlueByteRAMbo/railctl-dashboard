# RailCTL

Unofficial Indian Railways tools: live status, PNR, schedule, trains between stations.
Not affiliated with Indian Railways or IRCTC.

## Setup
1. Get a key at https://railkit.in
2. `cp .env.local.example .env.local` and put the key in it
3. `npm install`
4. `node scripts/build-stations.mjs`
5. `npm run dev`

## Working without using API requests
The free RailKit plan has very few requests. For local work, put `RAILKIT_MOCK=1`
in `.env.development.local`: `npm run dev` then answers with sample data from
`lib/mock.js` and never calls RailKit. Production ignores this setting.

Live answers are also cached by Vercel's CDN (schedule 24 h, trains between 1 h,
seats 10 min, live status and station board 2 min), so repeat lookups are free.
