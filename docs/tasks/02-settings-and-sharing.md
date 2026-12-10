# Phase 2: Settings, sharing and custom data

## Task 05 — Version and validate saved settings

**Issues:** #39. **Dependencies:** 01–04.

- [ ] Introduce a versioned settings schema with validation and explicit defaults.
- [ ] Migrate the current `randomizer-settings` local-storage value without discarding valid settings.
- [ ] Handle corrupted settings and unavailable storage without crashing or silently overwriting recoverable data.

**Acceptance:** Tests cover migration, invalid values and storage failure; valid existing settings survive.

## Task 06 — Settings and custom-data import/export

**Issues:** #39. **Dependencies:** 05; integrate custom data when task 07 is completed.

- [ ] Provide versioned JSON export and validated import for settings and custom categories.
- [ ] Explain before replacing local data. Reject invalid or unsupported files without losing existing settings.

**Acceptance:** Export/import round trips work; malformed and unsupported files show useful errors and do not modify current state.

## Task 07 — Custom category editor

**Issues:** #9, #16. **Dependencies:** 02, 05.

- [ ] Allow users to create, rename and delete named custom categories, and add, edit and delete values.
- [ ] Persist locally and integrate custom categories into selection, rolls and task 06 import/export. Do not modify bundled datasets.
- [ ] Validate empty and duplicate identifiers and handle deletion of a category referenced by settings or locks safely.

**Acceptance:** A custom category survives reload, participates in rolls and survives export/import; invalid edits are explained.

## Task 08 — Shareable configuration URLs

**Dependencies:** 05–07; integrate the final engine and settings from 09–18.

- [ ] Design a compact, versioned and validated URL format including seed, all roll-affecting settings, custom categories and values, and locked results.
- [ ] A valid shared URL takes precedence over local settings for the opened session. Define and explain when, if ever, the user saves shared settings locally; never silently destroy existing local settings.
- [ ] Handle malformed, unsupported and oversized links gracefully, without overwriting local data. Provide an alternative such as JSON export when a link is too large.
- [ ] Support legacy seed-only URLs where possible using current behaviour; old links may generate different results.
- [ ] Explain that URL contents are visible to recipients and that current bundled data is used, so results may change after a data update.

**Acceptance:** Round-trip tests reproduce a configuration in a browser with different local settings; invalid URLs preserve local state; tests cover legacy links, custom values, locks and URL size handling.
