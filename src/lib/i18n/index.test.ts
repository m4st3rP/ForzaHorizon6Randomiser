import { describe, expect, it } from 'vitest';
import {
	getStoredLanguage, normalizeLanguage, setStoredLanguage, t, translateDataValue
} from './index';

describe('localisation foundation', () => {
	it('translates stable UI keys and falls back to English or the key', () => {
		expect(t('ui.settings', 'de')).toBe('Einstellungen');
		expect(t('ui.settings', 'en')).toBe('Settings');
		expect(t('ui.dataDate', 'en')).toBe('Car Data Date');
		expect(t('ui.dataDate', 'de')).toBe('Autodatenstand');
		expect(t('ui.shareUrl', 'en')).toBe('Share URL');
		expect(t('ui.shareUrl', 'de')).toBe('Freigabelink');
		expect(t('ui.notYetTranslated', 'de')).toBe('ui.notYetTranslated');
	});

	it('keeps bundled data identifiers intact while localizing their display', () => {
		const stableSelection = 'Spring';
		expect(translateDataValue('season', stableSelection, 'de')).toBe('Frühling');
		expect(stableSelection).toBe('Spring');
		expect(translateDataValue('unknown', 'Custom value', 'de')).toBe('Custom value');
		expect(translateDataValue('season', 'Spring', 'en')).toBe('Spring');
	});

	it('covers bundled standalone option values and car taxonomy in German', () => {
		const localizedOptions: Array<[string, string, string]> = [
			['car_type', 'Classic Rally', 'Klassische Rallyeautos'],
			['car_type', 'Hot Hatch', 'Hot Hatch'],
			['broader_car_categories', 'Sports Cars', 'Sportwagen'],
			['broader_car_categories', 'Track & Race', 'Strecke & Rennen'],
			['broader_car_categories', 'Classics & Curiosities', 'Klassiker & Kuriositäten'],
			['broader_car_categories', 'Offroad & Utility', 'Offroad & Nutzfahrzeuge'],
			['horizon_special', 'Total AWD', 'Alle Allradfahrzeuge'],
			['horizon_special', 'Reasonably Prices Cars', 'Erschwingliche Autos'],
			['season', 'Autumn', 'Herbst'],
			['weather', 'Heavy Precipitation', 'Starker Niederschlag'],
			['time_of_day', 'Sunrise', 'Sonnenaufgang'],
			['stock_tuned', 'Engine Swapped', 'Motor getauscht'],
			['rarity', 'Barn Find', 'Scheunenfund'],
			['camera', 'Far Chase', 'Verfolgerkamera (weit)'],
			['drivetrain', 'Front-Wheel Drive', 'Frontantrieb'],
			['car_class', 'S2', 'S2'],
			['car_class', 'R', 'R'],
			['tracktype', 'Cross-Country', 'Querfeldeinrennen'],
			['track_subtype', 'Circuit', 'Rundkurs'],
			['race_type', 'Drag', 'Drag-Rennen'],
			['race_subtype', 'Sprint', 'Sprint'],
			['pr_stunt_type', 'Speed Trap', 'Blitzer'],
			['horizon_play_type', 'Hide & Seek', 'Versteckspiel'],
			['horizon_play_type', 'The Eliminator', 'Der Eliminator'],
			['horizon_play_type', 'Touge Showdown', 'Touge-Showdown'],
			['horizon_play_type', 'Custom Racing', 'Individuelles Rennen'],
			['horizon_play_type', 'Custom Drift', 'Individueller Drift'],
			['horizon_track_type', 'Dirt', 'Dirt-Rennen'],
			['horizon_track_type', 'Random', 'Zufällig'],
			['horizon_class', 'Random', 'Zufällig'],
			['horizon_drivetrain', 'Random', 'Zufällig'],
			['horizon_collisions', 'Off', 'Aus'],
			['countries', 'Germany', 'Deutschland'],
			['countries', 'Croatia', 'Kroatien'],
			['collection', 'Autoshow, Wheelspin', 'Autoshow, Wheelspin'],
			['add_ons', 'Car Pass', 'Autopass'],
			['add_ons', 'Welcome Pack', 'Willkommenspaket'],
			['add_ons', 'Time Attack Car Pack', 'Time-Attack-Autopaket'],
			['add_ons', 'Italian Passion Car Pack', 'Italienische-Leidenschaft-Autopaket'],
			['car_value', 'Cheap', 'Günstig'],
			['track', 'Stadium Cross-Country Circuit', 'Stadion-Querfeldeinstrecke'],
			['track', 'Legend Island Cross-Country Circuit', 'Legend-Island-Querfeldeinstrecke'],
			['track', 'Rainbow Bridge Descent', 'Rainbow-Bridge-Abfahrt']
		];

		for (const [dataset, sourceValue, expected] of localizedOptions) {
			expect(translateDataValue(dataset, sourceValue, 'de')).toBe(expected);
		}
	});

	it('uses screenshot-verified car types and race names without changing their source values', () => {
		const examples: Array<[string, string, string]> = [
			['car_type', 'Classic Racers', 'Klassische Racer'],
			['car_type', 'Eclectic Domestics', 'Eklektisches Lokales'],
			['car_type', 'Eclectics', 'Eklektisches Lokales'],
			['car_type', 'Utility Heroes', 'SUV-Heldenfahrzeuge'],
			['car_type', 'Retro Hot Hatch', 'Retro-Hot-Hatch'],
			['car_type', 'Track Toys', 'Track Toys'],
			['tracktype', ' Dirt', 'Dirt-Rennen'],
			['drivetrain', 'FWD', 'FWD'],
			['drivetrain', 'AWD', 'Allrad'],
			['horizon_drivetrain', 'RWD', 'Heckantrieb'],
			['track', 'Tokyo Railway Sprint', 'Tokio-Gleissprint'],
			['track', 'Taiyaki Scramble', 'Taiyaki-Grip-Rennen'],
			['track', 'Cherry Field Trail', 'Teppich-Phlox-Strecke'],
			['track', 'Snow Forest Cross-Country Circuit', 'Schneewald-Querfeldeinstrecke'],
			['track', 'The Titan', 'Der Titan'],
			['track', 'Rainbow Brdige Descent', 'Rainbow-Bridge-Abfahrt'],
			['track', 'Festival Nishi', 'Festivalverfolgung']
		];
		for (const [dataset, value, expected] of examples) {
			expect(translateDataValue(dataset, value, 'de')).toBe(expected);
			expect(translateDataValue(dataset, value, 'en')).toBe(value);
		}
	});

	it('preserves meaningful distinctions and official FH6 terminology in German', () => {
		for (const dataset of ['race_type', 'tracktype', 'horizon_track_type']) {
			expect(translateDataValue(dataset, 'Road', 'de')).toBe('Streckenrennen');
			expect(translateDataValue(dataset, 'Street', 'de')).toBe('Straßenrennen');
		}
		expect(translateDataValue('car_type', 'Classic Sports Cars', 'de')).not.toBe(
			translateDataValue('car_type', 'Retro Sports Cars', 'de')
		);
		expect(translateDataValue('horizon_play_type', 'Spec Racing', 'de')).toBe('Talentrennen');
		expect(translateDataValue('pr_stunt_type', 'Drift Zone', 'de')).toBe('Drift-Zone');
		expect(translateDataValue('collection', 'Collection Journal, Wheelspin', 'de'))
			.toBe('Sammeljournal, Wheelspin');
		expect(t('group.horizon_play', 'de')).toBe('Horizon-Play');
		expect(t('ui.outputs', 'de')).toBe('Ergebnisse pro Kategorie');
	});

	it('translates padded race CSV values and documented event names without changing identifiers', () => {
		const paddedType = ' Cross Country';
		const paddedSubtype = ' Circuit';
		expect(translateDataValue('tracktype', paddedType, 'de')).toBe('Querfeldeinrennen');
		expect(translateDataValue('tracktype', ' Road', 'de')).toBe('Streckenrennen');
		expect(translateDataValue('tracktype', ' Drag', 'de')).toBe('Drag-Rennen');
		expect(translateDataValue('track_subtype', paddedSubtype, 'de')).toBe('Rundkurs');
		expect(translateDataValue('track', 'Shirakawa Circuit', 'de')).toBe('Shirakawa-Rundkurs');
		expect(translateDataValue('track', 'Airfield Trail', 'de')).toBe('Flugplatz-Strecke');
		expect(translateDataValue('track', 'Wind Farm Cross-Country', 'de')).toBe('Windpark-Querfeldein');
		expect(translateDataValue('pr_stunt_name', 'River Split', 'de')).toBe('Flussgabel');
		expect(translateDataValue('pr_stunt_name', 'Highway View', 'de')).toBe('Highway-Ansicht');
		expect(translateDataValue('tracktype', paddedType, 'en')).toBe(paddedType);
		expect(translateDataValue('track', 'Unverified Circuit', 'de')).toBe('Unverified Circuit');
		expect(paddedType).toBe(' Cross Country');
	});

	it('leaves proper names and unrecognized option values unchanged', () => {
		expect(translateDataValue('race_name', 'The Goliath', 'de')).toBe('The Goliath');
		expect(translateDataValue('pr_stunt_name', 'Mt. Fuji View', 'de')).toBe('Mt. Fuji View');
		expect(translateDataValue('car_type', 'Future category', 'de')).toBe('Future category');
	});

	it('corrects the Horizon Special spelling in display without changing its stable value', () => {
		const stableValue = 'Reasonably Prices Cars';
		expect(translateDataValue('horizon_special', stableValue, 'en')).toBe('Reasonably Priced Cars');
		expect(translateDataValue('horizon_special', stableValue, 'de')).toBe('Erschwingliche Autos');
		expect(stableValue).toBe('Reasonably Prices Cars');
	});

	it('normalizes and persists language independently of application selections', () => {
		const values = new Map<string, string>();
		const storage = {
			getItem: (key: string) => values.get(key) ?? null,
			setItem: (key: string, value: string) => { values.set(key, value); }
		};
		expect(setStoredLanguage('de', storage)).toBe('de');
		expect(getStoredLanguage(storage)).toBe('de');
		expect(normalizeLanguage('fr')).toBe('en');
		expect(setStoredLanguage('fr' as 'de', storage)).toBe('en');
		expect(getStoredLanguage(storage)).toBe('en');
	});

	it('falls back gracefully when storage reads or writes throw', () => {
		const failingRead = { getItem: () => { throw new Error('storage blocked'); } };
		const failingWrite = { setItem: () => { throw new Error('storage blocked'); } };

		expect(getStoredLanguage(failingRead)).toBe('en');
		expect(setStoredLanguage('de', failingWrite)).toBe('de');
	});

	it('falls back when access to the browser localStorage property throws', () => {
		const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
		Object.defineProperty(globalThis, 'localStorage', {
			configurable: true,
			get: () => { throw new Error('storage unavailable'); }
		});

		try {
			expect(getStoredLanguage()).toBe('en');
			expect(setStoredLanguage('de')).toBe('de');
		} finally {
			if (descriptor) Object.defineProperty(globalThis, 'localStorage', descriptor);
			else delete (globalThis as { localStorage?: Storage }).localStorage;
		}
	});
});
