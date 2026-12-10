# Phase 7: Integration

## Task 25 — Final integration and documentation

**Dependencies:** 01–24, including owner approvals.

- [x] Verify issue coverage: #2, #8, #9, #15, #16, #18, #19, #22, #23, #24, #35, #38, #39, #40, #41 and #43, to the extent covered by the code and tests listed below. This is repository/test evidence, not confirmation of live deployment or owner acceptance.
- [x] Exercise migration, persistence, import/export, custom categories, URL sharing, seeded rolls, locks, compatibility, weighting, unique combinations and data updates in automated checks. E2E combines unique rolls, Touge and regular placeholders, locks, custom categories and shared-link restoration in a fresh context. Separate tests cover migration, transfer, updater fixtures, lap boundaries and PR-stunt compatibility; a live data update was not exercised together with the browser scenario.
- [x] Automated coverage checks English/German UI, Touge restrictions, PR stunts, responsive viewports and keyboard interaction. These are Chromium automation checks only, not manual accessibility or cross-browser review.
- [x] Run `pnpm run check` (0 errors, 0 warnings), `pnpm test` (116/116), `pnpm run test:e2e` (12/12), and `BASE_PATH='/ForzaHorizon6Randomiser' pnpm run build` (passed).
- [x] Update `README.md` with user instructions and limitations, including URL privacy, current-data dependence, and automated update maintenance.

### Evidence and limitations

- Automated source evidence includes `tests/app.spec.ts` and `tests/responsive.spec.ts` (browser scenarios), plus unit/component suites under `src/lib/` (including `update-cars.test.ts`, `randomizer.test.ts`, `selector.test.ts`, `settings.test.ts`, `persistence.test.ts`, `csv.test.ts`, `subtypes.test.ts` and `domain/`). The recorded outcomes above are from actual local runs; they are not claims of live-site execution.
- Broad category/icon treatment was approved by the owner. The automated checks exercise the integrated application, but do not by themselves establish that every listed issue is fully resolved; review the associated issue-specific changes and obtain owner approval before closing issues.
- The production build was checked with the GitHub Pages base path. GitHub Actions execution, repository Actions settings/token permissions, and a real GitHub Pages deployment were not verified.
- German UI is present, but German official in-game names have not been independently verified against authoritative sources. See the language/polish notes in Task 19 and README.
- Responsive viewport and keyboard behavior were automated in Chromium only; no manual visual/accessibility review or other-browser testing is claimed.

**Acceptance:** Local automated checks pass and remaining limitations are explicit. Do not claim live execution, close issues, or treat unverified translations as authoritative without the corresponding verification and owner approval.
