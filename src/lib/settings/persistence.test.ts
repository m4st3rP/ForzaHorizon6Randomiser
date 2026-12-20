import { get } from 'svelte/store';
import { describe, expect, it } from 'vitest';
import { createSettingsSession, saveVersionedSettings, trySaveVersionedSettings, VERSIONED_SETTINGS_KEY } from './persistence';
import { encodeSettingsUrl } from './url';
import { SETTINGS_LIMITS, type VersionedSettings } from './settings';

const sample: VersionedSettings = {
	version: 1,
	settings: {
		activeCategories: ['cars'], outputCount: 2, disabledAcquiredVia: [], lockedResults: {},
		minLaps: 1, maxLaps: 50, minCarClass: 'D', maxCarClass: 'X',
		disabledTrackTypes: [], disabledTrackSubtypes: [],
		uniqueCombinations: true
	},
	language: 'en',
	customCategories: { favorites: ['one'] }
};

function memoryStorage(): Storage {
	const items = new Map<string, string>();
	return {
		getItem: (key) => items.get(key) ?? null,
		setItem: (key, value) => { items.set(key, value); },
		removeItem: (key) => { items.delete(key); },
		clear: () => items.clear(),
		key: (index) => [...items.keys()][index] ?? null,
		get length() { return items.size; }
	} as Storage;
}

describe('versioned settings persistence and URL precedence', () => {
	it('loads and saves versioned settings', () => {
		const storage = memoryStorage();
		saveVersionedSettings(storage, sample);
		const raw = JSON.parse(storage.getItem(VERSIONED_SETTINGS_KEY)!);
		expect(raw.version).toBe(1);
		expect(raw.activeCategories).toEqual(sample.settings.activeCategories);
		expect(get(createSettingsSession({ storage })).value).toEqual(sample);
	});

	it('migrates legacy settings without changing the existing key', () => {
		const storage = memoryStorage();
		const legacy = { activeCategories: sample.settings.activeCategories, outputCount: 2,
			disabledAcquiredVia: [], lockedResults: {} };
		storage.setItem('randomizer-settings', JSON.stringify(legacy));
		const session = get(createSettingsSession({ storage }));
		expect(session.source).toBe('local');
		expect(session.value?.settings).toMatchObject(legacy);
		expect(storage.getItem(VERSIONED_SETTINGS_KEY)).toEqual(JSON.stringify(legacy));
	});

	it('preserves valid optional legacy settings and reports unavailable storage', () => {
		const legacy = {
			...sample.settings,
			language: 'de',
			seed: 'preserve-me',
			customCategories: { favorites: ['one'] }
		};
		const storage = memoryStorage();
		storage.setItem(VERSIONED_SETTINGS_KEY, JSON.stringify(legacy));
		const migrated = get(createSettingsSession({ storage }));
		expect(migrated.value).toMatchObject({
			seed: 'preserve-me', language: 'de', customCategories: { favorites: ['one'] }
		});
		const unavailable = {
			getItem: () => { throw new Error('denied'); },
			setItem: () => { throw new Error('denied'); }
		} as unknown as Storage;
		expect(get(createSettingsSession({ storage: unavailable })).errors)
			.toContain('Settings storage is unavailable');
		expect(trySaveVersionedSettings(unavailable, sample)).toMatchObject({ ok: false });
	});

	it('rejects oversized stored payloads without attempting JSON parsing', () => {
		const storage = memoryStorage();
		storage.setItem(VERSIONED_SETTINGS_KEY, 'x'.repeat(SETTINGS_LIMITS.documentLength + 1));
		const session = get(createSettingsSession({ storage }));
		expect(session.value).toBeNull();
		expect(session.errors).toContain(`Saved settings exceed ${SETTINGS_LIMITS.documentLength} characters`);
		expect(storage.getItem(VERSIONED_SETTINGS_KEY)).toHaveLength(SETTINGS_LIMITS.documentLength + 1);
	});

	it('uses valid URL settings for the session without overwriting local settings', () => {
		const storage = memoryStorage();
		saveVersionedSettings(storage, sample);
		const previousLocal = storage.getItem(VERSIONED_SETTINGS_KEY);
		const incoming = { ...sample, settings: { ...sample.settings, outputCount: 5 } };
		const session = createSettingsSession({
			storage,
			url: encodeSettingsUrl(incoming, 'https://example.test/game')
		});
		expect(get(session).value).toEqual(incoming);
		expect(get(session).source).toBe('url');
		expect(storage.getItem(VERSIONED_SETTINGS_KEY)).toEqual(previousLocal);
		saveVersionedSettings(storage, get(session).value!);
		expect(get(createSettingsSession({ storage })).value).toEqual(incoming);
	});

	it('falls back to local settings and records an error for an invalid link', () => {
		const storage = memoryStorage();
		saveVersionedSettings(storage, sample);
		const session = get(createSettingsSession({ storage, url: 'https://example.test/?settings=not-valid-json' }));
		expect(session.value).toEqual(sample);
		expect(session.source).toBe('local');
		expect(session.errors).toHaveLength(1);
	});

	it('clamps legacy 1-99 lap bounds from local storage and shared URLs to 1-50 without errors', () => {
		const storage = memoryStorage();
		const legacySaved = {
			...sample,
			settings: { ...sample.settings, minLaps: 1, maxLaps: 99 }
		};
		storage.setItem(VERSIONED_SETTINGS_KEY, JSON.stringify(legacySaved));
		const session = get(createSettingsSession({ storage }));
		expect(session.errors).toEqual([]);
		expect(session.source).toBe('local');
		expect(session.value?.settings.maxLaps).toBe(SETTINGS_LIMITS.laps);

		const encodedLegacy = Buffer.from(JSON.stringify(legacySaved))
			.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
		const fromUrl = get(createSettingsSession({
			storage: memoryStorage(),
			url: `https://example.test/?settings=${encodedLegacy}`
		}));
		expect(fromUrl.errors).toEqual([]);
		expect(fromUrl.source).toBe('url');
		expect(fromUrl.value?.settings.maxLaps).toBe(SETTINGS_LIMITS.laps);
	});
});

