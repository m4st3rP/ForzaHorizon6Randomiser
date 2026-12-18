<script lang="ts">
	import { t, type Language } from '$lib/i18n';
	import type { CustomCategory } from '$lib/settings/settings';

	let { categories = [], onchange, language = 'en' }: {
		categories?: CustomCategory[];
		onchange: (categories: CustomCategory[]) => void;
		language?: Language;
	} = $props();
	let categoryName = $state('');
	let optionInputs = $state<Record<string, string>>({});

	const inputClass = 'w-full min-w-0 rounded-lg border border-neutral-700 bg-neutral-800 px-3 py-2 text-sm text-neutral-100 placeholder:text-neutral-500 transition-colors focus:outline-none focus:border-red-500 focus-visible:ring-2 focus-visible:ring-red-500/50';
	const buttonClass = 'inline-flex min-h-10 items-center justify-center rounded-lg border border-neutral-600 bg-neutral-800 px-3 py-2 text-sm font-medium text-neutral-100 transition-colors hover:border-red-500/60 hover:bg-neutral-700 hover:text-red-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500 disabled:cursor-not-allowed disabled:border-neutral-800 disabled:bg-neutral-900 disabled:text-neutral-500';

	function addCategory() {
		const label = categoryName.trim();
		const slug = label.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
			.replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
		if (!label || !slug) return;
		onchange([...categories, { id: `custom_${slug}`, label, values: [] }]);
		categoryName = '';
	}

	function updateCategory(id: string, update: Partial<CustomCategory>) {
		onchange(categories.map(category => category.id === id ? { ...category, ...update } : category));
	}

	function removeCategory(id: string) {
		delete optionInputs[id];
		onchange(categories.filter(entry => entry.id !== id));
	}

	function addOption(id: string) {
		const item = (optionInputs[id] ?? '').trim();
		const category = categories.find(entry => entry.id === id);
		if (!item || !category) return;
		updateCategory(id, { values: [...category.values, item] });
		optionInputs[id] = '';
	}
</script>

<section aria-labelledby="custom-categories-heading" class="space-y-3 rounded-xl border border-neutral-800 bg-neutral-950 p-4">
	<h3 id="custom-categories-heading" class="text-sm font-semibold uppercase tracking-wider text-neutral-400">{t('ui.customCategories', language)}</h3>
	<div class="flex flex-col gap-2 sm:flex-row">
		<label class="sr-only" for="new-category">{t('ui.categoryName', language)}</label>
		<input id="new-category" bind:value={categoryName} placeholder={t('ui.categoryName', language)} class={inputClass} />
		<button type="button" class={`${buttonClass} shrink-0`} onclick={addCategory} disabled={!categoryName.trim()}>{t('ui.addCategory', language)}</button>
	</div>
	{#each categories as category (category.id)}
		<div class="space-y-3 rounded-xl border border-neutral-800 bg-neutral-900 p-3">
			<div class="flex flex-wrap items-center gap-2">
				<label class="min-w-0 flex-1">
					<span class="sr-only">{t('ui.categoryName', language)}</span>
					<input aria-label={`${t('ui.categoryName', language)} ${category.label}`}
						class={inputClass}
						value={category.label}
						onchange={(event) => updateCategory(category.id, { label: (event.currentTarget as HTMLInputElement).value })}
					/>
				</label>
				<button type="button" class={buttonClass} aria-label={`${t('ui.remove', language)} ${category.label}`} onclick={() => removeCategory(category.id)}>{t('ui.remove', language)}</button>
			</div>
			<ul class="space-y-2">{#each category.values as item, i}
				<li class="flex items-center gap-2">
					<input aria-label={`${t('ui.optionFor', language)} ${category.label} ${i + 1}`}
						class={inputClass}
						value={item}
						onchange={(event) => updateCategory(category.id, {
							values: category.values.map((value, index) => index === i ? (event.currentTarget as HTMLInputElement).value : value)
						})}
					/>
					<button type="button" class={`${buttonClass} w-10 shrink-0 text-lg`} aria-label={`${t('ui.remove', language)} ${item} ${t('ui.optionFor', language)} ${category.label}`} onclick={() => {
						updateCategory(category.id, { values: category.values.filter((_, index) => index !== i) });
					}}>×</button>
				</li>
			{/each}</ul>
			<div class="flex flex-col gap-2 sm:flex-row">
				<label class="sr-only" for={`option-${category.id}`}>{t('ui.optionFor', language)} {category.label}</label>
				<input
					id={`option-${category.id}`}
					value={optionInputs[category.id] ?? ''}
					oninput={(event) => { optionInputs[category.id] = (event.currentTarget as HTMLInputElement).value; }}
					placeholder={t('ui.optionValue', language)}
					class={inputClass}
				/>
				<button type="button" class={`${buttonClass} shrink-0`} onclick={() => addOption(category.id)} disabled={!(optionInputs[category.id] ?? '').trim()}>{t('ui.addOption', language)}</button>
			</div>
		</div>
	{/each}
</section>
