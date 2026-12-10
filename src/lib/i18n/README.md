# Localisation foundation

This module provides English (`en`) and German (`de`) presentation strings.
Stable category IDs, CSV dataset names, and original data values remain the
application identity; translate only when rendering. This avoids changing
saved selections, filters, or randomization inputs when a language changes.

## Integration API

- `t(key, language)` renders a UI string. Keys use stable `ui.*`, `category.*`,
  and `group.*` namespaces. Unknown German keys fall back to English, then to
  the key itself so missing work is visible.
- `translateDataValue(dataset, value, language)` translates values from
  `static/data/<dataset>.csv`; unknown values fall back unchanged. Do not write
  this display result back into state.
- `normalizeLanguage`, `getStoredLanguage`, and `setStoredLanguage` support a
  `language` localStorage preference. Storage is optional/injectable for SSR
  and tests. The consuming UI should load this preference and include the
  normalized locale in any shareable configuration when that feature is wired.
- `SUPPORTED_LANGUAGES` and `LANGUAGE_STORAGE_KEY` expose supported choices
  and the persistence key.

## Translation provenance and review

The source values covered here are inventoried from this project's bundled
`static/data/*.csv` files, including car types/mappings, season, weather, time
of day, tuning, rarity, camera, drivetrain, classes, track/race types and
subtypes, PR-stunt types, Horizon options, country names, and collection
labels. This documents the English project data only; it is not evidence that
the data itself is official game terminology.

The supplied research checked the official [Forza Horizon 5 car list](https://forza.net/fh5cars)
and [Forza Horizon 5 announcement FAQ](https://support.forza.net/hc/en-us/articles/4402249796243-Forza-Horizon-5-Announce-FAQ).
Those English-language FH5 sources do not verify German localized in-game
labels, and are not FH6 terminology references. No authoritative German game
glossary/source has been established for these translations. Accordingly, all
German data labels are **unverified editorial translations for owner review**;
none are claimed to be official German nomenclature. This applies especially
to stylized taxonomy and game terms such as “Kompaktsportler”,
“Horizon-Spezial”, “Horizon-Rennen”, “Scheunenfund”, and PR-stunt names.

Car model/manufacturer names, race names, PR-stunt names, and other proper
names are deliberately left in their source form. German labels exist for
generic race/stunt types and taxonomic option values, not the proper-name
records. A few source spellings/aliases are retained as input keys rather than
corrected, so localization does not mutate data identity.

Add reviewed translations by stable source value, never by translated label.
When an authoritative German source becomes available, record the exact URL,
the terminology it verifies, and review status here; do not extend its scope
to unrelated terms.
