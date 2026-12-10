<script lang="ts">
	import { exportSettingsJson, importSettingsJson } from '$lib/settings/json';
	import { encodeSettingsUrl } from '$lib/settings/url';
	import type { VersionedSettings } from '$lib/settings/settings';
	import { t, type Language } from '$lib/i18n';

	let { value, onapply, onshare, language = 'en' }: {
		value: VersionedSettings;
		onapply: (value: VersionedSettings) => void;
		onshare?: (url: string) => void;
		language?: Language;
	} = $props();
	let json = $state('');
	let message = $state('');
	let shareUrl = $state('');
	let pendingImport = $state<VersionedSettings | null>(null);

	function exportJson() {
		json = exportSettingsJson(value);
		message = t('ui.exported', language);
	}
	function importJson() {
		const result = importSettingsJson(json);
		if (!result.ok) { message = result.errors.join('; '); return; }
		pendingImport = result.value;
		message = t('ui.confirmImport', language);
	}
	function confirmImport() {
		if (!pendingImport) return;
		onapply(pendingImport);
		pendingImport = null;
		message = t('ui.imported', language);
	}
	function createShareUrl() {
		try {
			const baseUrl = typeof location === 'undefined' ? '' : location.href;
			const shareBase = baseUrl ? new URL(baseUrl) : undefined;
			shareBase?.searchParams.delete('seed');
			shareUrl = encodeSettingsUrl(value, shareBase?.toString() ?? '');
			onshare?.(shareUrl);
			message = t('ui.shareCreated', language);
		} catch (error) {
			message = error instanceof Error ? error.message : String(error);
		}
	}
</script>

<section aria-label={t('ui.settingsTransfer', language)} class="space-y-2">
	<p class="text-xs text-neutral-400">{t('ui.shareNotice', language)}</p>
	<textarea bind:value={json} aria-label={t('ui.settingsJson', language)} rows="8" class="w-full"
		oninput={() => { pendingImport = null; }}></textarea>
	<div class="flex flex-wrap gap-2">
		<button type="button" onclick={exportJson}>{t('ui.exportJson', language)}</button>
		<button type="button" onclick={importJson}>{t('ui.importJson', language)}</button>
		{#if pendingImport}
			<button type="button" onclick={confirmImport}>{t('ui.applyImport', language)}</button>
		{/if}
		<button type="button" onclick={createShareUrl}>{t('ui.createShareUrl', language)}</button>
	</div>
	{#if shareUrl}<input readonly aria-label="Share URL" value={shareUrl} class="w-full" />{/if}
	<p role="status">{message}</p>
</section>
