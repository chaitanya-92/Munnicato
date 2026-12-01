# Munnicato product quality audit — 2026-12-01

## Product direction
One coherent practice loop: choose a level and goal, learn, retrieve, apply in conversation, record, review, correct, repeat. Keep learning completion separate from validated language proficiency. No guaranteed fluency date.

## Evidence
- Dunlosky et al. (2013), effective learning techniques: https://doi.org/10.1177/1529100612453266 — supports retrieval and distributed practice.
- Distributed practice and L2 fluency: https://www.cambridge.org/core/journals/studies-in-second-language-acquisition/article/effects-of-distributed-practice-on-second-language-fluency-development/4F6787916C198376CAD222934D3B37E4 — task repetition and spacing; avoid implying a universal optimal interval.
- WCAG 2.2: https://www.w3.org/TR/WCAG22/ — keyboard access, visible focus, status announcements, reduced motion, target sizes.
- Core Web Vitals: https://web.dev/articles/optimize-inp/ and https://web.dev/articles/optimize-cls/ — responsive interaction and layout stability.

## Implemented in audit batches
- Bounded metadata GETs with retryable errors and in-flight deduplication; media upload and writes are excluded from short deadlines.
- Prevent practice mutations before saved progress loads; no false saved status.
- Prefer communication-relevant daily vocabulary; show the primary meaning first and offer optional active recall.
- Add arrow/Home/End navigation for ARIA tablists.
- Repair navigation-preview coverage, outdated navigation assertions and invalid browser-test syntax.
- Use locked CI installs and avoid repeated builds; formatting that writes commits is manual.

## Release gates (not yet certified)
1. Unit tests, production build and browser smoke pass on the same commit.
2. Onboarding/profile: sign in, set level/goals, optional placement, first task, resume after reload.
3. Learning: practice all daily tasks, quiz feedback, progress persistence, revision and day advancement.
4. Media: permission denial, recording start/stop, local preview, transcription consent, upload failure and retry, library playback/edit/delete. Test real OAuth and Drive with an authorized account; fake media tests are insufficient.
5. Layout: desktop 1440×900, 1525×765, 1366×768 and mobile 390×844. Measure actual overflow, focus visibility, tab alignment and keyboard interactions; never hide required content to pass a test.
6. Content: audit every lesson for meaningful examples, source attribution, difficulty and usable practice. Add spaced review by demonstrated recall, not just completion.
7. Performance: measure real LCP, INP, CLS and request counts; use results to prioritize optimization.
8. Privacy: audit consent, token lifecycle, account isolation, storage and deletion, and avoid sensitive production data in tests.

## Known blockers
Vercel build-rate limit reported by commit checks; no live deployment or production end-to-end certification implied. Prior CI had 182/184 unit tests passing, plus a malformed Playwright spec. First audit batch had 185/187 passing; remaining failures concerned references metadata and an outdated Speaking Topics assertion. Re-run verification after repairs.
