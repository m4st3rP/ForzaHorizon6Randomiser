import { SETTINGS_LIMITS, validateSettings, type VersionedSettings } from './settings';

export function exportSettingsJson(value: VersionedSettings, pretty = true): string {
	const checked = validateSettings(value);
	if (!checked.ok) throw new TypeError(checked.errors.join('; '));
	return JSON.stringify(checked.value, null, pretty ? 2 : 0);
}

export function importSettingsJson(
	json: string,
	maxLength: number = SETTINGS_LIMITS.documentLength
):
	| { ok: true; value: VersionedSettings }
	| { ok: false; errors: string[] } {
	if (json.length > maxLength)
		return { ok: false, errors: [`Settings document exceeds maximum length of ${maxLength}`] };
	let parsed: unknown;
	try {
		parsed = JSON.parse(json);
	} catch (error) {
		return { ok: false, errors: [`Invalid JSON: ${error instanceof Error ? error.message : String(error)}`] };
	}
	return validateSettings(parsed);
}
