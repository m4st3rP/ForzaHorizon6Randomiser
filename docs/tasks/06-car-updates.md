# Phase 6: Automatic car-list updates

## Task 22 — Harden the updater

**Dependencies:** 01–02. Existing entry point: `scripts/update-cars.ts`.

- [ ] Validate HTTP success, expected table and headers, required fields and row counts before writing. Reject empty, malformed or suspiciously incomplete data.
- [ ] Ensure validation and writing failures cannot leave the car list and data date in an inconsistent state; retain the old files on failure.
- [ ] Produce stable output and avoid changes when the source data has not changed. Do not create daily date-only changes merely because a check ran.
- [ ] Add offline fixture-based tests for successful, unchanged, broken-layout, HTTP-error and suspiciously incomplete responses.

**Acceptance:** Invalid input leaves existing data unchanged; repeated identical input results in no diff. Document the source and validation rules.

## Task 23 — Scheduled update workflow

**Dependencies:** 22.

- [ ] Add a GitHub Actions workflow scheduled daily and available through `workflow_dispatch`.
- [ ] Run the hardened updater and commit validated changes automatically only when there is a meaningful diff. Scope permissions and committed paths to the minimum needed.
- [ ] Make failures visible and prevent overlapping runs from producing conflicting updates.

**Acceptance:** Changed data is committed automatically; unchanged data produces no commit; failed validation publishes nothing. Document required repository permissions.

## Task 24 — Deploy automated updates

**Dependencies:** 23.

- [ ] Explicitly arrange for successful automated updates to build and deploy to GitHub Pages. A push using the default `GITHUB_TOKEN` generally does not trigger a separate push workflow; do not rely on that trigger.
- [ ] Do not deploy on validation failure. Reuse existing deployment configuration where practical and preserve the configured base path.
- [ ] Document manual runs, deployment permissions and failure recovery.

**Acceptance:** A successful changed-data run leads to a Pages deployment; unchanged or invalid data does not trigger an unintended deployment. Verify the workflow design and, where repository permissions allow, an actual run.
