import { describe, expect, it } from 'vitest';
import type { Car, CarType, PrStunt, Race } from '../types';
import { adaptAppData } from './adapter';
import { diagnoseRollShortfall, formatRollDiagnostic } from './diagnostics';
import { roll } from './engine';

const cars: Car[] = [
	{ Make: 'Nissan', 'Car Name': '1999 Nissan Skyline GT-R', 'Car Type': 'Retro Sports Cars', 'Car Class': '750 A', Country: 'Japan', Collection: 'Autoshow', 'Add-Ons': '' },
	{ Make: 'Toyota', 'Car Name': '2020 Toyota GR Supra', 'Car Type': 'Modern Sports Cars', 'Car Class': '820 S1', Country: 'Japan', Collection: 'Wheelspin', 'Add-Ons': '' }
];

const races: Race[] = [
	{ Name: 'Shirakawa Circuit', Type: 'Road', Subtype: 'Circuit' },
	{ Name: 'Tokyo Railway Sprint', Type: 'Road', Subtype: 'Sprint' },
	{ Name: 'Daikoku Chase', Type: 'Street', Subtype: 'Sprint' }
];

const prStunts: PrStunt[] = [
	{ Name: 'River Split', Type: 'Speed Trap' }
];

const carTypes: CarType[] = [
	{ Car_Type: 'Retro Sports Cars', Category: 'Sports Cars' },
	{ Car_Type: 'Modern Sports Cars', Category: 'Sports Cars' }
];

function runDiagnosis(overrides: {
	activeCategories?: string[];
	count?: number;
	unique?: boolean;
	cars?: Car[];
	races?: Race[];
	prStunts?: PrStunt[];
	disabledAcquiredVia?: string[];
	minCarClass?: 'D' | 'C' | 'B' | 'A' | 'S1' | 'S2' | 'R' | 'X';
	maxCarClass?: 'D' | 'C' | 'B' | 'A' | 'S1' | 'S2' | 'R' | 'X';
	disabledTrackTypes?: string[];
	disabledTrackSubtypes?: string[];
	minLaps?: number;
	maxLaps?: number;
	baseOptions?: Record<string, string[]>;
	customCategories?: Array<{ id: string; label: string; values: string[] }>;
	lockedResults?: Record<string, string[]>;
} = {}) {
	const activeCategories = overrides.activeCategories ?? ['tracktype'];
	const activeCars = overrides.cars ?? cars;
	const activeRaces = overrides.races ?? races;
	const activeStunts = overrides.prStunts ?? prStunts;
	const disabledAcquiredVia = overrides.disabledAcquiredVia ?? [];
	const minCarClass = overrides.minCarClass ?? 'D';
	const maxCarClass = overrides.maxCarClass ?? 'X';
	const disabledTrackTypes = overrides.disabledTrackTypes ?? [];
	const disabledTrackSubtypes = overrides.disabledTrackSubtypes ?? [];
	const minLaps = overrides.minLaps ?? 1;
	const maxLaps = overrides.maxLaps ?? 50;
	const baseOptions = overrides.baseOptions ?? { laps: ['1', '2', '3'] };
	const customCategories = overrides.customCategories ?? [];

	const adapted = adaptAppData({
		cars: activeCars,
		races: activeRaces,
		prStunts: activeStunts,
		carTypes,
		baseOptions,
		activeCategories,
		count: overrides.count ?? 1,
		seed: 'diag-seed',
		disabledAcquiredVia,
		minCarClass,
		maxCarClass,
		disabledTrackTypes,
		disabledTrackSubtypes,
		lockedResults: overrides.lockedResults,
		customCategories: customCategories.map(({ id, values }) => ({ id, values })),
		unique: overrides.unique ?? true
	});
	const rolled = roll(adapted.request);
	return diagnoseRollShortfall({
		rolled,
		request: adapted.request,
		activeCategories,
		cars: activeCars,
		races: activeRaces,
		prStunts: activeStunts,
		rangedBaseOptions: baseOptions,
		customCategories,
		disabledAcquiredVia,
		minCarClass,
		maxCarClass,
		disabledTrackTypes,
		disabledTrackSubtypes,
		minLaps,
		maxLaps
	});
}

describe('roll shortfall diagnostics', () => {
	it('returns null when all requested outputs succeed or no categories are active', () => {
		expect(runDiagnosis({ activeCategories: ['tracktype', 'car_class'] })).toBeNull();
		expect(runDiagnosis({ activeCategories: [], count: 3, unique: true })).toBeNull();
	});

	it('identifies when neither Circuit nor Sprint is selected as allowed Track Subtype (EN & DE)', () => {
		const diag = runDiagnosis({
			activeCategories: ['tracktype', 'track'],
			disabledTrackSubtypes: ['Circuit', 'Sprint']
		});
		expect(diag).not.toBeNull();
		expect(diag!.issues).toHaveLength(1);
		expect(diag!.issues[0]).toMatchObject({
			id: 'no-track-subtypes',
			affectedCategoryIds: ['tracktype', 'track'],
			action: 'enable-track-subtypes'
		});

		const en = formatRollDiagnostic(diag!, 'en');
		expect(en.headline).toBe('No eligible data records found');
		expect(en.issues[0].message).toContain('neither Circuit nor Sprint selected');
		expect(en.issues[0].message).toContain('Track: Type, Track');
		expect(en.issues[0].action).toEqual({
			id: 'enable-track-subtypes',
			label: 'Enable all track subtypes'
		});

		const de = formatRollDiagnostic(diag!, 'de');
		expect(de.headline).toBe('Keine geeigneten Datensätze gefunden');
		expect(de.issues[0].message).toContain('weder Rundkurs noch Sprint ausgewählt');
		expect(de.issues[0].message).toContain('Strecke: Typ, Strecke');
		expect(de.issues[0].action?.label).toBe('Alle Strecken-Untertypen aktivieren');
	});

	it('identifies when all Track Types are disabled or when both Track Types and Subtypes are disabled', () => {
		const noTypes = runDiagnosis({
			activeCategories: ['tracktype'],
			disabledTrackTypes: ['Road', 'Street']
		});
		expect(noTypes!.issues[0]).toMatchObject({
			id: 'no-track-types',
			action: 'enable-track-types'
		});

		const noBoth = runDiagnosis({
			activeCategories: ['tracktype'],
			disabledTrackTypes: ['Road', 'Street'],
			disabledTrackSubtypes: ['Circuit', 'Sprint']
		});
		expect(noBoth!.issues[0]).toMatchObject({
			id: 'no-track-types-and-subtypes',
			action: 'reset-track-filters'
		});
		expect(formatRollDiagnostic(noBoth!, 'en').issues[0].message).toContain(
			'No track types or track subtypes are allowed'
		);
	});

	it('identifies incompatible Track Type and Subtype combinations (e.g. Street + Circuit)', () => {
		const diag = runDiagnosis({
			activeCategories: ['track'],
			disabledTrackTypes: ['Road'],
			disabledTrackSubtypes: ['Sprint']
		});
		expect(diag!.issues[0]).toMatchObject({
			id: 'incompatible-track-filters',
			action: 'reset-track-filters',
			params: {
				allowedTrackTypes: ['Street'],
				allowedTrackSubtypes: ['Circuit']
			}
		});

		const en = formatRollDiagnostic(diag!, 'en');
		expect(en.issues[0].message).toContain('Street');
		expect(en.issues[0].message).toContain('Circuit');

		const de = formatRollDiagnostic(diag!, 'de');
		expect(de.issues[0].message).toContain('Straßenrennen');
		expect(de.issues[0].message).toContain('Rundkurs');
	});

	it('distinguishes empty car sources, empty car class range, and incompatible car filters', () => {
		const noSources = runDiagnosis({
			activeCategories: ['car_class', 'car_type'],
			disabledAcquiredVia: ['Autoshow', 'Wheelspin']
		});
		expect(noSources!.issues[0]).toMatchObject({
			id: 'no-car-sources',
			action: 'enable-car-sources'
		});

		const emptyClass = runDiagnosis({
			activeCategories: ['car_class'],
			minCarClass: 'X',
			maxCarClass: 'X'
		});
		expect(emptyClass!.issues[0]).toMatchObject({
			id: 'empty-car-class-range',
			action: 'reset-car-class-range'
		});
		expect(formatRollDiagnostic(emptyClass!, 'en').issues[0].message).toContain('X – X');

		// Autoshow only has class A; Wheelspin only has class S1 -> Autoshow + S1..S1 is empty
		const incompatible = runDiagnosis({
			activeCategories: ['specific_car'],
			disabledAcquiredVia: ['Wheelspin'],
			minCarClass: 'S1',
			maxCarClass: 'S1'
		});
		expect(incompatible!.issues[0]).toMatchObject({
			id: 'incompatible-car-filters',
			action: 'reset-car-filters'
		});
	});

	it('reports multiple simultaneous empty-pool causes together', () => {
		const diag = runDiagnosis({
			activeCategories: ['car_class', 'tracktype'],
			disabledTrackSubtypes: ['Circuit', 'Sprint'],
			minCarClass: 'X',
			maxCarClass: 'X'
		});
		expect(diag!.issues.map(issue => issue.id)).toEqual([
			'no-track-subtypes',
			'empty-car-class-range'
		]);
	});

	it('identifies empty active custom categories, empty lap range, conflicting locks, and exhausted unique combinations', () => {
		const customDiag = runDiagnosis({
			activeCategories: ['custom_rules'],
			customCategories: [{ id: 'custom_rules', label: 'My Rules', values: [] }]
		});
		expect(customDiag!.issues[0]).toMatchObject({
			id: 'empty-custom-category',
			customCategoryLabel: 'My Rules'
		});
		expect(formatRollDiagnostic(customDiag!, 'en').issues[0].message).toContain('"My Rules"');

		const lapDiag = runDiagnosis({
			activeCategories: ['laps'],
			baseOptions: { laps: [] },
			minLaps: 10,
			maxLaps: 12
		});
		expect(lapDiag!.issues[0]).toMatchObject({
			id: 'empty-lap-range',
			action: 'reset-lap-range'
		});

		const lockDiag = runDiagnosis({
			activeCategories: ['track'],
			disabledTrackSubtypes: ['Circuit'],
			lockedResults: { track: ['Shirakawa Circuit'] }
		});
		expect(lockDiag!.issues[0]).toMatchObject({
			id: 'incompatible-locks',
			affectedCategoryIds: ['track'],
			action: 'unlock-all'
		});

		const uniqueDiag = runDiagnosis({
			activeCategories: ['track_subtype'],
			count: 5,
			unique: true
		});
		expect(uniqueDiag!.issues[0]).toMatchObject({
			id: 'unique-combinations-exhausted',
			action: 'disable-unique'
		});
		const formattedUnique = formatRollDiagnostic(uniqueDiag!, 'en');
		expect(formattedUnique.headline).toBe('Generated 2 of 5 requested outputs');
		expect(formattedUnique.issues[0].message).toContain('Only 2 unique combinations');
	});
});
