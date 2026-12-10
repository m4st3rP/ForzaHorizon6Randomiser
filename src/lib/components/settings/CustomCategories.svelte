<script lang="ts">
	import { t, type Language } from '$lib/i18n';
	import type { CustomCategory } from '$lib/settings/settings';

	let { categories = [], onchange, language = 'en' }: {
		categories?: CustomCategory[];
		onchange: (categories: CustomCategory[]) => void;
		language?: Language;
	} = $props();
	let categoryName = $state('');
	let option = $state('');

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

	function addOption(id: string) {
		const item = option.trim();
		const category = categories.find(entry => entry.id === id);
		if (!item || !category) return;
		updateCategory(id, { values: [...category.values, item] });
		option = '';
	}
</script>

<section aria-labelledby="custom-categories-heading" class="space-y-3">
	<h3 id="custom-categories-heading" class="font-semibold">{t('ui.customCategories', language)}</h3>
	<div class="flex gap-2">
		<label class="sr-only" for="new-category">{t('ui.categoryName', language)}</label>
		<input id="new-category" bind:value={categoryName} placeholder={t('ui.categoryName', language)} />
		<button type="button" onclick={addCategory} disabled={!categoryName.trim()}>{t('ui.addCategory', language)}</button>
	</div>
	{#each categories as category (category.id)}
		<div class="rounded border border-neutral-700 p-3 space-y-2">
			<div class="flex flex-wrap justify-between gap-2">
				<label class="flex-1">
					<span class="sr-only">{t('ui.categoryName', language)}</span>
					<input aria-label={`${t('ui.categoryName', language)} ${category.label}`}
						value={category.label}
						onchange={(event) => updateCategory(category.id, { label: (event.currentTarget as HTMLInputElement).value })}
					/>
				</label>
				<button type="button" aria-label={`${t('ui.remove', language)} ${category.label}`} onclick={() => {
					onchange(categories.filter(entry => entry.id !== category.id));
				}}>{t('ui.remove', language)}</button>
			</div>
			<ul>{#each category.values as item, i}
				<li class="flex gap-2">
					<input aria-label={`${t('ui.optionFor', language)} ${category.label} ${i + 1}`}
						value={item}
						onchange={(event) => updateCategory(category.id, {
							values: category.values.map((value, index) => index === i ? (event.currentTarget as HTMLInputElement).value : value)
						})}
					/>
					<button type="button" aria-label={`${t('ui.remove', language)} ${item} ${t('ui.optionFor', language)} ${category.label}`} onclick={() => {
						updateCategory(category.id, { values: category.values.filter((_, index) => index !== i) });
					}}>×</button>
				</li>
			{/each}</ul>
			<div class="flex gap-2">
				<label class="sr-only" for={`option-${category.id}`}>{t('ui.optionFor', language)} {category.label}</label>
				<input id={`option-${category.id}`} bind:value={option} placeholder={t('ui.optionValue', language)} />
				<button type="button" onclick={() => addOption(category.id)} disabled={!option.trim()}>{t('ui.addOption', language)}</button>
			</div>
		</div>
	{/each}
</section>
