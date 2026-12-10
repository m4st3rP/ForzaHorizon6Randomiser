<script lang="ts">
    import type { CategoryDefinition } from '$lib/types';
    import { t, type Language } from '$lib/i18n';
    let { categories, activeCategories, ontoggle, language }: {
        categories: CategoryDefinition[];
        activeCategories: string[];
        ontoggle: (id: string) => void;
        language: Language;
    } = $props();
</script>

<div class="flex flex-wrap gap-2">
    {#each categories as category}
        {@const isActive = activeCategories.includes(category.id)}
        <button
            class="px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 border {isActive ? 'bg-red-500/20 border-red-500/50 text-red-400' : 'bg-neutral-950 border-neutral-800 text-neutral-500 hover:border-neutral-600 hover:text-neutral-300'}"
            aria-pressed={isActive}
            onclick={() => ontoggle(category.id)}
        >
            {t(`category.${category.id}`, language)}
        </button>
    {/each}
</div>
