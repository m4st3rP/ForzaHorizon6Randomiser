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
| Horizon Play; Horizon Racing; Horizon Drift; Spec Racing | Horizon-Play; Horizon-Rennen; Horizon-Drift; Talentrennen | [German Series 6](https://forza.net/de-DE/news/forza-horizon-6-series-6) and [English Series 6](https://forza.net/news/forza-horizon-6-series-6) describe the same Edamame and car additions. The owner confirmed `Talentrennen` against the German FH6 client on 20 December 2026. |
| Hide & Seek; The Eliminator | Versteckspiel; Der Eliminator | [German FH6 overview](https://forza.net/de-DE/forzahorizon6) names both modes; the owner confirmed `Der Eliminator` on 20 December 2026. |
| Touge Showdown; Custom Racing; Custom Drift | Touge-Showdown; Individuelles Rennen; Individueller Drift | Confirmed by the owner against the German FH6 client on 20 December 2026. `Series Champions Leaderboards` was removed from the randomiser pool as it is not a playable race category. |
| Road; Street; Drag; Circuit | Streckenrennen; Straßenrennen; Drag-Rennen; Rundkurs | [German Series 7](https://forza.net/de-DE/news/forza-horizon-6-series-7) identifies Road/Street events; the owner confirmed `Drag-Rennen` and `Rundkurs` on 20 December 2026. |
| Speed Trap; Speed Zone; Danger Sign; Drift Zone; Trailblazer | Blitzer; Blitzerzone; Gefahrenschild; Drift-Zone; Trailblazer | [German Series 7](https://forza.net/de-DE/news/forza-horizon-6-series-7) lists the German PR-stunt names; [English starting guide](https://forza.net/news/forza-horizon-6-first-drive) provides Speed Trap and Speed Zone context. Singular forms follow the listed plurals. |
| Collection Journal; Autoshow; Wheelspin | Sammeljournal; Autoshow; Wheelspin | [German Series 5](https://forza.net/de-DE/news/forza-horizon-6-series-5); [English starting guide](https://forza.net/news/forza-horizon-6-first-drive) supplies Collection Journal. The German article distinguishes Wheelspins from super variants; “Superlos” was misleading. |
| Car Pass; Welcome Pack; Time Attack Car Pack; Italian Passion Car Pack | Autopass; Willkommenspaket; Time-Attack-Autopaket; Italienische-Leidenschaft-Autopaket | Verified on official German Xbox / Microsoft Store and Steam FH6 product listings (checked 20 December 2026). |
| Treasure Cars; Aftermarket | Schatzautos; Aftermarket | [German Series 6](https://forza.net/de-DE/news/forza-horizon-6-series-6) and [German FH6 overview](https://forza.net/de-DE/news/forza-horizon-6-pre-order-ps5); [English Series 6](https://forza.net/news/forza-horizon-6-series-6) calls the same Citroën a Treasure Car. |
| Rear-Wheel Drive; Stock | Heckantrieb; Serie | [German Series 5](https://forza.net/de-DE/news/forza-horizon-6-series-5) explicitly uses Heckantrieb and “Serienversion”; “Serie” is an editorial shortening. |

Other German labels not supported by the screenshots below or the cited web
sources, including Horizon Special themes, cameras, weather, tuning, and the
remaining Horizon Play modes, are **editorial translations, not verified
in-game terminology**. Seasonal is
rendered “Saisonbelohnung” as an editorial description, not a guarantee of
current availability. The German locale URL of the official
[FH6 car list](https://forza.net/de-DE/fh6cars) currently serves English data;
it does not establish localized category names. FH5 sources examined previously
were English only, so no FH5 German terms are asserted here.

## In-game screenshot evidence

The user supplied German in-game screenshots on 11 December 2026 in the local
`pictures/` folder. That folder is user-provided and is not required by the app.
The images `Forza Horizon 6_2026.12.11-17.33.png` through
`17.33_4.png` show the vehicle-type, drivetrain and rarity filters. Their
visible labels include “Klassische Racer”, “Eklektisches Lokales”, “Hot
Hatch”, “Retro-Hot-Hatch”, “Track Toys”, “Offroad”, “Scheunenfund” and
“Schatzauto”. Vehicle-type translations were updated where the English source
value could be matched reliably; the legacy `Electic Domestics` spelling is
treated as an alias of `Eclectic Domestics`. Group labels such as the app's
broader car categories remain project-defined.
The owner also confirmed `Eclectics` → “Eklektisches Lokales” and
`Utility Heroes` → “SUV-Heldenfahrzeuge”. The latter shares its German display
label with `Sports Utility Heroes`; the English identifiers remain distinct.

The images `Forza Horizon 6_2026.12.11-17.34.png` through `17.34_3.png`
show road races, `17.34_4.png` through `17.34_6.png` show dirt races,
`17.35.png` through `17.35_2.png` show cross-country races, and
`17.35_3.png` through `17.35_5.png` show Touge and street races. These
screenshots support the race-name mappings in `dataTranslations.track`,
including “Tokio-Gleissprint”, “Taiyaki-Grip-Rennen”, “Der Titan” and
“Daikoku-Verfolgung”, as well as “Dirt-Rennen” and “Querfeldeinrennen”.
Some English source names contain typos, such as `Rainbow Brdige Descent`;
the screenshot-correct German name is display-only, so existing identifiers
remain unchanged. The following entries have truncated screenshot labels; their
full forms are **inferred**, not fully visible, from the English event and
other names in the same screenshots: `Horizon Festival Drag Strip`,
`Irokawa Space Center Drag Strip`, `Kawazu Nanadaru Scramble`,
`Snow Forest Cross-Country Circuit`, `Tateyama Alpines Cross-Country` and
`Legend Island Cross-Country Cirucit`. Any name that cannot be matched with
reasonable confidence remains untranslated. The owner confirmed that
`Cherry Field Trail` corresponds to the visible “Teppich-Phlox-Strecke”.
The screenshots do not show PR-stunt names.

The same screenshots show the previously missing `Edamame Circuit`,
`Edo Circuit`, `Yukimi Circuit` and `Shuto Charge`. Their English names are
corroborated by the official [Horizon Meets](https://forza.net/news/forza-horizon-6-series-6),
[City Life](https://forza.net/news/forza-horizon-6-series-7), and
[Horizon Holidays](https://forza.net/news/forza-horizon-6-series-8) articles.
`The Marathon` is shown greyed out and the Horizon Holidays article says it
becomes available on 31 December 2026. At the owner's request, it is included
in the roll pool even before that date.

The screenshot also shows “Festivalverfolgung”. The existing English data
contains `Festival Nishi`; a [community discussion](https://www.reddit.com/r/ForzaHorizon/comments/1ufhmp5/where_do_i_find_festival_nishi_in_fh6/)
identifies that event with Festival Chase. The existing identifier is retained
to avoid breaking saved settings; the German display name is mapped to the
visible screenshot label rather than adding a second race.

## Event names from official web copy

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
