# Reel Good — Technical Report

**Frontend AI Engineering capstone | Nicholas Perikli | 1 December 2026**

[Live application](https://reel-good-ai.vercel.app) · [Source repository](https://github.com/NiknaxTheGreek/reel-good-ai) · [Final automated verification evidence](https://github.com/NiknaxTheGreek/reel-good-ai/actions/runs/46521159496)

## 1. Purpose and delivered product

Reel Good helps people choose films rather than simply search by title. The responsive catalogue, search, details, account and favourites support three distinct AI decision-support modes. The application extends the previous movie discovery implementation while keeping this repository focused on the delivered product.

| Mode | Input | Output |
| --- | --- | --- |
| Watch Alone | Individual mood, genre and available time | A shortlist with tailored, spoiler-free explanations |
| Watch Together | Preferences from two to four viewers | A shared shortlist with reasoning about compatibility and compromises |
| For You | Saved favourites from the signed-in account | New suggestions informed by recurring tastes, excluding saved titles |

AI adds contextual interpretation, preference reconciliation and personalised reasoning, rather than a generic chatbot interface. The owner confirmed all three modes work in the configured live application on 30 November 2026. This is manual acceptance evidence, not an independently recorded end-to-end test trace.

## 2. Implementation and design rationale

The four development stages were application consolidation, AI recommendation integration, verification/deployment, and documentation/release. React 18, TypeScript, Vite and CSS provide the UI. The catalogue, details and results share reusable movie cards. React Router handles navigation; Firebase Auth and Realtime Database provide account state and UID-scoped favourites.

The Node.js server exposes two handlers: GET /api/movies for OMDb catalogue/search/details and POST /api/recommend for the shared recommendation engine. Zod validates bounded mode-specific inputs. Gemini generates structured candidate titles, years and reasons; the server checks candidates against OMDb, normalises titles, checks year and applicable runtime/genre constraints, removes duplicates and excludes existing favourites for personalisation. The model is not treated as a factual movie database. The result contains verified metadata plus the model's subjective explanation. A maximum of five recommendations and twenty saved inputs bound processing. The default model is gemini-3.5-flash-lite and can be overridden with GEMINI_MODEL.

The frontend never receives the private OMDb or Gemini API keys. Firebase web configuration is intentionally client-side; database authorization relies on authenticated UID-scoped rules, not secrecy of that configuration. Personalisation transmits relevant favourite metadata rather than credentials or account identifiers. The API validates input but does not independently authenticate personalisation requests; client sign-in is a UX gate and database access is enforced by Firebase. In-memory request limits (recommendation 12/minute, movie lookup 60/minute) and bounded provider timeouts mitigate misuse and hanging requests, but are per-instance rather than distributed. Structured errors and empty-result states communicate provider failures rather than inventing results.

## 3. Verification and evidence

Automated evidence: [final successful workflow run 46521159496](https://github.com/NiknaxTheGreek/reel-good-ai/actions/runs/46521159496), verified commit [d283d7e](https://github.com/NiknaxTheGreek/reel-good-ai/commit/d283d7ec60e4f26a951a5c9d81509c9d4dd3cdea), completed 30 November 2026 (UTC). Download the `verification-evidence` artifact (ID 15426498985) from that run for coverage summary, Lighthouse JSON and browser results while artifacts remain available. The [baseline workflow run](https://github.com/NiknaxTheGreek/reel-good-ai/actions/runs/46502503639) provides the pre-improvement comparison.

| Check | Result | Scope |
| --- | --- | --- |
| TypeScript / production build | Pass | npm typecheck and build |
| Vitest | 23/23 passed; 5 suites | Server logic, UI and personalisation |
| Playwright | 6/6 passed | Three journeys each on desktop and mobile Chromium |
| UI file coverage | 6/8 = 75% | Component/page files with at least 50% line coverage |
| Overall source line coverage | 45.56% | All instrumented source files; not 75% |
| axe | Zero violations | Tested catalogue, details, picker, guard and provider-error states |
| Keyboard and layout | Pass | Skip link, focus transfer and no horizontal overflow in tested states |
| Live acceptance | Owner confirmed all three modes | 30 November 2026; manual confirmation, not automated provider tests |

The browser suite mocks OMDb and recommendation responses for repeatability. It checks search/details, solo/group results, the unauthenticated personalisation guard, keyboard navigation and provider-error recovery. Personalisation has component-level tests. It does not replace a live signed-in browser test.

### Recorded test output

The following extracts are from the successful CI job [142209986581](https://github.com/NiknaxTheGreek/reel-good-ai/actions/runs/46521159496/job/142209986581). Timestamps and terminal colours are omitted; the coverage line is shortened to its aggregate fields.

```text
Test Files  5 passed (5)
Tests  23 passed (23)
COMPONENT_COVERAGE {"files":8,"atLeast50PercentLineCoverage":6,"percent":75,"overall":45.56}
6 passed (7.7s)
LIGHTHOUSE_MOBILE home {"performance":100,"accessibility":100,"best-practices":96,"seo":100}
LIGHTHOUSE_MOBILE picker {"performance":100,"accessibility":100,"best-practices":100,"seo":100}
```

The [browser test source](e2e/product.spec.ts) asserts an empty axe violations array for WCAG 2.0/2.1 A and AA tags and checks horizontal overflow. All six browser tests passed, including those assertions. This establishes zero detected violations in the tested states, not full manual WCAG conformance. The provider-error test uses a mocked HTTP 503 with the message `Provider unavailable` and asserts that the message appears in an alert. The signed-in live modes were confirmed separately by the project owner.

### Coverage breakdown

| UI file | Line coverage |
| --- | ---: |
| FavoriteButton | 64.58% |
| MovieCard | 97.05% |
| MoviePoster | 59.25% |
| AccountPage | 24.48% |
| CatalogPage | 100% |
| FavoritesPage | 0% |
| MovieDetailsPage | 100% |
| PickerPage | 93.05% |

The component-file gate exceeds the 50% target; account and favourites are the main gaps. CI installs pinned audit dependencies separately from the application lockfile.

### Mobile Lighthouse

| Route | Performance | Accessibility | Best practices | SEO |
| --- | ---: | ---: | ---: | ---: |
| Catalogue (/) | 100 | 100 | 96 | 100 |
| Picker (/pick-a-movie) | 100 | 100 | 100 | 100 |

Scores are from the local production build with providers unconfigured, not the configured production site. The performance gate is 85 and the accessibility gate is 90. WCAG 2.0/2.1 A and AA axe tags were applied in tested states; zero automated violations and Lighthouse scores do not prove full WCAG AA compliance. Full manual screen-reader review and live-provider performance testing remain outside the recorded evidence.

### Audit-led refinement

Both pages met the performance and accessibility budgets but initially scored 91 for SEO. Inspection of the source tree showed no explicit `robots.txt`. Commit `d283d7e` added `public/robots.txt` to supply a crawler policy for public pages, with account and favourites paths excluded from crawling. The final CI audit measured the following before/after results:

| Route | Baseline SEO | Final SEO | Change |
| --- | ---: | ---: | ---: |
| Catalogue | 91 | 100 | +9 points |
| AI Movie Picker | 91 | 100 | +9 points |

Performance, accessibility and best-practices scores remained unchanged. The crawler-policy addition was the only application asset change between the two audited commits; documentation was also updated. This is measured evidence of improvement following the change, not proof of the exact original Lighthouse diagnostic from aggregate scores alone. The account and favourites pages rely on application/database controls for access protection, not robots.txt.

## 4. Deployment and operations

Production is hosted on Vercel at [reel-good-ai.vercel.app](https://reel-good-ai.vercel.app). The configured deployment was verified READY on 30 November 2026. The latest documentation revision [55f6cc6](https://github.com/NiknaxTheGreek/reel-good-ai/commit/55f6cc677955caf1d25999e5ef1cf96860e13776) was also verified READY on 1 December 2026 in [Vercel](https://vercel.com/niknaxthegreek/reel-good-ai/F2NRsNrNVuQ6GZCThg5gEELfwAxh). Application code is unchanged from the audited revision d283d7e.

### Deployment checklist and acceptance

| Release item | Status | Evidence |
| --- | --- | --- |
| Public production URL accessible | Accepted | Owner confirmation, 1 December 2026 |
| All three AI modes functional | Accepted | Owner confirmation, 30 November and 1 December 2026 |
| Standalone repository and lockfile | Complete | Public repository; npm ci in CI |
| Seven production environment variables | Configured | Names and scope verified; values not inspected |
| Git-linked production build | READY | Vercel deployment records |
| Automated tests and component coverage | Passed | CI run 46521159496; 23 unit/component and six browser tests; 75% UI-file criterion |
| Performance thresholds | Passed | Local mobile Lighthouse performance 100 on both routes |
| Automated accessibility | Passed within tested scope | Lighthouse accessibility 100; zero detected axe violations in audited states |
| Safe failure and recovery | Implemented | Error handling, provider-error test and examples below |
| Rollback | Documented | Procedure below; not exercised |
| Runtime monitoring | Available | Vercel runtime logs; external monitoring not independently verified |
| Full manual WCAG 2.1 AA and configured-production Lighthouse audit | Not independently verified | Recorded limitation |

**Release acceptance:** Nicholas Perikli (project owner), 1 December 2026. The owner confirmed that the public application is accessible and all three AI modes work, and explicitly approved recording the deployment sign-off. Production functionality is accepted subject to the documented testing limitations. This is owner acceptance, not independent accessibility certification or assessor approval.

This checklist is reconstructed from the supplied capstone requirements; the exact FE-11 template was not available for inspection.

The scoped runtime-log query for error/fatal levels over the preceding 30 minutes returned no rows for the verified deployment; this is a limited observation, not proof that no errors occurred.

### Reproduce or deploy

Use Node.js 24, npm ci, and the .env.example template. Configure OMDB_API_KEY and GEMINI_API_KEY on the server, and the five VITE_FIREBASE_* web configuration variables. Enable Firebase email/password authentication and Realtime Database with the supplied UID-scoped rules, and authorize the production domain. Run npm run typecheck, npm test and npm run build. Run the Verify Reel Good GitHub Actions workflow for full checks. Import the repository as a Vite project on Vercel and configure variables directly in its dashboard, then deploy. Never commit private provider keys or test passwords.

For changes, review CI evidence and test a preview with appropriately scoped credentials before accepting a production release. The current Git integration builds main automatically; a Vercel enforced deployment check has not been verified. Production credentials are configured only for production.

### Safe failure and user-visible states

The following examples are implemented in [PickerPage.tsx](src/pages/PickerPage.tsx) and [recommend.mjs](api/recommend.mjs). They describe actual UI/API messages, not claims that every failure was manually triggered in production.

| Scenario | Message or state | Safe behaviour |
| --- | --- | --- |
| Missing preferences or invalid runtime | “Describe what you want to watch.” / “Enter a maximum runtime between 30 and 300 minutes.” | Client validation prevents the invalid request; the API also validates inputs. |
| AI provider unavailable (HTTP 502) | “The AI recommendation service is unavailable. Try again.” | No invented fallback recommendations; the UI exposes an alert and Retry recommendations button. |
| Provider quota exceeded (HTTP 429) | “AI quota is temporarily unavailable. Try again later.” | Returns retry guidance and Retry-After header; per-instance limits also bound calls. |
| Missing provider configuration (HTTP 503) | “Movie recommendations are not configured on this deployment.” | No AI request is attempted; the user receives an explicit error. |
| Candidate cannot be verified or fails constraints | “Some suggestions could not be verified or did not meet your constraints.” | Only verified, constraint-matching films are displayed. |
| Empty suggestion list | “No verified matches. Try broadening your preferences.” | No fabricated film cards; user can adjust preferences. |
| Personalisation without sign-in | “Sign in to receive recommendations from your saved favourites.” | No personalisation submission; provides a sign-in link. |
| No saved favourites | “Save at least one movie to get personalised recommendations.” | Provides a Browse movies link. |
| Request in progress or cancelled | “Generating recommendations and checking movie details…” / “Request cancelled. You can try again.” | Status feedback, disabled submit and cancellation; stale requests cannot overwrite newer results. |

Provider operations are bounded by a 40-second recommendation deadline and nine-second per-film OMDb verification timeout. Loading and non-error notices use status roles; error messages use alert roles. The UI clears obsolete results when switching modes and clears personalisation results when account identity changes. Provider failure, validation and filtering are exercised through automated tests; not every listed failure state has a separate recorded browser audit.

### Rollback and recovery

If a release regresses, open the new project's Vercel Deployments page, identify the last known-good configured production deployment by commit and smoke-test evidence, and use the dashboard's rollback action. Confirm the stable domain, movie search, all three modes, sign-in and favourites. Revert the offending Git commit before resuming normal deployment. Do not roll back Firebase user data as part of an application rollback. If the issue is a provider key or quota, correct the configuration rather than repeatedly redeploying. Inspect runtime logs for provider failures without recording secrets. The earlier unconfigured deployment is not a valid functional rollback target.

## 5. Reflection and limitations

### What was hardest and why?

The most challenging aspect was integrating AI-generated recommendations with verified movie information while maintaining reliable application behaviour. Unlike conventional software logic, AI responses are probabilistic and require validation, factual verification and appropriate error handling.

### What would I do differently next time?

I would introduce automated testing, accessibility auditing and live deployment verification earlier in the development process. This would identify potential problems sooner and reduce the amount of verification required towards the end of the project.

### What surprised me?

The most surprising lesson was how much of a reliable AI-powered application depends on conventional software engineering rather than the language model itself. Input validation, API integration, state management, accessibility, error handling and deployment reliability are equally important to delivering a useful product.

### Limitations and future work

The main trade-offs are external provider availability and quotas, subjective taste, sparse favourites, compromises between viewers and limited coverage of account and favourites pages. Runtime throttling is local to an instance. The app does not promise regional streaming availability or perfect recommendations. Future improvements include distributed abuse controls, richer account/favourites tests, real-provider smoke tests using securely managed test accounts, an independent configured-production audit and broader assistive-technology testing.

## 6. Conclusion

The submitted application delivers a focused movie discovery experience with three useful AI recommendation modes, a production deployment and reproducible automated verification. The evidence above identifies both demonstrated functionality and remaining validation limits, rather than claiming that every production or accessibility scenario has been exhaustively tested.
