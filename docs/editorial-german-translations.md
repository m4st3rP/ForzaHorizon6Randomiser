# Editorial German game translations

This is a review list of the game-related German display translations in
`src/lib/i18n/index.ts` that are **editorial or not verified as exact in-game
wording**. The English column contains the original data value, including any
original spelling variants. Changing a display translation does not change that
underlying value.

The scope excludes the application's own buttons and messages, proper names and
values displayed unchanged. It also excludes terms supported by the official
German Forza web sources listed in
[`src/lib/i18n/README.md`](../src/lib/i18n/README.md); those sources are not
proof of exact in-game menu wording. Some entries below may also be correct
official terms, but that has not been established by the documented research.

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
| Drivetrain | Antrieb |
| Rarity | Seltenheit |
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

| English original | German display |
|---|---|
| Buggies | Buggys |
| Classic Muscle | Klassische Muscle-Cars |
| Classic Racers | Klassische Rennwagen |
| Classic Rally | Klassische Rallyewagen |
| Classic Sports Cars | Klassische Sportwagen |
| Cult Cars | Kultautos |
| Drift Cars | Driftwagen |
| Eclectics | Außergewöhnliche Autos |
| Eclectic Domestics | Ungewöhnliche Alltagsautos |
| Electic Domestics | Ungewöhnliche Alltagsautos |
| Extreme Track Toys | Extreme Rennstreckenautos |
| GT Cars | GT-Wagen |
| Hot Hatch | Kompaktsportler |
| Modern Muscle | Moderne Muscle-Cars |
| Modern Rally | Moderne Rallyewagen |
| Modern Sports Cars | Moderne Sportwagen |
| Modern Super Saloons | Moderne Supersportlimousinen |
| Modern Supercars | Moderne Supersportwagen |
| Offroad | Geländewagen |
| Pickups & 4x4's | Pick-ups und Geländewagen |
| Rally Monsters | Rallye-Monster |
| Rare Classics | Seltene Klassiker |
| Retro Hot Hatch | Retro-Kompaktsportler |
| Retro Muscle | Retro-Muscle-Cars |
| Retro Racers | Retro-Rennwagen |
| Retro Rally | Retro-Rallyewagen |
| Retro Sports Cars | Retro-Sportwagen |
| Retro Saloons | Retro-Limousinen |
| Retro Super Saloons | Retro-Sportlimousinen |
| Retro Supercars | Retro-Supersportwagen |
| Rods and Customs | Hot Rods und Umbauten |
| Sports Utility Heroes | Geländewagen-Ikonen |
| Super GT | Super-GT-Wagen |
| Super Hot Hatch | Super-Kompaktsportler |
| Track Toys | Rennstreckenautos |
| UTV's | UTVs |
| Unlimited Buggies | Unlimited-Buggys |
| Unlimited Offroad | Unlimited-Geländewagen |
| Utility Heroes | Nutzfahrzeug-Ikonen |
| Vans and Utility | Transporter und Nutzfahrzeuge |

`UTVs` is also present as an input alias and is displayed unchanged. Some
entries in this table are aliases or do not currently occur in the car list.

## Broader car categories

These are project-defined groups, not claims about official game categories.
The table lists the translations currently defined in the code; some labels
are legacy entries and may not occur in the current mapping.

| English original | German display |
|---|---|
| Buggies | Buggys |
| Muscle | Muscle-Cars |
| Track Toys | Rennstreckenautos |
| Rally | Rallye |
| Sports Cars | Sportwagen |
| Fun Stuff | Spaßfahrzeuge |
| GT | GT-Wagen |
| Hot Hatch | Kompaktsportler |
| Supercars | Supersportwagen |
| Saloons | Limousinen |
| Offroad | Geländewagen |

The current mapping also uses `Track & Race`, `Offroad & Utility` and
`Classics & Curiosities`, but the translation table has no German entries for
those three labels. They therefore fall back to English; they are not
editorial translations to review yet.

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
| Dirt | Schotterrennen | Race / track type |
| Drag | Beschleunigungsrennen | Race type |
| Cross Country | Querfeldeinrennen | Race type |
| Cross-Country | Querfeldeinrennen | Track type |
| Circuit | Rundkurs | Race / track subtype |
| Speed | Geschwindigkeit | PR-stunt type |
| Jump | Sprung | PR-stunt type |

`Road`, `Street` and the named PR stunts are covered by the documented
official web sources. Their precise standalone in-game labels are still
unverified.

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

## Tuning, value, rarity and camera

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
| Common | Gewöhnlich | Rarity |
| Rare | Selten | Rarity |
| Epic | Episch | Rarity |
| Legendary | Legendär | Rarity |
| Barn Find | Scheunenfund | Rarity |
| Treasure Car | Schatzauto | Rarity; singular form not separately verified |
| Chase | Verfolgerkamera | Camera |
| Far Chase | Verfolgerkamera (weit) | Camera |
| Driver | Fahrer | Camera |
| Dashboard | Armaturenbrett | Camera |
| Hood | Motorhaube | Camera |
| Bumper | Stoßstange | Camera |

## Horizon Play and collection

| English original | German display | Context |
|---|---|---|
| Touge Showdown | Touge-Duell | Horizon Play |
| Custom Racing | Benutzerdefiniertes Rennen | Horizon Play |
| Custom Drift | Benutzerdefiniertes Driften | Horizon Play |
| Series Champions Leaderboards | Serienmeister-Bestenlisten | Horizon Play |
| Loyalty | Treuebonus | Collection source |
| Seasonal | Saisonbelohnung | Collection source; editorial description, not a guarantee of current availability |
| Autoshow DLC | Autoshow-DLC | Collection source |
| Random | Zufällig | Horizon class / drivetrain |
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
| Denmark | Dänemark | Country |
| Finland | Finnland | Country |
| India | Indien | Country |
| Ireland | Irland | Country |
| Poland | Polen | Country |
| Russia | Russland | Country |
| South Africa | Südafrika | Country |
| All-Wheel Drive | Allradantrieb | Drivetrain |
| Front-Wheel Drive | Frontantrieb | Drivetrain |
| AWD | Allradantrieb | Drivetrain abbreviation |
| FWD | Frontantrieb | Drivetrain abbreviation |
| RWD | Heckantrieb | Drivetrain abbreviation |

The documented official source supports “Heckantrieb” for Rear-Wheel Drive.
The other drivetrain labels above are not separately attributed in the source
inventory.
