<script lang="ts">
    import type { CategoryResult } from '$lib/types';
    import { t, translateDataValue, type Language } from '$lib/i18n';
    let { result, locked, ontogglelock, language }: {
        result: CategoryResult;
        locked: boolean;
        ontogglelock: (id: string) => void;
        language: Language;
    } = $props();
    let categoryLabel = $derived.by(() => {
        const key = `category.${result.categoryId}`;
        const translated = t(key, language);
        return translated === key ? result.label : translated;
    });
    function translateDetails(details: string): string {
        if (result.categoryId === 'broader_car_categories') {
            return details.split(',').map(type =>
                translateDataValue('car_type', type.trim(), language)
            ).join(', ');
        }
        const displayDetails = result.categoryId === 'pr_stunt_name'
            ? details.split(' / ').map(type => translateDataValue('pr_stunt_type', type.trim(), language)).join(' / ')
            : details;
        const collectionLabel = t('ui.collection', language);
        const addOnsLabel = t('ui.addOns', language);
        return displayDetails.split(' | ').map(part => {
            const separator = part.indexOf(':');
            if (separator < 0) return part;
            const rawLabel = part.slice(0, separator).trim();
            const value = part.slice(separator + 1).trim();
            if (rawLabel === 'Collection' || rawLabel === collectionLabel) {
                return `${collectionLabel}: ${value.split(',').map(item =>
                    translateDataValue('collection', item.trim(), language)
                ).join(', ')}`;
            }
            if (rawLabel === 'Add-Ons' || rawLabel === addOnsLabel) {
                return `${addOnsLabel}: ${value.split(',').map(item =>
                    translateDataValue('add_ons', item.trim(), language)
                ).join(', ')}`;
            }
            return part;
        }).join(' | ');
    }
</script>

<div class="bg-neutral-950 p-5 rounded-2xl border {locked ? 'border-red-500/50' : 'border-neutral-800'} flex flex-col justify-center relative group">
    {#if locked || result.results.some(option => !option.omitted)}
    <button
        class="absolute top-3 right-3 p-1.5 rounded-lg transition-colors focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500 {locked ? 'text-red-500 bg-red-500/10 opacity-100' : 'text-neutral-500 hover:text-neutral-300 bg-neutral-900 opacity-100 md:opacity-0 md:group-hover:opacity-100'}"
        onclick={() => ontogglelock(result.categoryId)}
        title={locked ? t('ui.unlockCategory', language) : t('ui.lockCategory', language)}
        aria-label={locked ? `${t('ui.unlockCategory', language)} ${categoryLabel}` : `${t('ui.lockCategory', language)} ${categoryLabel}`}
    >
        {#if locked}
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
        {:else}
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 9.9-1"></path></svg>
        {/if}
    </button>
    {/if}
    <div class="text-xs font-bold {locked ? 'text-red-500/70' : 'text-neutral-500'} uppercase tracking-wider mb-2 pr-8">{categoryLabel}</div>
    <div class={result.results.length > 1 ? 'grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1' : 'space-y-1'}>
        {#each result.results as res}
            <div
                class="text-xl md:text-2xl font-semibold text-neutral-100 min-w-0 break-words"
                title={res.omitted
                    ? t((res.omittedReason === 'touge' || (res.omittedReason === undefined && result.categoryId === 'car_class'))
                        ? 'ui.omittedTougeClass'
                        : 'ui.omittedUnavailable', language)
                    : undefined}
            >
                {res.omitted ? '---' : translateDataValue(result.categoryId, res.value, language) || '---'}
                {#if res.details}
                    <span class="block text-sm md:text-base font-normal text-neutral-400 mt-1">{translateDetails(translateDataValue(result.categoryId, res.details, language))}</span>
                {/if}
            </div>
        {/each}
    </div>
</div>
