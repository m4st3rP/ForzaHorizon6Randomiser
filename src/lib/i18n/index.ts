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
		'ui.dataDate': 'Data Date',
		'ui.collection': 'Collection',
		'ui.addOns': 'Add-Ons',
		'ui.lockCategory': 'Lock Category',
		'ui.unlockCategory': 'Unlock Category',
		'ui.minLaps': 'Minimum laps',
		'ui.maxLaps': 'Maximum laps',
		'ui.uniqueCombinations': 'Require unique complete combinations',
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
		'ui.dataDate': 'Datenstand',
		'ui.collection': 'Sammlung',
		'ui.addOns': 'Erweiterungen',
		'ui.lockCategory': 'Kategorie sperren',
		'ui.unlockCategory': 'Kategorie entsperren',
		'ui.minLaps': 'Mindestrunden',
		'ui.maxLaps': 'Maximalrunden',
		'ui.uniqueCombinations': 'Nur vollständige, einzigartige Kombinationen',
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
		'category.drivetrain': 'Antrieb',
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
		'category.horizon_drivetrain': 'Antrieb',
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
		'Classic Racers': 'Klassische Rennwagen', 'Classic Rally': 'Klassische Rallyewagen',
		'Classic Sports Cars': 'Klassische Sportwagen', 'Cult Cars': 'Kultautos',
		'Drift Cars': 'Driftwagen', Eclectics: 'Außergewöhnliche Autos',
		'Eclectic Domestics': 'Ungewöhnliche Alltagsautos',
		'Electic Domestics': 'Ungewöhnliche Alltagsautos',
		'Extreme Track Toys': 'Extreme Rennstreckenautos', 'GT Cars': 'GT-Wagen',
		'Hot Hatch': 'Kompaktsportler', Hypercars: 'Hypercars',
		'Modern Muscle': 'Moderne Muscle-Cars', 'Modern Rally': 'Moderne Rallyewagen',
		'Modern Sports Cars': 'Moderne Sportwagen', 'Modern Super Saloons': 'Moderne Supersportlimousinen',
		'Modern Supercars': 'Moderne Supersportwagen', Offroad: 'Geländewagen',
		"Pickups & 4x4's": 'Pick-ups und Geländewagen', 'Rally Monsters': 'Rallye-Monster',
		'Rare Classics': 'Seltene Klassiker', 'Retro Hot Hatch': 'Retro-Kompaktsportler',
		'Retro Muscle': 'Retro-Muscle-Cars', 'Retro Racers': 'Retro-Rennwagen',
		'Retro Rally': 'Retro-Rallyewagen', 'Retro Sports Cars': 'Retro-Sportwagen',
		'Retro Saloons': 'Retro-Limousinen', 'Retro Super Saloons': 'Retro-Sportlimousinen',
		'Retro Supercars': 'Retro-Supersportwagen',
		'Rods and Customs': 'Hot Rods und Umbauten',
		'Sports Utility Heroes': 'Geländewagen-Ikonen', 'Super GT': 'Super-GT-Wagen',
		'Super Hot Hatch': 'Super-Kompaktsportler', 'Track Toys': 'Rennstreckenautos',
		UTVs: 'UTVs', 'Unlimited Buggies': 'Unlimited-Buggys',
		'Unlimited Offroad': 'Unlimited-Geländewagen', 'Utility Heroes': 'Nutzfahrzeug-Ikonen',
		"UTV's": 'UTVs', 'Vans and Utility': 'Transporter und Nutzfahrzeuge'
	},
	broader_car_categories: {
		Buggies: 'Buggys', Muscle: 'Muscle-Cars', 'Track Toys': 'Rennstreckenautos',
		Rally: 'Rallye', 'Sports Cars': 'Sportwagen', 'Fun Stuff': 'Spaßfahrzeuge',
		GT: 'GT-Wagen', 'Hot Hatch': 'Kompaktsportler', Supercars: 'Supersportwagen',
		Saloons: 'Limousinen', Offroad: 'Geländewagen'
	},
	countries: {
		'United States': 'Vereinigte Staaten', USA: 'USA', 'United Kingdom': 'Vereinigtes Königreich',
		Germany: 'Deutschland', Italy: 'Italien', France: 'Frankreich', Japan: 'Japan',
		Sweden: 'Schweden', Australia: 'Australien', Canada: 'Kanada', Spain: 'Spanien',
		Netherlands: 'Niederlande', Belgium: 'Belgien', Austria: 'Österreich', UK: 'Vereinigtes Königreich',
		Switzerland: 'Schweiz', China: 'China', Korea: 'Korea', Mexico: 'Mexiko',
		'New Zealand': 'Neuseeland', Argentina: 'Argentinien', Brazil: 'Brasilien',
		Denmark: 'Dänemark', Finland: 'Finnland', India: 'Indien', Ireland: 'Irland',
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
		Road: 'Streckenrennen', Dirt: 'Schotterrennen', Drag: 'Beschleunigungsrennen',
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
		'Rear-Wheel Drive': 'Heckantrieb', AWD: 'Allradantrieb', FWD: 'Frontantrieb', RWD: 'Heckantrieb'
	},
	car_class: { D: 'D', C: 'C', B: 'B', A: 'A', S1: 'S1', S2: 'S2', X: 'X' },
	car_value: { Cheap: 'Günstig', 'Mid-Range': 'Mittlerer Preis', Expensive: 'Teuer' },
	track: {
		'Shirakawa Circuit': 'Shirakawa-Rundkurs',
		'Airfield Trail': 'Flugplatz-Strecke',
		'Wind Farm Cross-Country': 'Windpark-Querfeldein'
	},
	tracktype: {
		Road: 'Streckenrennen', Dirt: 'Schotterrennen', Street: 'Straßenrennen',
		'Cross Country': 'Querfeldeinrennen', 'Cross-Country': 'Querfeldeinrennen',
		Drag: 'Beschleunigungsrennen', Touge: 'Touge'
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
		'Touge Showdown': 'Touge-Duell', 'Horizon Drift': 'Horizon-Drift',
		'The Eliminator': 'Eliminator', 'Hide & Seek': 'Versteckspiel',
		'Custom Racing': 'Benutzerdefiniertes Rennen', 'Custom Drift': 'Benutzerdefiniertes Driften',
		'Series Champions Leaderboards': 'Serienmeister-Bestenlisten'
	},
	horizon_track_type: {
		Road: 'Streckenrennen', Dirt: 'Schotterrennen', 'Cross-Country': 'Querfeldeinrennen', Street: 'Straßenrennen'
	},
	horizon_class: { Random: 'Zufällig' },
	horizon_drivetrain: { Random: 'Zufällig' },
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
