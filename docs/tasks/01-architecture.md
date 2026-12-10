# Phase 1: Baseline and architecture

## Task 01 — Establish a baseline

**Dependencies:** None.

- [ ] Run `pnpm run check`, `pnpm test`, `pnpm run test:e2e` and `pnpm run build`; document existing failures separately from regressions.
- [ ] Add targeted regression coverage for data loading, source filtering, seeded rolls, locks and multiple outputs. Verify behaviour against the existing implementation before changing it.

**Acceptance:** Baseline behaviour and failures are reproducible; tests do not assert unverified assumptions about desired future behaviour.

## Task 02 — Extract data loading and option derivation

**Dependencies:** 01.

- [ ] Move CSV loading, filtering and option derivation out of `src/routes/+page.svelte` into typed, testable modules.
- [ ] Replace internal `value||details` display strings with structured values. Keep display formatting in the presentation layer.
- [ ] Handle empty or malformed input deliberately without silently corrupting data.

**Acceptance:** Existing UI behaviour is preserved; tests cover filtering, empty data and malformed input.

## Task 03 — Extract the randomisation engine

**Dependencies:** 02.

- [ ] Extract seeded selection and result construction into a pure module with explicit data, settings and seed inputs.
- [ ] Keep presentation and Svelte-specific state out of the engine. Preserve existing behaviour until later tasks deliberately change it.

**Acceptance:** Identical inputs produce identical results; regression tests cover rolls and locks.

## Task 04 — Split the page into components

**Dependencies:** 02–03.

- [ ] Extract category controls, source filters, result cards and common controls from `src/routes/+page.svelte`.
- [ ] Keep application orchestration separate from domain logic; avoid unnecessary visual changes.

**Acceptance:** Existing functionality works and regression tests pass. Components remain accessible.
