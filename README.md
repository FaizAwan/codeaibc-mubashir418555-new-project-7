# Mobi Games

A browser games platform (CrazyGames-style, dark theme) with three real playable games, player
accounts, developer game submission with a review workflow, ratings, comments, favorites and a
leaderboard. Created by Muhammad Mubashir Ameen Sanjrani Baloch.

## Tech
- Static front end: HTML5, CSS3, vanilla JavaScript. Three.js (CDN) for the 3D runner.
- Demo backend: all data lives in `localStorage` of the browser (accounts, submissions, reviews,
  scores). This is intentional so the whole platform works in the hosted static preview with no
  server. Do not use these demo accounts for real credentials.

## Folder structure
- `index.html` — homepage (featured, trending, new, all games with search + category filter)
- `game.html` — game detail page: play in iframe, fullscreen, like/dislike, stars, comments, related
- `games/` — the three playable games (self-contained HTML files)
- `login.html`, `register.html` — player/developer accounts
- `dashboard.html` + `js/dashboard.js` — developer dashboard (status, plays, demo earnings)
- `submit.html` + `js/submit.js` — submit/edit a game (3 image sizes, video, HTML/ZIP file)
- `admin.html` + `js/admin.js` — approve/reject queue with feedback
- `profile.html`, `leaderboard.html` — favorites, recently played, high scores
- `js/data.js` — data layer + seed, `js/app.js` — shared header/footer/toast

## How to run
Open `index.html` — no build step needed. Everything works in the CodeAIBC preview.

## Seeded admin
`admin@mobi.games` / `admin123` (demo). Log in with it to open the Admin review queue.

## Notes / limitations
- Data persists only in the current browser (localStorage). Clearing site data resets the platform.
- Uploaded game files are limited to ~900 KB (browser storage limit). Single-file HTML games play
  after approval; ZIP files are stored for review but cannot execute in a browser preview.
- Passwords are hashed with a simple demo hash — for a real deployment use a server backend with
  bcrypt and a PostgreSQL database.