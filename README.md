# RailCTL

Unofficial Indian Railways tools: live status, PNR, schedule, trains between stations.
Not affiliated with Indian Railways or IRCTC.

## Setup
1. Get a key at https://railkit.in
2. `cp .env.local.example .env.local` and put the key in it
3. `npm install`
4. `node scripts/build-stations.mjs`
5. `npm run dev`
