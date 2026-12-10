# Phase 4: Feature issues

## Task 12 — Complete PR stunts

**Issues:** #41. **Dependencies:** 02, 09.

- [ ] Inspect existing PR-stunt CSV, definitions, controls and roll flow; complete what is missing rather than duplicating existing support.
- [ ] Make stunt name and type selectable and ensure they match per output position.

**Acceptance:** Users can enable and roll PR stunts; tests cover name/type compatibility and empty data.

## Task 13 — Touge class restriction

**Issues:** #15. **Dependencies:** 09.

- [ ] Inspect how Touge is represented in `static/data/races.csv`.
- [ ] Omit the car-class result for each Touge output because car class cannot be customised in that event. Preserve class for non-Touge outputs.
- [ ] Handle mixed output positions and locked results without implying a class was applied to Touge.

**Acceptance:** Tests cover Touge, non-Touge, mixed outputs and locks.

## Task 14 — Lap range controls

**Issues:** #18. **Dependencies:** 05, 09.

- [ ] Add minimum and maximum lap controls and roll within the inclusive range. Validate the range and persist it.
- [ ] Integrate with import/export and shareable URLs.

**Acceptance:** Tests cover range boundaries, invalid ranges, persistence and deterministic rolls.

## Task 15 — Pre-1950s decade

**Issues:** #35. **Dependencies:** 09.

- [ ] Group all eligible cars with years before 1950 into one `Pre-1950s` option, rather than individual earlier decades.
- [ ] Keep the option compatible with related years and cars.

**Acceptance:** Tests cover pre-1950 and later years, filtered pools and compatibility.

## Task 16 — Broad car categories

**Issues:** #22. **Dependencies:** 02, 09.

- [ ] Inspect `static/data/car_type_mapping.csv` and propose group names and mappings, including ambiguous or unmapped types.
- [ ] **Owner review gate:** obtain approval before changing the mapping.
- [ ] Implement the approved mapping and validate missing or duplicate mappings; document the outcome.

**Acceptance:** Owner approves the mapping, and tests catch invalid or missing mappings.

## Task 17 — Horizon Special placement

**Issues:** #40. **Dependencies:** 04.

- [ ] Keep Horizon Special in the Car group, as decided by the owner.
- [ ] Verify it still loads and rolls correctly; document the decision for issue review.

**Acceptance:** A test verifies its placement and operation; no move to Track is made.

## Task 18 — Responsive source list

**Issues:** #19. **Dependencies:** 04.

- [ ] Make the Cars By Source list adapt to available space and viewport size, scrolling when needed.
- [ ] Preserve selection behaviour and keyboard accessibility.

**Acceptance:** Component or end-to-end checks cover narrow and wide layouts and keyboard use.
