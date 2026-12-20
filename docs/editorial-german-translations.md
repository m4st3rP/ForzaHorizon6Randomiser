# Editorial German game translations

This is a review list of the game-related German display translations in
`src/lib/i18n/index.ts` that are **editorial or not verified as exact in-game
wording**. The English column contains the original data value, including any
original spelling variants. Changing a display translation does not change that
underlying value.

The scope excludes the application's own buttons and messages, proper names and
values displayed unchanged. It also excludes terms supported by the German
in-game screenshots supplied on 11 December 2026 or the official German Forza
web sources listed in
[`src/lib/i18n/README.md`](../src/lib/i18n/README.md); those sources are not
proof of exact in-game menu wording. Some entries below may also be correct
official terms, but that has not been established by the documented research.
Screenshot labels that were **truncated and inferred** are listed separately
below for review.

## Game-related category labels

Repeated labels are listed once; the same wording can be used in more than one
group.

| English original | German display |
|---|---|
| Class | Klasse |
| Horizon Special | Horizon-Spezial |
| Type | Typ |
| Category | Kategorie |
| Country | Land |
| Manufacturer | Hersteller |
| Decade | Jahrzehnt |
| Year | Jahr |
| Value | Wert |
| Camera | Kamera |
| Car | Auto |
| Track | Strecke |
| Subtype | Untertyp |
| Laps | Runden |
| Season | Jahreszeit |
| Weather | Wetter |
| Time | Tageszeit |
| Play Type | Spielmodus |
| Track Type | Streckentyp |
| Collisions | Kollisionen |
| Stunt | PR-Stunt |
| PR Stunts | PR-Stunts |

## Car types

The vehicle-type translations were matched against the supplied filter
screenshots or confirmed by the owner. `Electic Domestics` is a source-data
spelling variant treated as an alias of `Eclectic Domestics`; `Retro Saloons`
and `Retro Super Saloons` currently share the visible “Retrolimousinen” label.
The owner confirmed `Eclectics` → `Eklektisches Lokales` and `Utility Heroes`
→ `SUV-Heldenfahrzeuge`; the latter shares a display label with `Sports Utility
Heroes`, while their English identifiers remain distinct.

## Broader car categories

These are project-defined groups, not claims about official game categories.
The table lists the translations currently defined in the code; some labels
are legacy entries and may not occur in the current mapping.

| English original | German display |
|---|---|
| Buggies | Buggys |
| Muscle | Muscle-Cars |
| Track & Race | Strecke & Rennen |
| Track Toys | Rennstreckenautos |
| Rally | Rallye |
| Sports Cars | Sportwagen |
| Classics & Curiosities | Klassiker & Kuriositäten |
| Fun Stuff | Spaßfahrzeuge |
| GT | GT-Wagen |
| Hot Hatch | Kompaktsportler |
| Supercars | Supersportwagen |
| Saloons | Limousinen |
| Offroad & Utility | Offroad & Nutzfahrzeuge |
| Offroad | Geländewagen |

## Horizon Special themes

| English original | German display |
|---|---|
| Total Rally | Alle Rallyewagen |
| Total Supercars | Alle Supersportwagen |
| Total Sports Cars | Alle Sportwagen |
| Total Buggies & Offroad | Alle Buggys und Geländewagen |
| Total Muscle | Alle Muscle-Cars |
| Total AWD | Alle Allradfahrzeuge |
| Total FWD | Alle Fahrzeuge mit Frontantrieb |
| Total RWD | Alle Fahrzeuge mit Heckantrieb |
| Track Life | Rennstreckenleben |
| Reasonably Prices Cars | Erschwingliche Autos |
| Collectors Series | Sammlerserie |
| Heavy Hitters! | Schwergewichte! |
| High Rollers | Die ganz Großen |
| Upgrade Heroes | Tuning-Helden |
| Homologation Heroes | Homologations-Helden |
| Daily Drivers | Alltagsautos |
| High Performance Dailies | Hochleistungs-Alltagsautos |
| David vs Goliath | David gegen Goliath |
| Micro Car Madness | Mikroauto-Wahnsinn |
| Open Top | Offene Fahrzeuge |
| Electric Vehicles | Elektrofahrzeuge |
| Muscle Vs Tuner | Muscle-Cars gegen Tuner |
| Evo vs. Impreza | Evo gegen Impreza |
| AMG vs. M Sport | AMG gegen M Sport |
| Lamborghini vs. Ferrari | Lamborghini gegen Ferrari |
| Ferrari vs. McLaren | Ferrari gegen McLaren |

## Race and stunt options

| English original | German display | Context |
|---|---|---|
| Speed | Geschwindigkeit | PR-stunt type |
| Jump | Sprung | PR-stunt type |

The screenshots show the race-group names `Streckenrennen`, `Dirt-Rennen`,
`Querfeldeinrennen` and `Straßenrennen`, and the owner confirmed `Drag` →
`Drag-Rennen` and `Circuit` → `Rundkurs`. The named PR-stunt types are
supported by the documented official web sources, but their exact in-game
labels are not shown in the supplied screenshots.

## Inferred race names

These are currently used by the app. The screenshots show only part of each
German name; the rest was inferred from the matching English event and other
visible naming patterns. They are **not fully verified** against an untruncated
in-game label.

| English original | German display |
|---|---|
| Horizon Festival Drag Strip | Horizon-Festival-Drag-Strecke |
| Irokawa Space Center Drag Strip | Irokawa-Space-Center-Drag-Strecke |
| Kawazu Nanadaru Scramble | Kawazu-Nanadaru-Grip-Rennen |
| Snow Forest Cross-Country Circuit | Schneewald-Querfeldeinstrecke |
| Tateyama Alpines Cross-Country | Tateyama-Bergstrecken-Querfeldein |
| Legend Island Cross-Country Cirucit | Legend-Island-Querfeldeinstrecke |

`Cherry Field Trail` → `Teppich-Phlox-Strecke` is not listed as an unresolved
inference: the owner confirmed that the two names identify the same event.
Other race and PR-stunt names without a reliable translation fall back to
their English source values.

## Seasons, weather and time of day

| English original | German display | Context |
|---|---|---|
| Spring | Frühling | Season |
| Summer | Sommer | Season |
| Autumn | Herbst | Season |
| Current | Aktuell | Season |
| Clear | Klar | Weather |
| Clear Post Rain | Klar nach Regen | Weather |
| Cloudy | Bewölkt | Weather |
| Cloudy Post Rain | Bewölkt nach Regen | Weather |
| Overcast | Bedeckt | Weather |
| Light Precipitation | Leichter Niederschlag | Weather |
| Heavy Precipitation | Starker Niederschlag | Weather |
| Gale | Sturm | Weather |
| Fog | Nebel | Weather |
| Free Roam | Freies Fahren | Weather |
| Dawn | Morgendämmerung | Time of day |
| Sunrise | Sonnenaufgang | Time of day |
| Morning | Morgen | Time of day |
| Early Afternoon | Früher Nachmittag | Time of day |
| Late Afternoon | Später Nachmittag | Time of day |
| Sunset | Sonnenuntergang | Time of day |
| Evening | Abend | Time of day |
| Night | Nacht | Time of day |

## Tuning, value and camera

| English original | German display | Context |
|---|---|---|
| Stock | Serie | Tuning; editorial shortening of the documented “Serienversion” |
| Tuned (Any) | Getunt (beliebig) | Tuning |
| Purist Tune (Original Engine/Drivetrain) | Puristisches Tuning (Originalmotor/-antrieb) | Tuning |
| Engine Swapped | Motor getauscht | Tuning |
| Drivetrain Swapped | Antrieb getauscht | Tuning |
| Widebody Kit | Breitbau-Kit | Tuning |
| Cheap | Günstig | Car value |
| Mid-Range | Mittlerer Preis | Car value |
| Expensive | Teuer | Car value |
| Chase | Verfolgerkamera | Camera |
| Far Chase | Verfolgerkamera (weit) | Camera |
| Driver | Fahrer | Camera |
| Dashboard | Armaturenbrett | Camera |
| Hood | Motorhaube | Camera |
| Bumper | Stoßstange | Camera |

The supplied rarity-filter screenshot shows `Gewöhnlich`, `Selten`, `Episch`,
`Legendär`, `Scheunenfund` and `Schatzauto`; these are no longer listed as
unverified editorial translations.

## Horizon Play, collection and add-ons

The owner confirmed `Spec Racing` → `Talentrennen`, `The Eliminator` →
`Der Eliminator`, `Touge Showdown` → `Touge-Showdown`, `Custom Racing` →
`Individuelles Rennen`, and `Custom Drift` → `Individueller Drift`, and
removed `Series Champions Leaderboards` from the randomiser pool. Official
German Xbox / Microsoft Store / Steam listings verify `Car Pass` → `Autopass`,
`Welcome Pack` → `Willkommenspaket`, `Time Attack Car Pack` →
`Time-Attack-Autopaket`, and `Italian Passion Car Pack` →
`Italienische-Leidenschaft-Autopaket`. The remaining editorial entries are:

| English original | German display | Context |
|---|---|---|
| Loyalty | Treuebonus | Collection source |
| Seasonal | Saisonbelohnung | Collection source; editorial description, not a guarantee of current availability |
| Autoshow DLC | Autoshow-DLC | Collection source |
| Preorder Bonus | Vorbestellerbonus | Add-on |
| Partnership DLC | Partnerschafts-DLC | Add-on |
| Random | Zufällig | Horizon track type / class / drivetrain |
| On | Ein | Collisions |
| Off | Aus | Collisions |

## Countries and drivetrain

These ordinary descriptive translations are included for completeness; they
are not claimed to be official Forza labels.

| English original | German display | Context |
|---|---|---|
| United States | Vereinigte Staaten | Country |
| United Kingdom | Vereinigtes Königreich | Country |
| UK | Vereinigtes Königreich | Country |
| Germany | Deutschland | Country |
| Italy | Italien | Country |
| France | Frankreich | Country |
| Sweden | Schweden | Country |
| Australia | Australien | Country |
| Canada | Kanada | Country |
| Spain | Spanien | Country |
| Netherlands | Niederlande | Country |
| Belgium | Belgien | Country |
| Austria | Österreich | Country |
| Switzerland | Schweiz | Country |
| Mexico | Mexiko | Country |
| New Zealand | Neuseeland | Country |
| Argentina | Argentinien | Country |
| Brazil | Brasilien | Country |
| Croatia | Kroatien | Country |
| Denmark | Dänemark | Country |
| Finland | Finnland | Country |
| India | Indien | Country |
| Ireland | Irland | Country |
| Poland | Polen | Country |
| Russia | Russland | Country |
| South Africa | Südafrika | Country |
| All-Wheel Drive | Allradantrieb | Drivetrain |
| Front-Wheel Drive | Frontantrieb | Drivetrain |

The supplied screenshot shows `FWD`, `HECKANTRIEB` and `ALLRAD` under
“Antriebsart”; the app uses the same terms with normal display casing. The
full-length drivetrain labels above are not separately attributed in the
source inventory.
