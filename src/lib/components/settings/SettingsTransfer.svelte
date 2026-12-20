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

	const inputClass = 'w-full min-w-0 rounded-lg border border-neutral-700 bg-neutral-800 px-3 py-2 text-sm text-neutral-100 placeholder:text-neutral-500 transition-colors focus:outline-none focus:border-red-500 focus-visible:ring-2 focus-visible:ring-red-500/50';
	const buttonClass = 'inline-flex min-h-10 items-center justify-center rounded-lg border border-neutral-600 bg-neutral-800 px-3 py-2 text-sm font-medium text-neutral-100 transition-colors hover:border-red-500/60 hover:bg-neutral-700 hover:text-red-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500 disabled:cursor-not-allowed disabled:border-neutral-800 disabled:bg-neutral-900 disabled:text-neutral-500';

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

<section aria-label={t('ui.settingsTransfer', language)} class="space-y-3 rounded-xl border border-neutral-800 bg-neutral-950 p-4">
	<p class="text-xs leading-relaxed text-neutral-400">{t('ui.shareNotice', language)}</p>
	<textarea bind:value={json} aria-label={t('ui.settingsJson', language)} rows="8" class={`${inputClass} block resize-y font-mono`}
		oninput={() => { pendingImport = null; }}></textarea>
	<div class="flex flex-wrap gap-2">
		<button type="button" class={buttonClass} onclick={exportJson}>{t('ui.exportJson', language)}</button>
		<button type="button" class={buttonClass} onclick={importJson}>{t('ui.importJson', language)}</button>
		{#if pendingImport}
			<button type="button" class="inline-flex min-h-10 items-center justify-center rounded-lg border border-red-500 bg-red-600 px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500" onclick={confirmImport}>{t('ui.applyImport', language)}</button>
		{/if}
		<button type="button" class={buttonClass} onclick={createShareUrl}>{t('ui.createShareUrl', language)}</button>
	</div>
	{#if shareUrl}<input readonly aria-label={t('ui.shareUrl', language)} value={shareUrl} class={inputClass} />{/if}
	<p role="status" class="text-sm text-neutral-300">{message}</p>
</section>
