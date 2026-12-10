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

Research checked 10 December 2026. The sources below are official FH6
**German web copy**, not a captured German in-game glossary. They support only
the terms listed, not every nearby translation. Where needed, the English
counterpart establishes the mapping:

| Project value | German used | Evidence and scope |
| --- | --- | --- |
| Horizon Play; Horizon Racing; Horizon Drift; Spec Racing | Horizon-Play; Horizon-Rennen; Horizon-Drift; Talentrennen | [German Series 6](https://forza.net/de-DE/news/forza-horizon-6-series-6) and [English Series 6](https://forza.net/news/forza-horizon-6-series-6) describe the same Edamame and car additions. The [German overview](https://forza.net/de-DE/forzahorizon6) also says “Werksrennen-Meisterschaften”; terminology is inconsistent, and the exact in-game label remains unverified. |
| Hide & Seek; The Eliminator | Versteckspiel; Eliminator | [German FH6 overview](https://forza.net/de-DE/forzahorizon6) names both modes; exact menu labels are unverified. |
| Road; Street | Streckenrennen; Straßenrennen | [German Series 7](https://forza.net/de-DE/news/forza-horizon-6-series-7) identifies the Edo and Shuto events respectively; the [official English patch notes](https://store.steampowered.com/news/app/2483190/view/702157662356245143) identify them as Road and Street. Applied to the app's race-type choices; not verified as standalone menu labels. |
| Speed Trap; Speed Zone; Danger Sign; Drift Zone; Trailblazer | Blitzer; Blitzerzone; Gefahrenschild; Drift-Zone; Trailblazer | [German Series 7](https://forza.net/de-DE/news/forza-horizon-6-series-7) lists the German PR-stunt names; [English starting guide](https://forza.net/news/forza-horizon-6-first-drive) provides Speed Trap and Speed Zone context. Singular forms follow the listed plurals. |
| Collection Journal; Autoshow; Wheelspin | Sammeljournal; Autoshow; Wheelspin | [German Series 5](https://forza.net/de-DE/news/forza-horizon-6-series-5); [English starting guide](https://forza.net/news/forza-horizon-6-first-drive) supplies Collection Journal. The German article distinguishes Wheelspins from super variants; “Superlos” was misleading. |
| Treasure Cars; Aftermarket | Schatzautos; Aftermarket | [German Series 6](https://forza.net/de-DE/news/forza-horizon-6-series-6) and [German FH6 overview](https://forza.net/de-DE/news/forza-horizon-6-pre-order-ps5); [English Series 6](https://forza.net/news/forza-horizon-6-series-6) calls the same Citroën a Treasure Car. |
| Rear-Wheel Drive; Stock | Heckantrieb; Serie | [German Series 5](https://forza.net/de-DE/news/forza-horizon-6-series-5) explicitly uses Heckantrieb and “Serienversion”; “Serie” is an editorial shortening. |

Other German labels, including Dirt and Cross Country, car types and Horizon
Special themes, rarity, cameras, weather, tuning, and the remaining Horizon
Play modes, are **editorial translations, not verified in-game terminology**.
In particular “Ungewöhnliche Alltagsautos”, “Kompaktsportler”, “Rennstreckenautos”
and “Scheunenfund” need review against the German game. Classic and Retro are
kept distinct. Proper names and class identifiers stay unchanged. Seasonal is
rendered “Saisonbelohnung” as an editorial description, not a guarantee of
current availability. The German locale URL of the official
[FH6 car list](https://forza.net/de-DE/fh6cars) currently serves English data;
it does not establish localized category names. FH5 sources examined previously
were English only, so no FH5 German terms are asserted here.

The [English FH6 starting guide](https://forza.net/news/forza-horizon-6-first-drive)
and its [official German Steam announcement](https://steamcommunity.com/app/2483190/announcements/?l=german)
identify the same starting events. They support these display-name mappings:
Shirakawa Circuit → Shirakawa-Rundkurs, Airfield Trail → Flugplatz-Strecke,
Wind Farm Cross-Country → Windpark-Querfeldein, River Split → Flussgabel and
Highway View → Highway-Ansicht. The English CSV uses a hyphen in
`Wind Farm Cross-Country`; the guide omits it. The German article has a space
before the hyphen in “Shirakawa -Rundkurs”; the display uses the normal
hyphenated spelling. The sources are web copy, not a complete in-game glossary.

Other race and PR-stunt names without verified translations, as well as car
model and manufacturer names, currently fall back to their source form rather
than inventing labels that may not match the game. A few source
spellings/aliases are retained as input keys rather than corrected, so
localization does not mutate data identity. Race type and subtype lookups
ignore surrounding CSV padding for display only.

Add reviewed translations by stable source value, never by translated label.
Record exact sources and the terminology they verify here; do not extend their
scope to unrelated terms or treat official web copy as proof of in-game labels.
