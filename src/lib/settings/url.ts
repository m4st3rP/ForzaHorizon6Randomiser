import { normalizeLegacyLapBounds, validateSettings, type VersionedSettings } from './settings';

export const DEFAULT_MAX_URL_LENGTH = 2000;
export const DEFAULT_MAX_URL_INPUT_LENGTH = 16_384;
const PARAMETER = 'settings';

export type UrlSettingsResult =
	| { ok: true; value: VersionedSettings }
	| { ok: false; error: string };

function encodeBase64Url(text: string): string {
	const bytes = new TextEncoder().encode(text);
	let binary = '';
	for (const byte of bytes) binary += String.fromCharCode(byte);
	return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function decodeBase64Url(value: string): string {
	const base64 = value.replace(/-/g, '+').replace(/_/g, '/');
	const binary = atob(base64 + '='.repeat((4 - base64.length % 4) % 4));
	return new TextDecoder().decode(Uint8Array.from(binary, (char) => char.charCodeAt(0)));
}

/** Encodes versioned settings into a compact URL query parameter; throws if URL exceeds maxLength. */
export function encodeSettingsUrl(value: VersionedSettings, baseUrl = '', maxLength = DEFAULT_MAX_URL_LENGTH): string {
	const checked = validateSettings(value);
	if (!checked.ok) throw new TypeError(checked.errors.join('; '));
	const url = new URL(baseUrl || '/', 'https://settings.invalid');
	url.searchParams.set(PARAMETER, encodeBase64Url(JSON.stringify(checked.value)));
	const result = baseUrl ? url.toString() : `${url.pathname}${url.search}${url.hash}`;
	if (result.length > maxLength) throw new RangeError(`Encoded URL exceeds maximum length of ${maxLength}`);
	return result;
}

/**
 * Replace only the current URL, not local storage. Call after a roll (with the new
 * seed) and after language changes so copied URLs represent the visible session.
 */
export function replaceSettingsUrl(
	value: VersionedSettings,
	currentUrl: string,
	replaceState: (url: string) => void,
	maxLength = DEFAULT_MAX_URL_LENGTH
): string {
	const nextUrl = encodeSettingsUrl(value, currentUrl, maxLength);
	replaceState(nextUrl);
	return nextUrl;
}

/** Reads the `settings` query parameter from either a full URL or a query string. */
export function decodeSettingsUrl(
	input: string,
	maxInputLength = DEFAULT_MAX_URL_INPUT_LENGTH
): UrlSettingsResult {
	// Check the raw input first: URL parsing and base64/JSON decoding can allocate
	// substantially more memory than the encoded string itself.
	if (input.length > maxInputLength)
		return { ok: false, error: `Settings URL exceeds maximum input length of ${maxInputLength}` };
	try {
		const url = new URL(input, 'https://settings.invalid/');
		const encoded = url.searchParams.get(PARAMETER);
		if (!encoded) return { ok: false, error: 'URL does not contain settings' };
		const checked = validateSettings(normalizeLegacyLapBounds(JSON.parse(decodeBase64Url(encoded))));
		return checked.ok ? checked : { ok: false, error: checked.errors.join('; ') };
	} catch (error) {
		return { ok: false, error: `Invalid settings URL: ${error instanceof Error ? error.message : String(error)}` };
	}
}
