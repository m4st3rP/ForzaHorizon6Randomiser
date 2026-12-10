# Implementation tasks

These tasks are intended for GPT-6 Luna. Implement them in order, in small, reviewable changes. Do not start a task until its dependencies are complete; run the applicable checks after every task and record any pre-existing failures. Preserve working behaviour unless a task explicitly changes it.

## Plan

1. [Baseline and architecture](01-architecture.md) — tasks 01–04.
2. [Settings, sharing and custom data](02-settings-and-sharing.md) — tasks 05–08.
3. [Randomisation](03-randomisation.md) — tasks 09–11.
4. [Feature issues](04-features.md) — tasks 12–18.
5. [Language and polish](05-language-and-polish.md) — tasks 19–21.
6. [Automated car updates](06-car-updates.md) — tasks 22–24.
7. [Integration and release](07-integration.md) — task 25.

The sequence is a dependency order, not a requirement for one large release. Keep the SvelteKit site static; do not introduce a backend. Preserve the existing local settings where possible and do not rewrite the whole application in one step.

## Global decisions

- The source of truth for built-in content remains the bundled datasets. Users can create local custom category lists, but do not edit built-in datasets through the app.
- Related results are compatible **by output position**. Derive related values from eligible underlying records; apply automatic weights based on the number of eligible records. Standalone values are equally weighted.
- Uniqueness applies to a **complete result combination**, not each individual category value. If fewer combinations are available than requested, return those available and explain why.
- Omit the car-class result for a Touge output. Group all years before 1950 into one Pre-1950s decade.
- Keep Horizon Special in the Car group. Propose broad car-category mappings and an original SVG icon for owner review.
- English and German must cover UI and displayed data values. Research German game names using reliable online sources; record sources and flag unverified names for owner review.
- Shareable URLs contain the seed, relevant settings, custom category values and locked results. Opening a link takes precedence over local settings for that session. Links use current bundled data, so results can change after a data update. Old seed-only links may yield different results under the new engine.
- Check the official car list daily and support manual runs. Automatically publish validated changes; do not require a pull request.

## Definition of done

For each task, add or update appropriate unit, component or end-to-end tests, and document user-visible behaviour. Run relevant checks; at integration run `pnpm run check`, `pnpm test`, `pnpm run test:e2e`, and `pnpm run build`. Report failures and anything requiring owner review. Never close a GitHub issue merely because a partial task is done.
