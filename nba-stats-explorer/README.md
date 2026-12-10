# NBA Stats Explorer

A website for browsing 2025–26 NBA teams and players, built with Next.js and a PostgreSQL database hosted on Neon.

Team: Jack Thompson and Jacob McDermond

Live site: https://nba-stats-explorer-livid.vercel.app/

GitHub: https://github.com/jlthompson520-debug/nba-stats-explorer

## Features

Dashboard: the top scorer, passer and rebounder, and top-10 leaders in PPG, APG and RPG
Players: search, team filter, East/West tabs, sortable columns and pages of 20
Player page: averages, league rank, comparison to the league leader, and teammates
Teams: all 30 teams by conference and division

## Tech

Next.js 16 (App Router pages and API routes)
PostgreSQL on Neon
React
Deployed on Vercel

## Run it locally

Requires Node.js 20 or newer.

1. Clone the repo and open the inner `nba-stats-explorer` folder (the one with `package.json`).
2. Install packages: npm install
3. Create `.env.local` in that folder with one line: DATABASE_URL=<your Neon connection string>

4. Start the dev server and open http://localhost:3000: npm run dev


## API routes

Route: Returns 

`/api/teams`: All 30 teams with division and conference 
`/api/players`: Players; supports `sort` (ppg, apg, rpg, name), `order` (asc, desc), `team`, `q` (name search), `minPpg`, `minApg`, `minRpg`
`/api/players/[id]`: One player 
`/api/leaders`: Stat leaders

## Project layout

`app/`: pages (`page.tsx`, `players/`, `teams/`) and API routes (`api/`)
`components/`: the sidebar
`lib/`: the database connection, SQL queries and shared page helpers
`sql/` and `scripts/`: the database schema and the data loader
