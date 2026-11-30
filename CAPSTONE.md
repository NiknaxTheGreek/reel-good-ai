# Capstone scope and acceptance plan

## M00 — baseline
- Dedicated repository, pinned A14 source snapshot; no prior branch history.
- Retain catalogue, details, favourites, authentication, validated APIs and regression tests.
- Verify baseline CI; document inherited versus new evidence. Scan tracked files for secrets; rotate previously exposed OMDb credential.
- Existing Vercel deployment remains unchanged until release verification.

## M01 — proposed design
Use one recommendation entry point with three accessible modes. Watch Alone accepts mood/preferences and optional genre/runtime. Watch Together accepts two to four participants' preferences, with shared hard constraints and a short explanation of compromises. For You requires sign-in, uses a bounded list of saved movie titles/genres, and handles an empty favourites list. No new database or account system.

Proposed AI flow: validated mode-specific input -> Gemini structured suggestions -> OMDb verification of title/identity and factual constraints -> accessible result cards with spoiler-free explanations. Unverified suggestions are not presented as verified; show honest partial/empty/error states. No claims of streaming availability. Keep manual catalogue search available. Limit provider calls and preserve server-only credentials.

Navigation: Movies, AI Movie Picker, Favourites, Account. Remove learning labs from the primary product experience; retire their code only alongside updated tests. No deployment switch until M04.

## M02 — implementation
Implement three modes, common result cards, input validation, provider limits and cancellation/retry as appropriate. Preserve catalogue and favourites flows.

## M03 — acceptance
Typecheck, build, passing unit/integration/browser tests; measure at least 50% component coverage; test all three modes, failure states and keyboard/mobile operation. Lighthouse mobile target 90+ (minimum 85), axe or WAVE and manual WCAG 2.1 AA checks, with a documented audit-driven improvement. Automated scans alone cannot certify full conformance.

## M04 — deployment
Use preview verification before production changes. Preserve existing production URL if feasible. Verify environment, Firebase authorization, live API flow, failure behaviour, monitoring and rollback. No credentials in Git.

## M05 — submission
Complete product README, one-paragraph brief, live and source URLs, verified test/audit evidence, deployment checklist and reflection written with the author's input.

Design details are proposed for review; no new modes are implemented by this document.
