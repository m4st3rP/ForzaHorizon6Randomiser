import type { RandomizerSettings } from '$lib/types';
import { CATEGORIES } from '$lib/utils/categories';

export const CAR_CLASSES = ['D', 'C', 'B', 'A', 'S1', 'S2', 'R', 'X'] as const;
export type CarClass = (typeof CAR_CLASSES)[number];

export function isCarClass(value: unknown): value is CarClass {
	return typeof value === 'string' && (CAR_CLASSES as readonly string[]).includes(value);
}

export function carClassIndex(value: CarClass): number {
	return CAR_CLASSES.indexOf(value);
}

export interface RollSettings extends RandomizerSettings {
	/** Inclusive bounds for the `laps` category. */
	minLaps: number;
	maxLaps: number;
	/** Inclusive lower and upper bounds for car class filtering. */
	minCarClass: CarClass;
	maxCarClass: CarClass;
	/** Excluded race track types (empty array allows all track types). */
	disabledTrackTypes: string[];
	/** Excluded race track subtypes (empty array allows all track subtypes). */
	disabledTrackSubtypes: string[];
	/** Require unique complete combinations across output positions. */
	uniqueCombinations: boolean;
	/** Engine format: category ID -> output position -> stable selected value. */
	locks?: Record<string, Record<number, string>>;
}

export interface CustomCategory {
	id: string;
	label: string;
	values: string[];
}

export const SETTINGS_LIMITS = {
	outputCount: 12,
	laps: 50,
	seedLength: 128,
	categoryIdLength: 64,
	labelLength: 80,
	valueLength: 256,
	activeCategories: 128,
	disabledAcquiredVia: 128,
	disabledTrackTypes: 64,
	disabledTrackSubtypes: 64,
	lockedCategories: 128,
	customCategories: 64,
	valuesPerCustomCategory: 256,
	documentLength: 100_000
} as const;
export type SettingsLanguage = 'en' | 'de';

export const DEFAULT_ROLL_SETTINGS: Pick<
	RollSettings,
	'minLaps' | 'maxLaps' | 'minCarClass' | 'maxCarClass' | 'disabledTrackTypes' | 'disabledTrackSubtypes' | 'uniqueCombinations'
> = {
	minLaps: 1,
	maxLaps: 50,
	minCarClass: CAR_CLASSES[0],
	maxCarClass: CAR_CLASSES[CAR_CLASSES.length - 1],
	disabledTrackTypes: [],
	disabledTrackSubtypes: [],
	uniqueCombinations: true
};

/** Stable, shareable settings document. `customCategories` maps category IDs to selected values. */
export interface VersionedSettings {
	version: 1;
	settings: RollSettings;
	seed?: string;
	language: SettingsLanguage;
	/** Legacy/current-selection representation retained for existing integrations. */
	customCategories?: Record<string, string[]>;
	/** Complete user-defined custom category definitions; IDs must not shadow built-ins. */
	customCategoryDefinitions?: CustomCategory[];
}

export type SettingsValidation =
	| { ok: true; value: VersionedSettings }
	| { ok: false; errors: string[] };

const isRecord = (value: unknown): value is Record<string, unknown> =>
	typeof value === 'object' && value !== null && !Array.isArray(value);
const boundedStringArray = (value: unknown, maxItems: number, maxLength: number): value is string[] =>
	Array.isArray(value) && value.length <= maxItems &&
	value.every((item) => typeof item === 'string' && item.length <= maxLength);
const boundedRecord = (value: unknown, maxKeys: number): value is Record<string, unknown> =>
	isRecord(value) && Object.keys(value).length <= maxKeys;

/** Validate untrusted settings without mutating the supplied object. */
export function validateSettings(input: unknown): SettingsValidation {
	const errors: string[] = [];
	if (!isRecord(input)) return { ok: false, errors: ['Settings must be an object'] };
	if (input.version !== 1) errors.push('Unsupported settings version');
	const settings = input.settings;
	if (!isRecord(settings)) errors.push('settings must be an object');
	else {
		if (!boundedStringArray(settings.activeCategories, SETTINGS_LIMITS.activeCategories, SETTINGS_LIMITS.categoryIdLength))
			errors.push(`settings.activeCategories must contain at most ${SETTINGS_LIMITS.activeCategories} IDs of at most ${SETTINGS_LIMITS.categoryIdLength} characters`);
		if (!Number.isSafeInteger(settings.outputCount) || (settings.outputCount as number) < 1 ||
			(settings.outputCount as number) > SETTINGS_LIMITS.outputCount)
			errors.push(`settings.outputCount must be an integer from 1 to ${SETTINGS_LIMITS.outputCount}`);
		if (!boundedStringArray(settings.disabledAcquiredVia, SETTINGS_LIMITS.disabledAcquiredVia, SETTINGS_LIMITS.valueLength))
			errors.push(`settings.disabledAcquiredVia must contain at most ${SETTINGS_LIMITS.disabledAcquiredVia} values of at most ${SETTINGS_LIMITS.valueLength} characters`);
		if (!boundedRecord(settings.lockedResults, SETTINGS_LIMITS.lockedCategories) ||
			!Object.entries(settings.lockedResults as Record<string, unknown>).every(([key, values]) =>
				key.length <= SETTINGS_LIMITS.categoryIdLength &&
				boundedStringArray(values, SETTINGS_LIMITS.outputCount, SETTINGS_LIMITS.valueLength)))
			errors.push('settings.lockedResults must map strings to string arrays');
		if (settings.minLaps !== undefined &&
			(!Number.isSafeInteger(settings.minLaps) || (settings.minLaps as number) < 1 ||
				(settings.minLaps as number) > SETTINGS_LIMITS.laps))
			errors.push(`settings.minLaps must be an integer from 1 to ${SETTINGS_LIMITS.laps}`);
		if (settings.maxLaps !== undefined &&
			(!Number.isSafeInteger(settings.maxLaps) || (settings.maxLaps as number) < 1 ||
				(settings.maxLaps as number) > SETTINGS_LIMITS.laps))
			errors.push(`settings.maxLaps must be an integer from 1 to ${SETTINGS_LIMITS.laps}`);
		if (settings.minLaps !== undefined && settings.maxLaps !== undefined &&
			(settings.minLaps as number) > (settings.maxLaps as number))
			errors.push('settings.minLaps must not exceed settings.maxLaps');
		if (settings.minCarClass !== undefined && !isCarClass(settings.minCarClass))
			errors.push(`settings.minCarClass must be one of: ${CAR_CLASSES.join(', ')}`);
		if (settings.maxCarClass !== undefined && !isCarClass(settings.maxCarClass))
			errors.push(`settings.maxCarClass must be one of: ${CAR_CLASSES.join(', ')}`);
		if ((settings.minCarClass === undefined || isCarClass(settings.minCarClass)) &&
			(settings.maxCarClass === undefined || isCarClass(settings.maxCarClass))) {
			const resolvedMin = (settings.minCarClass as CarClass | undefined) ?? DEFAULT_ROLL_SETTINGS.minCarClass;
			const resolvedMax = (settings.maxCarClass as CarClass | undefined) ?? DEFAULT_ROLL_SETTINGS.maxCarClass;
			if (carClassIndex(resolvedMin) > carClassIndex(resolvedMax))
				errors.push('settings.minCarClass must not exceed settings.maxCarClass');
		}
		if (settings.disabledTrackTypes !== undefined &&
			!boundedStringArray(settings.disabledTrackTypes, SETTINGS_LIMITS.disabledTrackTypes, SETTINGS_LIMITS.valueLength))
			errors.push(`settings.disabledTrackTypes must contain at most ${SETTINGS_LIMITS.disabledTrackTypes} values of at most ${SETTINGS_LIMITS.valueLength} characters`);
		if (settings.disabledTrackSubtypes !== undefined &&
			!boundedStringArray(settings.disabledTrackSubtypes, SETTINGS_LIMITS.disabledTrackSubtypes, SETTINGS_LIMITS.valueLength))
			errors.push(`settings.disabledTrackSubtypes must contain at most ${SETTINGS_LIMITS.disabledTrackSubtypes} values of at most ${SETTINGS_LIMITS.valueLength} characters`);
		if (settings.uniqueCombinations !== undefined && typeof settings.uniqueCombinations !== 'boolean')
			errors.push('settings.uniqueCombinations must be a boolean');
		if (settings.locks !== undefined &&
			(!boundedRecord(settings.locks, SETTINGS_LIMITS.lockedCategories) ||
				!Object.entries(settings.locks as Record<string, unknown>).every(([category, positions]) =>
					category.length <= SETTINGS_LIMITS.categoryIdLength &&
					boundedRecord(positions, SETTINGS_LIMITS.outputCount) &&
					Object.entries(positions).every(([position, value]) =>
						/^(0|[1-9]\d*)$/.test(position) && Number(position) < (settings.outputCount as number) &&
						typeof value === 'string' && value.length <= SETTINGS_LIMITS.valueLength))))
			errors.push('settings.locks must map category IDs to output-position/value maps');
	}
	if (input.seed !== undefined &&
		(typeof input.seed !== 'string' || input.seed.length > SETTINGS_LIMITS.seedLength))
		errors.push(`seed must be a string of at most ${SETTINGS_LIMITS.seedLength} characters`);
	if (input.language !== undefined && input.language !== 'en' && input.language !== 'de')
		errors.push('language must be one of: en, de');
	if (input.customCategories !== undefined &&
		(!boundedRecord(input.customCategories, SETTINGS_LIMITS.customCategories) ||
			!Object.entries(input.customCategories as Record<string, unknown>).every(([id, values]) =>
				id.length > 0 && id.length <= SETTINGS_LIMITS.categoryIdLength &&
				boundedStringArray(values, SETTINGS_LIMITS.valuesPerCustomCategory, SETTINGS_LIMITS.valueLength))))
		errors.push('customCategories must map strings to string arrays');
	const builtInIds = new Set(CATEGORIES.map(({ id }) => id));
	if (boundedRecord(input.customCategories, SETTINGS_LIMITS.customCategories)) {
		for (const id of Object.keys(input.customCategories)) {
			if (!id.trim()) errors.push('customCategories IDs must not be empty');
			if (builtInIds.has(id)) errors.push(`Custom category ID "${id}" conflicts with a built-in category`);
		}
	}
	let definitions: CustomCategory[] | undefined;
	if (input.customCategoryDefinitions !== undefined) {
		if (!Array.isArray(input.customCategoryDefinitions) ||
			input.customCategoryDefinitions.length > SETTINGS_LIMITS.customCategories) {
			errors.push('customCategoryDefinitions must be an array');
		} else {
			const seenIds = new Set<string>();
			definitions = [];
			for (const [index, item] of input.customCategoryDefinitions.entries()) {
				if (!isRecord(item) || typeof item.id !== 'string' ||
					item.id.length > SETTINGS_LIMITS.categoryIdLength ||
					typeof item.label !== 'string' || item.label.length > SETTINGS_LIMITS.labelLength ||
					!boundedStringArray(item.values, SETTINGS_LIMITS.valuesPerCustomCategory, SETTINGS_LIMITS.valueLength)) {
					errors.push(`customCategoryDefinitions[${index}] must contain string id, label, and values`);
					continue;
				}
				const id = item.id.trim();
				if (!id) errors.push(`customCategoryDefinitions[${index}].id must not be empty`);
				if (!item.label.trim()) errors.push(`customCategoryDefinitions[${index}].label must not be empty`);
				if (seenIds.has(id)) errors.push(`Duplicate custom category ID "${id}"`);
				if (builtInIds.has(id)) errors.push(`Custom category ID "${id}" conflicts with a built-in category`);
				if (isRecord(input.customCategories) && id in input.customCategories)
					errors.push(`Custom category ID "${id}" is defined more than once`);
				seenIds.add(id);
				const uniqueValues = new Set(item.values);
				if (uniqueValues.size !== item.values.length)
					errors.push(`Custom category "${id}" contains duplicate values`);
				definitions.push({ id, label: item.label, values: [...item.values] });
			}
		}
	}
	if (errors.length) return { ok: false, errors };
	const raw = settings as Record<string, unknown>;
	const value: VersionedSettings = {
			version: 1,
			settings: {
				activeCategories: [...raw.activeCategories as string[]],
				outputCount: raw.outputCount as number,
				disabledAcquiredVia: [...raw.disabledAcquiredVia as string[]],
				lockedResults: Object.fromEntries(Object.entries(raw.lockedResults as Record<string, string[]>)
					.map(([key, values]) => [key, [...values]])),
				minLaps: raw.minLaps as number ?? DEFAULT_ROLL_SETTINGS.minLaps,
				maxLaps: raw.maxLaps as number ?? DEFAULT_ROLL_SETTINGS.maxLaps,
				minCarClass: (raw.minCarClass as CarClass | undefined) ?? DEFAULT_ROLL_SETTINGS.minCarClass,
				maxCarClass: (raw.maxCarClass as CarClass | undefined) ?? DEFAULT_ROLL_SETTINGS.maxCarClass,
				disabledTrackTypes: raw.disabledTrackTypes !== undefined ? [...raw.disabledTrackTypes as string[]] : [],
				disabledTrackSubtypes: raw.disabledTrackSubtypes !== undefined ? [...raw.disabledTrackSubtypes as string[]] : [],
				uniqueCombinations: raw.uniqueCombinations as boolean ?? DEFAULT_ROLL_SETTINGS.uniqueCombinations,
				...(raw.locks !== undefined ? {
					locks: Object.fromEntries(Object.entries(raw.locks as Record<string, Record<string, string>>)
						.map(([category, positions]) => [category, Object.fromEntries(Object.entries(positions)
							.map(([position, value]) => [Number(position), value]))]))
				} : {})
			},
			...(input.seed !== undefined ? { seed: input.seed as string } : {}),
			language: input.language === 'de' ? 'de' : 'en',
			...(input.customCategories !== undefined
				? { customCategories: Object.fromEntries(Object.entries(input.customCategories as Record<string, string[]>)
					.map(([key, values]) => [key, [...values]])) }
				: {}),
			...(definitions !== undefined ? { customCategoryDefinitions: definitions } : {})
		};
	if (JSON.stringify(value).length > SETTINGS_LIMITS.documentLength)
		return { ok: false, errors: [`Settings document exceeds ${SETTINGS_LIMITS.documentLength} characters`] };
	return { ok: true, value };
}

/** Upgrade the unversioned shape persisted by the current RandomizerSettings store. */
export function migrateRandomizerSettings(input: unknown): SettingsValidation {
	if (!isRecord(input)) return { ok: false, errors: ['Legacy settings must be an object'] };
	return validateSettings({
		version: 1,
		settings: {
			activeCategories: input.activeCategories,
			outputCount: input.outputCount,
			disabledAcquiredVia: input.disabledAcquiredVia,
			lockedResults: input.lockedResults,
			...(input.minLaps !== undefined ? { minLaps: input.minLaps } : {}),
			...(input.maxLaps !== undefined ? { maxLaps: input.maxLaps } : {}),
			...(input.minCarClass !== undefined ? { minCarClass: input.minCarClass } : {}),
			...(input.maxCarClass !== undefined ? { maxCarClass: input.maxCarClass } : {}),
			...(input.disabledTrackTypes !== undefined ? { disabledTrackTypes: input.disabledTrackTypes } : {}),
			...(input.disabledTrackSubtypes !== undefined ? { disabledTrackSubtypes: input.disabledTrackSubtypes } : {}),
			...(input.uniqueCombinations !== undefined ? { uniqueCombinations: input.uniqueCombinations } : {}),
			...(input.locks !== undefined ? { locks: input.locks } : {})
		},
		...(input.seed !== undefined ? { seed: input.seed } : {}),
		...(input.language !== undefined ? { language: input.language } : {}),
		...(input.customCategories !== undefined ? { customCategories: input.customCategories } : {}),
		...(input.customCategoryDefinitions !== undefined
			? { customCategoryDefinitions: input.customCategoryDefinitions }
			: {})
	});
}

const LEGACY_MAX_LAPS = 99;

/** Clamps legacy lap bounds from the earlier 1–99 limit to the current 1–50 limit without hiding invalid ranges. */
export function normalizeLegacyLapBounds(input: unknown): unknown {
	if (!isRecord(input)) return input;
	const clampBounds = (target: Record<string, unknown>): Record<string, unknown> => {
		const min = target.minLaps;
		const max = target.maxLaps;
		const minValidLegacy = min === undefined ||
			(Number.isSafeInteger(min) && (min as number) >= 1 && (min as number) <= LEGACY_MAX_LAPS);
		const maxValidLegacy = max === undefined ||
			(Number.isSafeInteger(max) && (max as number) >= 1 && (max as number) <= LEGACY_MAX_LAPS);
		if (!minValidLegacy || !maxValidLegacy) return target;
		if (min !== undefined && max !== undefined && (min as number) > (max as number)) return target;
		const needsClamp = (typeof min === 'number' && min > SETTINGS_LIMITS.laps) ||
			(typeof max === 'number' && max > SETTINGS_LIMITS.laps);
		if (!needsClamp) return target;
		return {
			...target,
			...(typeof min === 'number' ? { minLaps: Math.min(min, SETTINGS_LIMITS.laps) } : {}),
			...(typeof max === 'number' ? { maxLaps: Math.min(max, SETTINGS_LIMITS.laps) } : {})
		};
	};
	if ('version' in input && isRecord(input.settings)) {
		const nextSettings = clampBounds(input.settings);
		return nextSettings === input.settings ? input : { ...input, settings: nextSettings };
	}
	return clampBounds(input);
}

