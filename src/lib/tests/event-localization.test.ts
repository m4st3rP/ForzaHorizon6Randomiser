import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { render, screen } from '@testing-library/svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ResultCard from '../components/ResultCard.svelte';
import type { CategoryResult, Race } from '../types';
import { loadCsv } from '../utils/csv';

describe('German event result display', () => {
    afterEach(() => vi.unstubAllGlobals());

    it('renders actual padded race CSV fields in German without changing their identifiers', async () => {
        const csv = readFileSync(join(process.cwd(), 'static/data/races.csv'), 'utf8');
        vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
            ok: true,
            text: async () => csv
        }));
        const races = await loadCsv<Race>('/data/races.csv');
        const race = races.find(item => item.Name === 'Shirakawa Circuit')!;
        expect(race.Type).toBe(' Road');
        expect(race.Subtype).toBe(' Circuit');

        const show = (categoryId: string, value: string) => {
            const result: CategoryResult = {
                categoryId, label: categoryId, group: 'Track', results: [{ value }]
            };
            return render(ResultCard, { result, locked: false, ontogglelock: () => {}, language: 'de' });
        };
        const name = show('track', race.Name);
        const type = show('tracktype', race.Type);
        const subtype = show('track_subtype', race.Subtype);
        expect(screen.getByText('Shirakawa-Rundkurs')).toBeTruthy();
        expect(screen.getByText('Streckenrennen')).toBeTruthy();
        expect(screen.getByText('Rundkurs')).toBeTruthy();
        expect(race.Type).toBe(' Road');
        expect(race.Subtype).toBe(' Circuit');
        name.unmount();
        type.unmount();
        subtype.unmount();
    });

    it('renders a translated PR-stunt name and type in German', () => {
        const result: CategoryResult = {
            categoryId: 'pr_stunt_name',
            label: 'Stunt',
            group: 'PR Stunts',
            results: [{ value: 'River Split', details: 'Speed Trap' }]
        };
        render(ResultCard, { result, locked: false, ontogglelock: () => {}, language: 'de' });
        expect(screen.getByText('Flussgabel')).toBeTruthy();
        expect(screen.getByText('Blitzer')).toBeTruthy();
        expect(result.results[0].value).toBe('River Split');
    });

    it('translates each car type in broad-category details without modifying the source', () => {
        const result: CategoryResult = {
            categoryId: 'broader_car_categories',
            label: 'Category',
            group: 'Car',
            results: [{ value: 'Track & Race', details: 'Classic Racers, Extreme Track Toys' }]
        };
        render(ResultCard, { result, locked: false, ontogglelock: () => {}, language: 'de' });
        expect(screen.getByText('Klassische Racer, Extreme-Track-Toys')).toBeTruthy();
        expect(result.results[0].details).toBe('Classic Racers, Extreme Track Toys');
    });
});
