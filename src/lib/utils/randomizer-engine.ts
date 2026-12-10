import type { CategoryResult, DisplayOption } from '$lib/types';
import type { CategoryDefinition } from '$lib/types';
import { mulberry32, seedToNumber } from './selector';

export function createResults(
    categories: CategoryDefinition[],
    options: Record<string, DisplayOption[]>,
    outputCount: number,
    seed: string
): CategoryResult[] {
    const random = mulberry32(seedToNumber(seed));
    const results: CategoryResult[] = [];
    for (const category of categories) {
        const values = options[category.id] ?? [];
        if (!values.length) continue;
        const selected: DisplayOption[] = [];
        for (let index = 0; index < outputCount; index++) {
            const option = values[Math.floor(random() * values.length)];
            selected.push(option);
        }
        results.push({ categoryId: category.id, label: category.label, results: selected, group: category.group });
    }
    return results;
}
