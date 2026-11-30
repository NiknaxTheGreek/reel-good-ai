# Reel Good

**Your Personal AI Cinema Concierge**

[Launch Reel Good](https://reel-good-ai.vercel.app) · [Technical report](REPORT.md) · [Verification workflow](https://github.com/NiknaxTheGreek/reel-good-ai/actions/workflows/verify.yml)

Reel Good is a responsive movie discovery application designed to make choosing a film easier. Users can browse and search for movies, explore film details, create an account and manage personal favourites. The application combines factual movie information with artificial intelligence to help users find films that suit their interests, mood and available viewing time.

The project extends the [original Reel Good movie application](https://github.com/NiknaxTheGreek/flyrank-frontend-capstone/tree/fe14-production-release), developed during the Frontend AI Engineering programme. The original application was built using React, TypeScript and Vite, with OMDb providing movie information, Firebase handling authentication and saved favourites, and Google Gemini powering AI-assisted movie discovery.

## Target audience

Reel Good is designed for movie enthusiasts, casual viewers, couples, families and groups of friends who want to discover films suited to their preferences and viewing circumstances.

## Project motivation

Choosing a movie can be surprisingly time-consuming, particularly when multiple viewers have different preferences. Traditional movie search tools are useful for finding known titles but offer limited assistance with deciding what to watch.

Reel Good was developed to address this problem by combining AI-driven recommendations with verified movie information, individual preferences, group decision-making and personal viewing tastes.

## AI Movie Picker

Reel Good extends conventional movie discovery through a unified recommendation interface with three complementary modes.

| Mode | Description |
| --- | --- |
| **Watch Alone** | Finds movies suited to an individual's mood, interests, preferred genres and available viewing time. |
| **Watch Together** | Combines the preferences of multiple viewers and recommends films that accommodate shared interests and explain any compromises. |
| **For You** | Uses a signed-in user's saved favourites to identify recurring tastes and recommend new films with similar themes, genres or characteristics. |

Each mode returns a concise selection of films with spoiler-free explanations of why they are suitable. Movie identities and factual details are checked against OMDb, rather than relying on the language model for ratings, runtimes or other factual metadata. Users can explore recommended films and add them to their favourites.

## Development approach

The project was developed in four stages, from a clean application structure to a production-ready release.

### 1. Application consolidation

The movie catalogue, search, film details, authentication and favourites form the core application. Selected implementations from the original Reel Good application are adapted into a minimal React and TypeScript architecture, with responsive CSS and a consistent interface. Unrelated features are excluded to keep the product focused.

### 2. AI recommendation engine

The three modes share one recommendation engine and one results interface. Mode-specific inputs capture individual preferences, group preferences or saved films. Zod validates and bounds the input before the server sends it to Gemini.

The model interprets subjective preferences and generates structured film suggestions with spoiler-free reasoning. The server validates the response, checks movie titles and years against OMDb, removes duplicates and enforces factual constraints such as maximum runtime. Verified movie details and AI-generated explanations are displayed together in reusable movie cards.

The recommendation prompt focuses on movie discovery, respects user constraints, avoids spoilers and prohibits invented ratings, runtimes or streaming availability. For You uses only the relevant saved movie information, not account credentials or personal identifiers.

### 3. Testing, accessibility and deployment

Vitest and React Testing Library cover recommendation logic, components and failure states, while Playwright exercises critical user journeys. GitHub Actions automates type checking, testing and production builds. Lighthouse and axe assess mobile performance and accessibility, supplemented by automated keyboard-focus and responsive-layout checks.

The application uses labelled controls, visible focus, accessible loading and error feedback, and responsive layouts. Invalid requests, unavailable providers, empty favourites and unmatched recommendations are handled explicitly. API keys remain server-side, with request limits and timeouts to reduce abuse and prevent indefinite loading.

Vercel provides the production deployment, with runtime logs for monitoring and previous deployments available for rollback.

### 4. Documentation and release verification

The README records the product, architecture and setup. The [technical report](REPORT.md) consolidates testing evidence, measured performance and accessibility results, the deployment checklist, operational limitations and project reflection.

## Architecture

```mermaid
flowchart LR
    User --> UI["React + TypeScript"]
    UI --> API["Server-side API"]
    API --> AI["Google Gemini"]
    API --> OMDb["OMDb"]
    UI --> Firebase["Firebase Auth + Realtime Database"]
```

The frontend manages navigation, user interactions and presentation. The server-side API validates recommendation requests, coordinates Gemini and OMDb, and protects private provider credentials. Firebase manages authentication and user-scoped favourites.

## Technologies

| Technology | Purpose |
| --- | --- |
| React, TypeScript and CSS | Reusable, type-safe, accessible and responsive user interfaces. |
| Vite | Lightweight development server and production build tooling. |
| Node.js | Server-side API integration and request handling. |
| Google Gemini | Contextual reasoning and structured movie recommendations. |
| OMDb API | Factual movie information and recommendation verification. |
| Firebase | Authentication and persistent, user-specific favourites. |
| Zod | Runtime validation of request and response data. |
| Vitest, React Testing Library and Playwright | Automated component, integration and browser testing. |
| Lighthouse and axe | Performance and accessibility auditing. |
| GitHub Actions and Vercel | Continuous integration and production deployment. |

## Local setup

The application uses Node.js 24 and npm. Configure the provider credentials using the environment template and keep private keys out of version control.

```bash
npm ci
cp .env.example .env.local
npm run dev
```

Open `http://localhost:5173`. The Vite development middleware serves the same movie and recommendation handlers used by Vercel.

```bash
npm run typecheck
npm test
npm run build
```

For the full browser, coverage and Lighthouse verification, see the [GitHub Actions workflow](.github/workflows/verify.yml) and its downloadable evidence.

The server requires OMDb and Gemini API keys. Firebase web configuration enables authentication and favourites. The Firebase project requires email/password authentication, Realtime Database and user-scoped database rules.

## Limitations

Recommendations depend on the quality and availability of external services. OMDb does not provide reliable regional streaming availability, and AI explanations are subjective rather than guaranteed measures of personal taste. Personalised recommendations are limited by the user's saved favourites. Group recommendations balance stated preferences but cannot guarantee that every viewer will enjoy a film.

## Release evidence

The application is deployed on Vercel. On 30 November 2026 the project owner confirmed successful live use of all three AI modes. The configured production deployment was independently verified as READY. The automated verification of the deployed application code passed 23 unit/component tests and six desktop/mobile browser tests. Six of eight UI component/page files met the 50% line-coverage threshold (75% of files); overall source line coverage was 45.56%. The [final verification run](https://github.com/NiknaxTheGreek/reel-good-ai/actions/runs/46521159496) passed on 30 November 2026. Local mobile Lighthouse scores were:

| Route | Performance | Accessibility | Best practices | SEO |
| --- | ---: | ---: | ---: | ---: |
| Catalogue | 100 | 100 | 96 | 100 |
| AI Movie Picker | 100 | 100 | 100 | 100 |

Adding `public/robots.txt` between the baseline and final audits was followed by a measured SEO improvement from 91 to 100 on both routes. Automated axe checks reported zero violations in the tested states. These results do not establish full WCAG conformance or configured-production Lighthouse scores.

See the [technical report](REPORT.md) for evidence, test boundaries, deployment and rollback procedures, and reflection.
