# Phase 5: Language and polish

## Task 19 — English and German localisation

**Issues:** #23. **Dependencies:** 04–07; integrate later feature strings as they land.

- [ ] Add a persisted language setting and translation structure for controls, messages and displayed category and data values.
- [ ] Research German in-game names online, preferring official sources. Record source URLs and flag unverified names for owner review; do not present guesses as authoritative.
- [ ] Keep stable internal identities independent of translated text. Implement a clear fallback for missing translations and include language in shared configuration.

**Acceptance:** Both languages cover UI and bundled values where verified; tests cover fallback and show that switching language does not alter selections or roll identity.

## Task 20 — Spelling review

**Issues:** #43. **Dependencies:** 19.

- [x] Review UI text, bundled display data and documentation for spelling and consistency, including translated text.
- [ ] Preserve stable identifiers and existing saved settings when correcting display labels.

**Review notes:** Reviewed README and task documentation, translated UI strings, standalone option datasets, race/stunt labels, and car taxonomy. Corrected the visible `PR Stunts Choices` wording and the Horizon Special display label `Reasonably Prices Cars` to `Reasonably Priced Cars`; the raw bundled value remains unchanged and is only corrected at the display layer. `static/data/cars.csv` was not edited. Several race/stunt proper names and transliterations (including `Okishinaimura`, `Sekibe Kaijo`, `Fujo Shibazakura`, and `Tateyama Alpines`) could not be verified against an authoritative source; they were intentionally left unchanged. Race-list apparent misspellings such as `Stadum`, `Cirucit`, and `Brdige` were also left untouched because race names are data identities and their intended official spellings are unverified.

**Acceptance:** Corrections are reviewed alongside translations; tests cover any affected identifiers or migrations.

## Task 21 — Original SVG icon

**Issues:** #24. **Dependencies:** 04.

- [ ] Create a fitting original SVG icon without relying on copyrighted game branding and integrate it as the app favicon.
- [ ] **Owner review gate:** present the design for approval.

**Acceptance:** The SVG renders correctly as a favicon and is approved by the owner.
