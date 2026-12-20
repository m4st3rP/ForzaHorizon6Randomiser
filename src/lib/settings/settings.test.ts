import { describe, expect, it } from 'vitest';
import { exportSettingsJson, importSettingsJson } from './json';
import { DEFAULT_ROLL_SETTINGS, migrateRandomizerSettings, SETTINGS_LIMITS, validateSettings, type VersionedSettings } from './settings';
import { decodeSettingsUrl, encodeSettingsUrl, replaceSettingsUrl } from './url';

const sample: VersionedSettings = {
	version: 1,
	settings: {
		activeCategories: ['car_class'], outputCount: 2, disabledAcquiredVia: ['DLC'],
		lockedResults: { car_class: ['S1'] },
		minLaps: 2, maxLaps: 8, minCarClass: 'D', maxCarClass: 'X',
		disabledTrackTypes: [], disabledTrackSubtypes: [],
		uniqueCombinations: true,
		locks: { car_class: { 0: 'S1', 1: 'A' } }
	},
	seed: 'abc-123',
	language: 'en',
	customCategories: { favorites: ['one', 'two'] }
};

describe('settings foundation', () => {
	it('validates and rejects malformed settings', () => {
		expect(validateSettings(sample).ok).toBe(true);
		expect(validateSettings({ ...sample, version: 99 }).ok).toBe(false);
	});
	it('defaults new roll controls when migrating existing settings', () => {
		const migrated = migrateRandomizerSettings({
			activeCategories: sample.settings.activeCategories,
			outputCount: sample.settings.outputCount,
			disabledAcquiredVia: sample.settings.disabledAcquiredVia,
			lockedResults: sample.settings.lockedResults
		});
		expect(migrated.ok).toBe(true);
		if (!migrated.ok) return;
		expect(migrated.value.settings).toMatchObject(DEFAULT_ROLL_SETTINGS);
	});
	it('validates laps bounds and unique complete-combination mode', () => {
		expect(validateSettings({
			...sample,
			settings: { ...sample.settings, minLaps: 9, maxLaps: 2 }
		})).toMatchObject({ ok: false, errors: [expect.stringContaining('must not exceed')] });
		expect(validateSettings({
			...sample,
			settings: { ...sample.settings, uniqueCombinations: 'yes' }
		}).ok).toBe(false);
	});
	it('validates car class bounds, disabledTrackTypes, and disabledTrackSubtypes and defaults them when omitted', () => {
		expect(validateSettings({
			...sample,
			settings: {
				...sample.settings,
				minCarClass: 'B',
				maxCarClass: 'S1',
				disabledTrackTypes: ['Drag', 'Cross Country'],
				disabledTrackSubtypes: ['Sprint']
			}
		})).toMatchObject({
			ok: true,
			value: {
				settings: {
					minCarClass: 'B',
					maxCarClass: 'S1',
					disabledTrackTypes: ['Drag', 'Cross Country'],
					disabledTrackSubtypes: ['Sprint']
				}
			}
		});
		expect(validateSettings({
			...sample,
			settings: { ...sample.settings, minCarClass: 'S1', maxCarClass: 'B' }
		})).toMatchObject({ ok: false, errors: [expect.stringContaining('must not exceed')] });
		expect(validateSettings({
			...sample,
			settings: { ...sample.settings, minCarClass: 'Z' }
		}).ok).toBe(false);
		expect(validateSettings({
			...sample,
			settings: { ...sample.settings, disabledTrackTypes: Array(SETTINGS_LIMITS.disabledTrackTypes + 1).fill('Road') }
		}).ok).toBe(false);
		expect(validateSettings({
			...sample,
			settings: { ...sample.settings, disabledTrackSubtypes: Array(SETTINGS_LIMITS.disabledTrackSubtypes + 1).fill('Circuit') }
		}).ok).toBe(false);
		const withoutNewFields = {
			...sample,
			settings: {
				activeCategories: sample.settings.activeCategories,
				outputCount: sample.settings.outputCount,
				disabledAcquiredVia: sample.settings.disabledAcquiredVia,
				lockedResults: sample.settings.lockedResults,
				minLaps: 2,
				maxLaps: 8,
				uniqueCombinations: true
			}
		};
		expect(validateSettings(withoutNewFields)).toMatchObject({
			ok: true,
			value: { settings: { minCarClass: 'D', maxCarClass: 'X', disabledTrackTypes: [], disabledTrackSubtypes: [] } }
		});
	});
	it('bounds output, laps, arrays, values and seed length', () => {
		expect(validateSettings({
			...sample, settings: { ...sample.settings, outputCount: Number.MAX_SAFE_INTEGER }
		}).ok).toBe(false);
		expect(validateSettings({
			...sample, settings: { ...sample.settings, outputCount: SETTINGS_LIMITS.outputCount }
		}).ok).toBe(true);
		expect(validateSettings({
			...sample, settings: { ...sample.settings, maxLaps: SETTINGS_LIMITS.laps }
		}).ok).toBe(true);
		expect(validateSettings({
			...sample, settings: { ...sample.settings, maxLaps: SETTINGS_LIMITS.laps + 1 }
		}).ok).toBe(false);
		expect(DEFAULT_ROLL_SETTINGS.maxLaps).toBe(50);
		expect(DEFAULT_ROLL_SETTINGS.uniqueCombinations).toBe(true);
		expect(validateSettings({
			...sample, seed: 'x'.repeat(SETTINGS_LIMITS.seedLength + 1)
		}).ok).toBe(false);
		expect(validateSettings({
			...sample,
			settings: { ...sample.settings, activeCategories: Array(SETTINGS_LIMITS.activeCategories + 1).fill('car_class') }
		}).ok).toBe(false);
		expect(validateSettings({
			...sample,
			settings: { ...sample.settings, activeCategories: ['x'.repeat(SETTINGS_LIMITS.categoryIdLength + 1)] }
		}).ok).toBe(false);
	});
	it('rejects unsupported language codes and overlong JSON before parsing', () => {
		expect(validateSettings({ ...sample, language: 'fr' }).ok).toBe(false);
		expect(importSettingsJson(' '.repeat(11), 10))
			.toMatchObject({ ok: false, errors: [expect.stringContaining('maximum length')] });
	});
	it('validates position-specific locks and custom category IDs and values', () => {
		expect(validateSettings({
			...sample,
			settings: { ...sample.settings, locks: { car_class: { '-1': 'S1' } } }
		}).ok).toBe(false);
		expect(validateSettings({
			...sample,
			customCategoryDefinitions: [
				{ id: 'car_class', label: 'Shadow', values: ['A'] }
			]
		}).ok).toBe(false);
		expect(validateSettings({
			...sample,
			customCategoryDefinitions: [
				{ id: 'my_list', label: 'My list', values: ['same', 'same'] }
			]
		}).ok).toBe(false);
	});
	it('migrates the current unversioned RandomizerSettings shape', () => {
		const legacySettings = {
			activeCategories: sample.settings.activeCategories,
			outputCount: sample.settings.outputCount,
			disabledAcquiredVia: sample.settings.disabledAcquiredVia,
			lockedResults: sample.settings.lockedResults
		};
		expect(migrateRandomizerSettings(legacySettings)).toEqual({
			ok: true,
			value: {
				version: 1,
				settings: { ...legacySettings, ...DEFAULT_ROLL_SETTINGS },
				language: 'en'
			}
		});
	});
	it('round trips JSON with seed and custom categories', () => {
		expect(importSettingsJson(exportSettingsJson(sample))).toEqual({ ok: true, value: sample });
		expect(importSettingsJson('{')).toMatchObject({ ok: false });
	});
	it('round trips URL data and enforces the length limit', () => {
		const url = encodeSettingsUrl(sample, '/randomizer', 2000);
		expect(decodeSettingsUrl(url)).toEqual({ ok: true, value: sample });
		expect(() => encodeSettingsUrl(sample, '/randomizer', 5)).toThrow(RangeError);
		expect(decodeSettingsUrl('x'.repeat(100), 99)).toMatchObject({ ok: false, error: expect.stringContaining('maximum input length') });
	});
	it('updates a share URL when the session seed or language changes', () => {
		const seedAndLanguage: VersionedSettings = { ...sample, seed: 'next-roll', language: 'de' };
		let replaced = '';
		const next = replaceSettingsUrl(seedAndLanguage, 'https://example.test/?other=1', (url) => {
			replaced = url;
		});
		expect(next).toBe(replaced);
		expect(decodeSettingsUrl(next)).toMatchObject({
			ok: true,
			value: { seed: 'next-roll', language: 'de' }
		});
	});
});
