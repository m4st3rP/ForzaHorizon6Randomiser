# Phase 3: Randomisation

## Task 09 — Compatible result combinations

**Issues:** #8. **Dependencies:** 02–03.

- [ ] Model relationships between cars and their manufacturer, year, decade and other supported derived values; also model race and stunt relationships.
- [ ] Generate compatible related values **per output position**, using eligible underlying records after filters are applied. Do not assume unrelated standalone categories have a relationship.
- [ ] Define a clear UI response for no eligible records and for combinations that cannot be satisfied. Keep locks explicit and never silently present incompatible values as compatible.

**Acceptance:** Seeded tests cover compatible combinations, filters, partial selections, locks and empty intersections.

## Task 10 — Automatic weighted rolls

**Issues:** #2. **Dependencies:** 09.

- [ ] Weight derived values by the number of currently eligible underlying records, including after relevant filters and constraints. Standalone list values remain equally likely.
- [ ] Use factorized selection: sample compatible groups without materializing their full Cartesian product. Weight each complete visible combination by its total eligible-record weight; standalone list options are equally weighted. Use the seeded generator throughout.

**Acceptance:** Tests verify weight calculations, zero/empty pools and deterministic seeded choices. Avoid flaky statistical tests.

## Task 11 — Unique complete combinations

**Issues:** #38. **Dependencies:** 09–10.

- [ ] Add a setting to allow duplicates or require unique **complete combinations** across output positions. Repeated individual category values are allowed.
- [ ] Enforce uniqueness against the full combination of selected category values, not individual categories. Factorized sampling is without replacement; if the pool is exhausted, return all available combinations and report the exact shortfall (requested minus returned), without arbitrary search-limit shortfalls.
- [ ] Define and test how locked results affect uniqueness and incompatibility; compare stable values rather than translated text.

**Acceptance:** Tests cover both modes, repeated individual values, insufficient pools, locks and deterministic seeded results.
