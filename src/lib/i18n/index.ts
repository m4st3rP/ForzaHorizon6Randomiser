/**
 * Small, dependency-free localisation foundation. Keys and data values remain
 * stable English identifiers; callers localise only at the presentation edge.
 */
export const SUPPORTED_LANGUAGES = ['en', 'de'] as const;
export type Language = (typeof SUPPORTED_LANGUAGES)[number];
export type TranslationKey = keyof typeof translations.en;
export const LANGUAGE_STORAGE_KEY = 'language';

const translations = {
	en: {
		'ui.language': 'Language',
		'ui.english': 'English',
		'ui.german': 'German',
		'ui.titleSelectAll': 'Select all categories',
		'ui.titleSelectNone': 'Select no categories',
		'ui.titleDefault': 'Standard balanced selection',
		'ui.titleRacing': 'Focused on the track experience',
		'ui.titleCruising': 'Focused on car variety and atmosphere',
		'ui.titleAuthentic': 'Focused on realistic details',
		'ui.titleCars': 'Only Car categories',
		'ui.titleTracks': 'Only Track categories',
		'ui.titlePlay': 'Only Horizon Play categories',
		'ui.titleStunts': 'PR Stunts focused',
		'ui.title': 'Forza Horizon 6 Randomiser',
		'ui.configuration': 'Configuration',
		'ui.outputs': 'Outputs per category',
		'ui.activeCategories': 'Active Categories',
		'ui.presets': 'Presets',
		'ui.all': 'All',
		'ui.none': 'None',
		'ui.default': 'Default',
		'ui.racing': 'Racing',
		'ui.cruising': 'Cruising',
		'ui.authentic': 'Authentic',
		'ui.cars': 'Cars',
		'ui.tracks': 'Tracks',
		'ui.play': 'Play',
		'ui.stunts': 'Stunts',
		'ui.carChoices': 'Car Choices',
		'ui.trackChoices': 'Track Choices',
		'ui.horizonChoices': 'Horizon Play Choices',
		'ui.stuntChoices': 'PR Stunt Choices',
		'ui.allowSources': 'Allow Cars By Source',
		'ui.enableSources': 'Enable all sources',
		'ui.disableSources': 'Disable all sources',
		'ui.poolIncludes': 'Pool currently includes',
		'ui.roll': 'Roll',
		'ui.lockAll': 'Lock All',
		'ui.unlockAll': 'Unlock All',
		'ui.lockAllTitle': 'Lock all current results',
		'ui.unlockAllTitle': 'Unlock all results',
		'ui.yourEvent': 'Your Event',
		'ui.seed': 'Seed',
		'ui.copyLink': 'Copy Link',
		'ui.copied': 'Copied!',
		'ui.selectAndRoll': 'Select your categories and hit Roll to begin',
		'ui.failedLoad': 'Failed to load data',
		'ui.carSource': 'Car data sourced from the',
		'ui.officialCarList': 'Official Forza FH6 Car List',
		'ui.outOfDate': 'If the car data is out of date, please',
		'ui.createIssue': 'create an issue on GitHub',
		'ui.dataDate': 'Car Data Date',
		'ui.collection': 'Collection',
		'ui.addOns': 'Add-Ons',
		'ui.lockCategory': 'Lock Category',
		'ui.unlockCategory': 'Unlock Category',
		'ui.lapRange': 'Lap Range (1–50)',
		'ui.minLaps': 'Minimum laps',
		'ui.maxLaps': 'Maximum laps',
		'ui.classRange': 'Car Class Range (D–X)',
		'ui.minCarClass': 'Minimum class',
		'ui.maxCarClass': 'Maximum class',
		'ui.allowedTrackTypes': 'Allowed Track Types',
		'ui.enableTrackTypes': 'Enable all track types',
		'ui.disableTrackTypes': 'Disable all track types',
		'ui.allowedTrackSubtypes': 'Allowed Track Subtypes',
		'ui.enableTrackSubtypes': 'Enable all track subtypes',
		'ui.disableTrackSubtypes': 'Disable all track subtypes',
		'ui.uniqueCombinations': 'No duplicate combinations',
		'ui.uniqueCombinationsHint': 'When rolling multiple outputs, each combination is unique.',
		'ui.shortfall': 'Could not produce the requested outputs',
		'ui.availableCombinations': 'Available distinct combinations',
		'ui.rollLimit': 'Reason',
		'ui.reason.no-eligible-records': 'No eligible data records',
		'ui.reason.no-compatible-combinations': 'No compatible combinations',
		'ui.reason.unique-combinations-exhausted': 'Unique combinations exhausted',
		'ui.reason.enumeration-limit-exceeded': 'Search limit exceeded',
		'ui.reason.unknown': 'Unknown',
		'ui.customActive': 'Activate custom categories',
		'ui.customCategoryConflict': 'Custom category IDs must be unique and cannot match built-in IDs.',
		'ui.customDuplicateValues': 'Custom category values must be unique.',
		'ui.customCategories': 'Custom categories',
		'ui.categoryName': 'Category name',
		'ui.addCategory': 'Add category',
		'ui.remove': 'Remove',
		'ui.optionFor': 'Option for',
		'ui.optionValue': 'Option value',
		'ui.addOption': 'Add option',
		'ui.settingsTransfer': 'Settings import and export',
		'ui.settingsJson': 'Settings JSON',
		'ui.exportJson': 'Export JSON',
		'ui.importJson': 'Validate and import JSON',
		'ui.createShareUrl': 'Create share URL',
		'ui.shareUrl': 'Share URL',
		'ui.exported': 'Settings exported.',
		'ui.imported': 'Settings imported and applied.',
		'ui.confirmImport': 'Import validated settings? This replaces the current settings.',
		'ui.applyImport': 'Confirm and apply import',
		'ui.shareNotice': 'Share URLs expose their settings to anyone who receives them. Results use current bundled data and may change after data updates.',
		'ui.shareCreated': 'Share URL created.',
		'ui.saveLocally': 'Save these settings to this browser',
		'ui.storageUnavailable': 'Settings could not be saved because browser storage is unavailable.',
		'ui.settings': 'Settings',
		'ui.close': 'Close',
		'ui.cancel': 'Cancel',
		'ui.save': 'Save',
		'ui.reset': 'Reset',
		'ui.resetSettings': 'Reset settings',
		'ui.resetSettingsTitle': 'Restore all settings to defaults and clear saved browser settings',
		'ui.confirmReset': 'Confirm reset',
		'ui.omittedTougeClass': 'Not applicable for Touge events (car class cannot be customised)',
		'ui.omittedUnavailable': 'No value available for this slot',
		'ui.loading': 'Loading…',
		'ui.error': 'Something went wrong',
		'ui.noResults': 'No results',
		'category.car_class': 'Class',
		'category.horizon_special': 'Horizon Special',
		'category.car_type': 'Type',
		'category.broader_car_categories': 'Category',
		'category.countries': 'Country',
		'category.stock_tuned': 'Tuning',
		'category.manufacturer': 'Manufacturer',
		'category.decades': 'Decade',
		'category.year': 'Year',
		'category.car_value': 'Value',
		'category.drivetrain': 'Drivetrain',
		'category.rarity': 'Rarity',
		'category.camera': 'Camera',
		'category.specific_car': 'Car',
		'category.track': 'Track',
		'category.tracktype': 'Type',
		'category.track_subtype': 'Subtype',
		'category.laps': 'Laps',
		'category.season': 'Season',
		'category.weather': 'Weather',
		'category.time_of_day': 'Time',
		'category.horizon_play_type': 'Play Type',
		'category.horizon_track_type': 'Track Type',
		'category.horizon_class': 'Class',
		'category.horizon_drivetrain': 'Drivetrain',
		'category.horizon_collisions': 'Collisions',
		'category.pr_stunt_name': 'Stunt',
		'category.pr_stunt_type': 'Type',
		'group.car': 'Car',
		'group.track': 'Track',
		'group.horizon_play': 'Horizon Play',
		'group.pr_stunts': 'PR Stunts'
	},
	de: {
		'ui.language': 'Sprache',
		'ui.english': 'Englisch',
		'ui.german': 'Deutsch',
		'ui.titleSelectAll': 'Alle Kategorien auswählen',
		'ui.titleSelectNone': 'Keine Kategorien auswählen',
		'ui.titleDefault': 'Ausgewogene Standardauswahl',
		'ui.titleRacing': 'Fokus auf das Rennerlebnis',
		'ui.titleCruising': 'Fokus auf Autoauswahl und Atmosphäre',
		'ui.titleAuthentic': 'Fokus auf realistische Details',
		'ui.titleCars': 'Nur Autokategorien',
		'ui.titleTracks': 'Nur Streckenkategorien',
		'ui.titlePlay': 'Nur Horizon-Play-Kategorien',
		'ui.titleStunts': 'Fokus auf PR-Stunts',
		'ui.title': 'Forza Horizon 6 Zufallsgenerator',
		'ui.configuration': 'Konfiguration',
		'ui.outputs': 'Ergebnisse pro Kategorie',
		'ui.activeCategories': 'Aktive Kategorien',
		'ui.presets': 'Voreinstellungen',
		'ui.all': 'Alle',
		'ui.none': 'Keine',
		'ui.default': 'Standard',
		'ui.racing': 'Rennen',
		'ui.cruising': 'Cruisen',
		'ui.authentic': 'Authentisch',
		'ui.cars': 'Autos',
		'ui.tracks': 'Strecken',
		'ui.play': 'Horizon-Play',
		'ui.stunts': 'Stunts',
		'ui.carChoices': 'Autoauswahl',
		'ui.trackChoices': 'Streckenauswahl',
		'ui.horizonChoices': 'Horizon-Play-Auswahl',
		'ui.stuntChoices': 'PR-Stunt-Auswahl',
		'ui.allowSources': 'Autos nach Quelle zulassen',
		'ui.enableSources': 'Alle Quellen aktivieren',
		'ui.disableSources': 'Alle Quellen deaktivieren',
		'ui.poolIncludes': 'Aktuell verfügbar:',
		'ui.roll': 'Würfeln',
		'ui.lockAll': 'Alle sperren',
		'ui.unlockAll': 'Alle entsperren',
		'ui.lockAllTitle': 'Alle aktuellen Ergebnisse sperren',
		'ui.unlockAllTitle': 'Alle Ergebnisse entsperren',
		'ui.yourEvent': 'Dein Event',
		'ui.seed': 'Startwert',
		'ui.copyLink': 'Link kopieren',
		'ui.copied': 'Kopiert!',
		'ui.selectAndRoll': 'Kategorien auswählen und auf „Würfeln“ klicken',
		'ui.failedLoad': 'Daten konnten nicht geladen werden',
		'ui.carSource': 'Autodaten stammen von der',
		'ui.officialCarList': 'offiziellen Forza-FH6-Autoliste',
		'ui.outOfDate': 'Wenn die Autodaten veraltet sind, bitte',
		'ui.createIssue': 'ein GitHub-Issue erstellen',
		'ui.dataDate': 'Autodatenstand',
		'ui.collection': 'Sammlung',
		'ui.addOns': 'Erweiterungen',
		'ui.lockCategory': 'Kategorie sperren',
		'ui.unlockCategory': 'Kategorie entsperren',
		'ui.lapRange': 'Rundenbereich (1–50)',
		'ui.minLaps': 'Mindestrunden',
		'ui.maxLaps': 'Maximalrunden',
		'ui.classRange': 'Autoklassenbereich (D–X)',
		'ui.minCarClass': 'Mindestklasse',
		'ui.maxCarClass': 'Maximalklasse',
		'ui.allowedTrackTypes': 'Zugelassene Streckentypen',
		'ui.enableTrackTypes': 'Alle Streckentypen aktivieren',
		'ui.disableTrackTypes': 'Alle Streckentypen deaktivieren',
		'ui.allowedTrackSubtypes': 'Zugelassene Strecken-Untertypen',
		'ui.enableTrackSubtypes': 'Alle Strecken-Untertypen aktivieren',
		'ui.disableTrackSubtypes': 'Alle Strecken-Untertypen deaktivieren',
		'ui.uniqueCombinations': 'Keine doppelten Kombinationen',
		'ui.uniqueCombinationsHint': 'Bei mehreren Ergebnissen ist jede Kombination einzigartig.',
		'ui.shortfall': 'Die gewünschte Anzahl an Ergebnissen konnte nicht erzeugt werden',
		'ui.availableCombinations': 'Verfügbare unterschiedliche Kombinationen',
		'ui.rollLimit': 'Grund',
		'ui.reason.no-eligible-records': 'Keine geeigneten Datensätze',
		'ui.reason.no-compatible-combinations': 'Keine kompatiblen Kombinationen',
		'ui.reason.unique-combinations-exhausted': 'Einzigartige Kombinationen ausgeschöpft',
		'ui.reason.enumeration-limit-exceeded': 'Suchlimit überschritten',
		'ui.reason.unknown': 'Unbekannt',
		'ui.customActive': 'Benutzerdefinierte Kategorien aktivieren',
		'ui.customCategoryConflict': 'Kategorie-IDs müssen eindeutig sein und dürfen keine integrierten IDs verwenden.',
		'ui.customDuplicateValues': 'Werte in benutzerdefinierten Kategorien müssen eindeutig sein.',
		'ui.customCategories': 'Benutzerdefinierte Kategorien',
		'ui.categoryName': 'Kategoriename',
		'ui.addCategory': 'Kategorie hinzufügen',
		'ui.remove': 'Entfernen',
		'ui.optionFor': 'Option für',
		'ui.optionValue': 'Optionswert',
		'ui.addOption': 'Option hinzufügen',
		'ui.settingsTransfer': 'Einstellungen importieren und exportieren',
		'ui.settingsJson': 'Einstellungs-JSON',
		'ui.exportJson': 'JSON exportieren',
		'ui.importJson': 'JSON prüfen und importieren',
		'ui.createShareUrl': 'Freigabelink erstellen',
		'ui.shareUrl': 'Freigabelink',
		'ui.exported': 'Einstellungen exportiert.',
		'ui.imported': 'Einstellungen importiert und angewendet.',
		'ui.confirmImport': 'Geprüfte Einstellungen importieren? Dadurch werden die aktuellen Einstellungen ersetzt.',
		'ui.applyImport': 'Import bestätigen und anwenden',
		'ui.shareNotice': 'Alle, die den Freigabelink erhalten, können die darin enthaltenen Einstellungen sehen. Die Ergebnisse basieren auf den mitgelieferten Daten und können sich nach einer Datenaktualisierung ändern.',
		'ui.shareCreated': 'Freigabelink erstellt.',
		'ui.saveLocally': 'Diese Einstellungen in diesem Browser speichern',
		'ui.storageUnavailable': 'Einstellungen konnten nicht gespeichert werden, da der Browserspeicher nicht verfügbar ist.',
		'ui.settings': 'Einstellungen',
		'ui.close': 'Schließen',
		'ui.cancel': 'Abbrechen',
		'ui.save': 'Speichern',
		'ui.reset': 'Zurücksetzen',
		'ui.resetSettings': 'Zurücksetzen',
		'ui.resetSettingsTitle': 'Alle Einstellungen auf Standard zurücksetzen und gespeicherte Browserdaten löschen',
		'ui.confirmReset': 'Zurücksetzen bestätigen',
		'ui.omittedTougeClass': 'Bei Touge-Events nicht verfügbar (Autoklasse kann nicht angepasst werden)',
		'ui.omittedUnavailable': 'Für diesen Platz ist kein Wert verfügbar',
		'ui.loading': 'Wird geladen…',
		'ui.error': 'Ein Fehler ist aufgetreten',
		'ui.noResults': 'Keine Ergebnisse',
		'category.car_class': 'Klasse',
		'category.horizon_special': 'Horizon-Spezial',
		'category.car_type': 'Typ',
		'category.broader_car_categories': 'Kategorie',
		'category.countries': 'Land',
		'category.stock_tuned': 'Tuning',
		'category.manufacturer': 'Hersteller',
		'category.decades': 'Jahrzehnt',
		'category.year': 'Jahr',
		'category.car_value': 'Wert',
		'category.drivetrain': 'Antriebsart',
		'category.rarity': 'Seltenheit',
		'category.camera': 'Kamera',
		'category.specific_car': 'Auto',
		'category.track': 'Strecke',
		'category.tracktype': 'Typ',
		'category.track_subtype': 'Untertyp',
		'category.laps': 'Runden',
		'category.season': 'Jahreszeit',
		'category.weather': 'Wetter',
		'category.time_of_day': 'Tageszeit',
		'category.horizon_play_type': 'Spielmodus',
		'category.horizon_track_type': 'Streckentyp',
		'category.horizon_class': 'Klasse',
		'category.horizon_drivetrain': 'Antriebsart',
		'category.horizon_collisions': 'Kollisionen',
		'category.pr_stunt_name': 'PR-Stunt',
		'category.pr_stunt_type': 'Typ',
		'group.car': 'Auto',
		'group.track': 'Strecke',
		'group.horizon_play': 'Horizon-Play',
		'group.pr_stunts': 'PR-Stunts'
	}
} as const;

/** Dataset identifiers correspond to static/data filenames without .csv. */
const dataTranslations: Partial<Record<string, Record<string, string>>> = {
	car_type: {
		Buggies: 'Buggys', 'Classic Muscle': 'Klassische Muscle-Cars',
		'Classic Racers': 'Klassische Racer', 'Classic Rally': 'Klassische Rallyeautos',
		'Classic Sports Cars': 'Klassische Sportwagen', 'Cult Cars': 'Kultautos',
		'Drift Cars': 'Drift-Autos', Eclectics: 'Eklektisches Lokales',
		'Eclectic Domestics': 'Eklektisches Lokales',
		'Electic Domestics': 'Eklektisches Lokales',
		'Extreme Track Toys': 'Extreme-Track-Toys', 'GT Cars': 'GT-Wagen',
		'Hot Hatch': 'Hot Hatch', Hypercars: 'Hypercars',
		'Modern Muscle': 'Moderne Muscle-Cars', 'Modern Rally': 'Moderne Rallyeautos',
		'Modern Sports Cars': 'Moderne Sportwagen', 'Modern Super Saloons': 'Moderne Superlimousinen',
		'Modern Supercars': 'Moderne Supersportwagen', Offroad: 'Offroad',
		"Pickups & 4x4's": 'Pickups & Allrad', 'Rally Monsters': 'Rallyemonster',
		'Rare Classics': 'Seltene Klassiker', 'Retro Hot Hatch': 'Retro-Hot-Hatch',
		'Retro Muscle': 'Retro-Muscle-Cars', 'Retro Racers': 'Retro-Racer',
		'Retro Rally': 'Retro-Rallyeauto', 'Retro Sports Cars': 'Retro-Sportwagen',
		'Retro Saloons': 'Retrolimousinen', 'Retro Super Saloons': 'Retrolimousinen',
		'Retro Supercars': 'Retro-Supersportwagen',
		'Rods and Customs': 'Hot-Rods und Custom-Cars',
		'Sports Utility Heroes': 'SUV-Heldenfahrzeuge', 'Super GT': 'Super GT',
		'Super Hot Hatch': 'Super-Hot-Hatch', 'Track Toys': 'Track Toys',
		UTVs: 'UTVs', 'Unlimited Buggies': 'Unlimited-Buggys',
		'Unlimited Offroad': 'Unlimited-Offroad', 'Utility Heroes': 'SUV-Heldenfahrzeuge',
		"UTV's": 'UTVs', 'Vans and Utility': 'Vans und SUVs'
	},
	broader_car_categories: {
		Buggies: 'Buggys', Muscle: 'Muscle-Cars',
		'Track & Race': 'Strecke & Rennen', 'Track Toys': 'Rennstreckenautos',
		Rally: 'Rallye', 'Sports Cars': 'Sportwagen',
		'Classics & Curiosities': 'Klassiker & Kuriositäten', 'Fun Stuff': 'Spaßfahrzeuge',
		GT: 'GT-Wagen', 'Hot Hatch': 'Kompaktsportler', Supercars: 'Supersportwagen',
		Saloons: 'Limousinen',
		'Offroad & Utility': 'Offroad & Nutzfahrzeuge', Offroad: 'Geländewagen'
	},
	countries: {
		'United States': 'Vereinigte Staaten', USA: 'USA', 'United Kingdom': 'Vereinigtes Königreich',
		Germany: 'Deutschland', Italy: 'Italien', France: 'Frankreich', Japan: 'Japan',
		Sweden: 'Schweden', Australia: 'Australien', Canada: 'Kanada', Spain: 'Spanien',
		Netherlands: 'Niederlande', Belgium: 'Belgien', Austria: 'Österreich', UK: 'Vereinigtes Königreich',
		Switzerland: 'Schweiz', China: 'China', Korea: 'Korea', Mexico: 'Mexiko',
		'New Zealand': 'Neuseeland', Argentina: 'Argentinien', Brazil: 'Brasilien',
		Croatia: 'Kroatien', Denmark: 'Dänemark', Finland: 'Finnland', India: 'Indien', Ireland: 'Irland',
		Poland: 'Polen', Russia: 'Russland', 'South Africa': 'Südafrika', Taiwan: 'Taiwan'
	},
	horizon_special: {
		'Total Rally': 'Alle Rallyewagen', 'Total Supercars': 'Alle Supersportwagen',
		'Total Sports Cars': 'Alle Sportwagen', 'Total Buggies & Offroad': 'Alle Buggys und Geländewagen',
		'Total Muscle': 'Alle Muscle-Cars', 'Total AWD': 'Alle Allradfahrzeuge',
		'Total FWD': 'Alle Fahrzeuge mit Frontantrieb', 'Total RWD': 'Alle Fahrzeuge mit Heckantrieb',
		'Track Life': 'Rennstreckenleben', 'Reasonably Prices Cars': 'Erschwingliche Autos',
		'Collectors Series': 'Sammlerserie', 'Heavy Hitters!': 'Schwergewichte!',
		'High Rollers': 'Die ganz Großen', 'Upgrade Heroes': 'Tuning-Helden',
		'Homologation Heroes': 'Homologations-Helden', 'Daily Drivers': 'Alltagsautos',
		'High Performance Dailies': 'Hochleistungs-Alltagsautos', 'David vs Goliath': 'David gegen Goliath',
		'Micro Car Madness': 'Mikroauto-Wahnsinn', 'Open Top': 'Offene Fahrzeuge',
		'Electric Vehicles': 'Elektrofahrzeuge', 'Muscle Vs Tuner': 'Muscle-Cars gegen Tuner',
		'Evo vs. Impreza': 'Evo gegen Impreza', 'AMG vs. M Sport': 'AMG gegen M Sport',
		'Lamborghini vs. Ferrari': 'Lamborghini gegen Ferrari',
		'Ferrari vs. McLaren': 'Ferrari gegen McLaren'
	},
	race_type: {
		Road: 'Streckenrennen', Dirt: 'Dirt-Rennen', Drag: 'Drag-Rennen',
		'Cross Country': 'Querfeldeinrennen', Touge: 'Touge', Street: 'Straßenrennen'
	},
	race_subtype: { Circuit: 'Rundkurs', Sprint: 'Sprint' },
	pr_stunt_type: {
		Speed: 'Geschwindigkeit', Drift: 'Drift', Jump: 'Sprung',
		'Speed Trap': 'Blitzer', 'Speed Zone': 'Blitzerzone', 'Danger Sign': 'Gefahrenschild',
		'Drift Zone': 'Drift-Zone', Trailblazer: 'Trailblazer'
	},
	season: {
		Spring: 'Frühling', Summer: 'Sommer', Autumn: 'Herbst', Winter: 'Winter',
		Current: 'Aktuell'
	},
	weather: {
		Clear: 'Klar', 'Clear Post Rain': 'Klar nach Regen', Cloudy: 'Bewölkt',
		'Cloudy Post Rain': 'Bewölkt nach Regen', Overcast: 'Bedeckt',
		'Light Precipitation': 'Leichter Niederschlag', 'Heavy Precipitation': 'Starker Niederschlag',
		Gale: 'Sturm', Fog: 'Nebel', 'Free Roam': 'Freies Fahren'
	},
	time_of_day: {
		Dawn: 'Morgendämmerung', Sunrise: 'Sonnenaufgang', Morning: 'Morgen',
		'Early Afternoon': 'Früher Nachmittag', 'Late Afternoon': 'Später Nachmittag',
		Sunset: 'Sonnenuntergang', Evening: 'Abend', Night: 'Nacht'
	},
	stock_tuned: {
		Stock: 'Serie', 'Tuned (Any)': 'Getunt (beliebig)',
		'Purist Tune (Original Engine/Drivetrain)': 'Puristisches Tuning (Originalmotor/-antrieb)',
		'Engine Swapped': 'Motor getauscht', 'Drivetrain Swapped': 'Antrieb getauscht',
		'Widebody Kit': 'Breitbau-Kit'
	},
	drivetrain: {
		'All-Wheel Drive': 'Allradantrieb', 'Front-Wheel Drive': 'Frontantrieb',
		'Rear-Wheel Drive': 'Heckantrieb', AWD: 'Allrad', FWD: 'FWD', RWD: 'Heckantrieb'
	},
	car_class: { D: 'D', C: 'C', B: 'B', A: 'A', S1: 'S1', S2: 'S2', R: 'R', X: 'X' },
	car_value: { Cheap: 'Günstig', 'Mid-Range': 'Mittlerer Preis', Expensive: 'Teuer' },
	track: {
		'Shirakawa Circuit': 'Shirakawa-Rundkurs',
		'Airfield Trail': 'Flugplatz-Strecke',
		'Wind Farm Cross-Country': 'Windpark-Querfeldein',
		'Daikoku Circuit': 'Daikoku-Rundkurs',
		'Tokyo Railway Sprint': 'Tokio-Gleissprint',
		'Festival Sprint': 'Festival-Sprint',
		'Shimanoyama Circuit': 'Shimanoyama-Rundkurs',
		'Horizon Festival Drag Strip': 'Horizon-Festival-Drag-Strecke',
		'Narai-Juku Circuit': 'Narai-juku-Rundkurs',
		'Shikisai Sprint': 'Shikisai-Sprint',
		'Tateyama Kurobe Sprint': 'Tateyama-Kurobe-Sprint',
		'Venus Sprint': 'Venus-Sprint',
		'Electric Town Circuit': 'Electric-Town-Rundkurs',
		'Satta Sprint': 'Satta-Sprint',
		'Irokawa Space Center Drag Strip': 'Irokawa-Space-Center-Drag-Strecke',
		'Highway Circuit': 'Highway-Rundkurs',
		'Ito Sprint': 'Ito-Sprint',
		'Hokubu Circuit': 'Hokubu-Rundkurs',
		'Ito Airfield Drag Strip': 'Flughafen-Ito-Drag-Strecke',
		'Irokawa Circuit': 'Irokawa-Rundkurs',
		'Shimanoyama Sprint': 'Shimanoyama-Sprint',
		'Coastline Sprint': 'Küstensprint',
		'Soni Circuit': 'Soni-Rundkurs',
		'Seaside Park Sprint': 'Küstenpark-Sprint',
		'Legend Island Circuit': 'Legend-Island-Rundkurs',
		'The Goliath': 'Der Goliath',
		'The Colossus': 'Der Colossus',
		'Edamame Circuit': 'Edamame-Rundkurs',
		'Edo Circuit': 'Edo-Rundkurs',
		'Yukimi Circuit': 'Yukimi-Rundkurs',
		'Taiyaki Scramble': 'Taiyaki-Grip-Rennen',
		'Sekibe Scramble': 'Sekibe-Grip-Rennen',
		'Chiheisen Scramble': 'Chiheisen-Grip-Rennen',
		'Kawazu Nanadaru Scramble': 'Kawazu-Nanadaru-Grip-Rennen',
		'Horizon Stadium Scramble': 'Horizon-Stadion-Grip-Rennen',
		'Sotoyama Scramble': 'Sotoyama-Grip-Rennen',
		'Waterfall Trail': 'Wasserfallstrecke',
		'Hirosaki Scramble': 'Hirosaki-Grip-Rennen',
		'Takashiro Trail': 'Takashiro-Strecke',
		'Hokubu Trail': 'Hokubu-Strecke',
		'Sunflower Scramble': 'Sonnenblumen-Grip-Rennen',
		'Bamboo Forest Scramble': 'Bambuswald-Grip-Rennen',
		'Ine Scramble': 'Ine-Grip-Rennen',
		'Oyashirazu Trail': 'Oyashirazu-Strecke',
		'Nukabira Trail': 'Nukabira-Strecke',
		'Ito Trail': 'Ito-Strecke',
		'Kinkaku-ji Trail': 'Kinkaku-ji-Strecke',
		'Cherry Field Trail': 'Teppich-Phlox-Strecke',
		'Legend Island Trail': 'Legend-Island-Strecke',
		'The Gauntlet': 'Der Gauntlet',
		'Temple Cross-Country': 'Tempel-Querfeldein',
		'City Docks Cross-Country Circuit': 'Hafen-Querfeldeinstrecke',
		'Stadium Cross-Country Circuit': 'Stadion-Querfeldeinstrecke',
		'Stadum Cross-Country Circuit': 'Stadion-Querfeldeinstrecke',
		'Shinjuku Gyoen Cross-Country': 'Shinjuku-Gyoen-Querfeldein',
		'Shimanoyama Cross-Country': 'Shimanoyama-Querfeldein',
		'Oka Cross-Country Circuit': 'Oka-Querfeldeinstrecke',
		'Snow Forest Cross-Country Circuit': 'Schneewald-Querfeldeinstrecke',
		'Takashiro Cross-Country': 'Takashiro-Querfeldein',
		'Soni Highlands Cross-Country': 'Soni-Hochland-Querfeldein',
		'Naruo Cross-Country Circuit': 'Naruo-Querfeldeinstrecke',
		'Izu Cross Country': 'Izu-Querfeldein',
		'Yahikoyama Cross-Country': 'Yahikoyama-Querfeldein',
		'Nangan Cross-Country Circuit': 'Nangan-Querfeldeinstrecke',
		'Ruriko-ji Cross-Country': 'Ruriko-ji-Querfeldein',
		'Tateyama Alpines Cross-Country': 'Tateyama-Bergstrecken-Querfeldein',
		'Edogawa Cross-Country Circuit': 'Edogawa-Querfeldeinstrecke',
		'Legend Island Cross-Country Circuit': 'Legend-Island-Querfeldeinstrecke',
		'Legend Island Cross-Country Cirucit': 'Legend-Island-Querfeldeinstrecke',
		'The Titan': 'Der Titan',
		'Mt. Haruna': 'Mount Haruna',
		'Daikoku Chase': 'Daikoku-Verfolgung',
		'Norikura Descent': 'Norikura-Abfahrt',
		'Nachi Run': 'Nachi-Run',
		'Hokubu Ascent': 'Hokubu-Anstieg',
		'Okishinaimura Run': 'Okishinaimura-Run',
		'Sunflower Charge': 'Sonnenblumen-Charge',
		'Rainbow Bridge Descent': 'Rainbow-Bridge-Abfahrt',
		'Rainbow Brdige Descent': 'Rainbow-Bridge-Abfahrt',
		'Shimanoyama Charge': 'Shimanoyama-Charge',
		'Festival Nishi': 'Festivalverfolgung',
		'Matsumi Climb': 'Matsumi-Anstieg',
		'Minami Chase': 'Minami-Verfolgung',
		'River Descent': 'Fluss-Abfahrt',
		'Cedar Run': 'Zedern-Run',
		'Tokyo City Docks Charge': 'Hafen-von-Tokio-Charge',
		'Shuto Charge': 'Shuto-Charge',
		'The Marathon': 'Der Marathon'
	},
	tracktype: {
		Road: 'Streckenrennen', Dirt: 'Dirt-Rennen', Street: 'Straßenrennen',
		'Cross Country': 'Querfeldeinrennen', 'Cross-Country': 'Querfeldeinrennen',
		Drag: 'Drag-Rennen', Touge: 'Touge'
	},
	track_subtype: { Circuit: 'Rundkurs', Sprint: 'Sprint', Touge: 'Touge' },
	pr_stunt_name: {
		'River Split': 'Flussgabel',
		'Highway View': 'Highway-Ansicht'
	},
	collection: {
		Aftermarket: 'Aftermarket', Autoshow: 'Autoshow', 'Autoshow DLC': 'Autoshow-DLC',
		'Collection Journal': 'Sammeljournal', Loyalty: 'Treuebonus',
		Seasonal: 'Saisonbelohnung', 'Treasure Cars': 'Schatzautos', Wheelspin: 'Wheelspin'
	},
	add_ons: {
		'Car Pass': 'Autopass', 'Italian Passion Car Pack': 'Italienische-Leidenschaft-Autopaket',
		'Partnership DLC': 'Partnerschafts-DLC', 'Preorder Bonus': 'Vorbestellerbonus',
		'Time Attack Car Pack': 'Time-Attack-Autopaket', VIP: 'VIP',
		'Welcome Pack': 'Willkommenspaket'
	},
	rarity: {
		Common: 'Gewöhnlich', Rare: 'Selten', Epic: 'Episch', Legendary: 'Legendär',
		'Forza Edition': 'Forza Edition', 'Barn Find': 'Scheunenfund', 'Treasure Car': 'Schatzauto'
	},
	camera: {
		Chase: 'Verfolgerkamera', 'Far Chase': 'Verfolgerkamera (weit)', Driver: 'Fahrer',
		Dashboard: 'Armaturenbrett', Hood: 'Motorhaube', Bumper: 'Stoßstange'
	},
	horizon_play_type: {
		'Horizon Racing': 'Horizon-Rennen', 'Spec Racing': 'Talentrennen',
		'Touge Showdown': 'Touge-Showdown', 'Horizon Drift': 'Horizon-Drift',
		'The Eliminator': 'Der Eliminator', 'Hide & Seek': 'Versteckspiel',
		'Custom Racing': 'Individuelles Rennen', 'Custom Drift': 'Individueller Drift'
	},
	horizon_track_type: {
		Road: 'Streckenrennen', Dirt: 'Dirt-Rennen', 'Cross-Country': 'Querfeldeinrennen',
		Street: 'Straßenrennen', Random: 'Zufällig'
	},
	horizon_class: { Random: 'Zufällig' },
	horizon_drivetrain: { Random: 'Zufällig', AWD: 'Allrad', RWD: 'Heckantrieb' },
	horizon_collisions: { On: 'Ein', Off: 'Aus' }
};

/** Unknown locale inputs normalize safely to English. */
export function normalizeLanguage(language: unknown): Language {
	return language === 'de' ? 'de' : 'en';
}

/**
 * Translation lookup. Unknown keys pass through unchanged, which allows
 * incremental integration without hiding missing-key diagnostics.
 */
export function t(key: string, language: Language = 'en'): string {
	const lang = normalizeLanguage(language);
	return (translations[lang] as Record<string, string>)[key] ??
		(translations.en as Record<string, string>)[key] ?? key;
}

/** Translate a bundled option for display; value itself remains unchanged. */
export function translateDataValue(
	dataset: string,
	value: string,
	language: Language = 'en'
): string {
	// Keep the source value as the stable identifier, but correct its obvious
	// display typo without changing the bundled game-data label.
	if (dataset === 'horizon_special' && value === 'Reasonably Prices Cars') {
		return normalizeLanguage(language) === 'de' ? 'Erschwingliche Autos' : 'Reasonably Priced Cars';
	}
	if (normalizeLanguage(language) === 'en') return value;
	if (dataset === 'collection' && value.includes(', ')) {
		return value.split(', ').map((part) => dataTranslations.collection?.[part] ?? part).join(', ');
	}
	// Race CSV fields contain padding after delimiters. Normalize only the
	// display lookup, not the underlying value used by locks and shared URLs.
	const lookupValue = dataset === 'track' || dataset === 'tracktype' ||
		dataset === 'track_subtype' || dataset === 'pr_stunt_name'
		? value.trim()
		: value;
	return dataTranslations[dataset]?.[lookupValue] ?? value;
}

/** Read the preference without making module import depend on a browser. */
export function getStoredLanguage(storage?: Pick<Storage, 'getItem'>): Language {
	try {
		const target = storage ?? (typeof localStorage === 'undefined' ? undefined : localStorage);
		return normalizeLanguage(target?.getItem(LANGUAGE_STORAGE_KEY));
	} catch {
		// Storage may be unavailable (for example, in a restricted browser context).
		return 'en';
	}
}

/** Persist a normalized language choice. Storage is injectable for tests/SSR. */
export function setStoredLanguage(
	language: Language,
	storage?: Pick<Storage, 'setItem'>
): Language {
	const normalized = normalizeLanguage(language);
	try {
		const target = storage ?? (typeof localStorage === 'undefined' ? undefined : localStorage);
		target?.setItem(LANGUAGE_STORAGE_KEY, normalized);
	} catch {
		// Keep the in-memory choice usable even when persistence is unavailable.
	}
	return normalized;
}
