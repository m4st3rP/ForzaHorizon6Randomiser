import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { render, screen } from '@testing-library/svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ResultCard from '../components/ResultCard.svelte';
import type { CategoryResult, Race } from '../types';
import { loadCsv } from '../utils/csv';
import { adaptAppData } from '../domain/adapter';
import { roll } from '../domain/engine';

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

    it('includes the newly identified races with compatible types and German names', async () => {
        const csv = readFileSync(join(process.cwd(), 'static/data/races.csv'), 'utf8');
        vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, text: async () => csv }));
        const races = await loadCsv<Race>('/data/races.csv');
        expect(races).toHaveLength(90);
        const expected = [
            ['Edamame Circuit', 'Road', 'Circuit', 'Edamame-Rundkurs'],
            ['Edo Circuit', 'Road', 'Circuit', 'Edo-Rundkurs'],
            ['Yukimi Circuit', 'Road', 'Circuit', 'Yukimi-Rundkurs'],
            ['Shuto Charge', 'Street', 'Sprint', 'Shuto-Charge'],
            ['The Marathon', 'Street', 'Sprint', 'Der Marathon']
        ];
        for (const [name, type, subtype, german] of expected) {
            const matches = races.filter(race => race.Name === name);
            expect(matches).toHaveLength(1);
            expect(matches[0].Type.trim()).toBe(type);
            expect(matches[0].Subtype.trim()).toBe(subtype);
            const { request } = adaptAppData({
                cars: [], races, prStunts: [], carTypes: [],
                activeCategories: ['track', 'tracktype', 'track_subtype'],
                lockedResults: { track: [name] }, count: 1, seed: 'new-race'
            });
            const rolled = roll(request);
            expect(rolled.results).toHaveLength(1);
            expect(rolled.results[0].track).toBe(name);
            expect(rolled.results[0].tracktype.trim()).toBe(type);
            expect(rolled.results[0].track_subtype.trim()).toBe(subtype);
            const result: CategoryResult = {
                categoryId: 'track', label: 'Track', group: 'Track', results: [{ value: name }]
            };
            const card = render(ResultCard, { result, locked: false, ontogglelock: () => {}, language: 'de' });
            expect(screen.getByText(german)).toBeTruthy();
            card.unmount();
        }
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
