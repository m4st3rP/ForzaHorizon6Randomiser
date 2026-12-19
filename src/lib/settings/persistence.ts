import { browser } from '$app/environment';
import { writable, type Writable } from 'svelte/store';
import { migrateRandomizerSettings, normalizeLegacyLapBounds, SETTINGS_LIMITS, validateSettings, type VersionedSettings } from './settings';
import { decodeSettingsUrl } from './url';

/** Keep the canonical envelope at the legacy key so there is only one persistence source. */
export const VERSIONED_SETTINGS_KEY = 'randomizer-settings';

export type SettingsSource = 'local' | 'url' | 'default';
export interface SettingsSession {
	value: VersionedSettings | null;
	source: SettingsSource;
	errors: string[];
}

/**
 * Loads versioned local data (or migrates the legacy settings key). A valid shared
 * URL takes precedence for this session only; it is not written to storage unless
 * saveVersionedSettings is explicitly called.
 */
export function createSettingsSession(options: {
	storage?: Storage;
	url?: string;
} = {}): Writable<SettingsSession> {
	const errors: string[] = [];
	let storage = options.storage;
	if (!storage && browser) {
		try {
			storage = localStorage;
		} catch {
			errors.push('Settings storage is unavailable');
		}
	}
	let value: VersionedSettings | null = null;
	let source: SettingsSource = 'default';

	if (storage) {
		let current: string | null = null;
		try {
			current = storage.getItem(VERSIONED_SETTINGS_KEY);
			// Read the temporary key used by the earlier integration, but consolidate
			// it only on an explicit save so source data is not silently discarded.
			if (current === null) current = storage.getItem('randomizer-settings-v1');
		} catch {
			errors.push('Settings storage is unavailable');
		}
		if (current) {
			if (current.length > SETTINGS_LIMITS.documentLength) {
				errors.push(`Saved settings exceed ${SETTINGS_LIMITS.documentLength} characters`);
			} else {
			try {
				const parsed: unknown = normalizeLegacyLapBounds(JSON.parse(current));
				const checked = parsed && typeof parsed === 'object' && 'version' in parsed
					? validateSettings(parsed)
					: migrateRandomizerSettings(parsed);
				if (checked.ok) {
					value = checked.value;
					source = 'local';
				} else errors.push(...checked.errors);
			} catch {
				errors.push('Saved settings are not valid JSON');
			}
			}
		}
	}

	const urlResult = options.url ? decodeSettingsUrl(options.url) : null;
	const sharedUrlValue = urlResult?.ok ? urlResult.value : null;
	return writable({
		value: sharedUrlValue ?? value,
		source: sharedUrlValue ? 'url' : source,
		errors: [...errors, ...(urlResult && !urlResult.ok ? [urlResult.error] : [])]
	});
}

export function saveVersionedSettings(storage: Storage, value: VersionedSettings): void {
	const checked = validateSettings(value);
	if (!checked.ok) throw new TypeError(checked.errors.join('; '));
	// Mirror the legacy top-level settings fields for older consumers that still
	// parse `randomizer-settings` directly, while keeping the envelope authoritative.
	const serialized = JSON.stringify({
		...checked.value.settings,
		...checked.value
	});
	if (serialized.length > SETTINGS_LIMITS.documentLength)
		throw new TypeError(`Settings document exceeds ${SETTINGS_LIMITS.documentLength} characters`);
	storage.setItem(VERSIONED_SETTINGS_KEY, serialized);
}

/** Storage errors are returned rather than thrown so callers can keep the live session intact. */
export function trySaveVersionedSettings(
	storage: Storage,
	value: VersionedSettings
): { ok: true } | { ok: false; errors: string[] } {
	try {
		saveVersionedSettings(storage, value);
		return { ok: true };
	} catch (error) {
		return { ok: false, errors: [error instanceof Error ? error.message : String(error)] };
	}
}

/** Clears saved local settings keys safely without throwing if storage is unavailable. */
export function tryClearSavedSettings(storage: Storage): boolean {
	try {
		storage.removeItem(VERSIONED_SETTINGS_KEY);
		storage.removeItem('randomizer-settings-v1');
		return true;
	} catch {
		return false;
	}
}

