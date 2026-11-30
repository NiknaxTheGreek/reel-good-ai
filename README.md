# Reel Good — Your Personal AI Cinema Concierge

Reel Good helps people decide what to watch by combining movie discovery, saved favourites and AI-assisted recommendations. This standalone capstone extends the earlier Reel Good production application.

## Status

Under development. The three recommendation modes below are the approved product scope, not yet a claim of completed features.

| Mode | Purpose |
| --- | --- |
| Watch Alone | Match mood, genre, interests and available viewing time. |
| Watch Together | Reconcile the preferences of multiple viewers. |
| For You | Recommend movies based on a signed-in user's saved favourites. |

The inherited application currently supports live movie search, details, favourites and streaming AI recommendations. The existing public deployment is the baseline, not the finished capstone: https://flyrank-frontend-capstone-snowy.vercel.app/

## Local setup

Requires Node.js 24 LTS and npm.

```sh
npm ci
cp .env.example .env.local
npm run dev
```

Open http://localhost:5173. Populate the environment template for live services: OMDB_API_KEY and GEMINI_API_KEY are server-only; GEMINI_MODEL is optional. Firebase web configuration uses the VITE_FIREBASE_* variables in the template. Enable email/password authentication and Realtime Database, configure authorized domains, and deploy database.rules.json to the intended Firebase project. Never commit private keys.

## Architecture

React, TypeScript and Vite power the UI. Node server handlers and Vercel functions validate requests, communicate with Gemini and OMDb, and keep private provider credentials server-side. Firebase authentication and per-user database rules protect saved favourites.

## Verification

```sh
npm run typecheck
npm test
npm run build
npx playwright install --with-deps chromium firefox webkit
npx playwright test --config=playwright.release.config.ts
```

Automated regression tests mock provider calls. Fresh baseline verification is in progress. Final coverage, accessibility, performance and live deployment evidence will be recorded for this capstone separately.

## Provenance

See [SOURCE.md](SOURCE.md). The earlier assignment branches and evidence remain in the [original training repository](https://github.com/NiknaxTheGreek/flyrank-frontend-capstone). They are not part of the standalone product documentation.
