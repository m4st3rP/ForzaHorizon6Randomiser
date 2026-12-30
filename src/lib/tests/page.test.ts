import { render, screen, fireEvent, waitFor, act } from '@testing-library/svelte';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import Page from '../../routes/+page.svelte';
import { setupFetchMock } from '../../../tests/mocks/fetch';
import { CATEGORIES } from '../utils/categories';
import { getStoredLanguage } from '../i18n';
import { decodeSettingsUrl, encodeSettingsUrl } from '../settings/url';
import type { RollSettings, VersionedSettings } from '../settings/settings';

// Mock $app/navigation
vi.mock('$app/navigation', () => ({
    goto: vi.fn(),
    replaceState: vi.fn()
}));

// Mock $app/environment
vi.mock('$app/environment', () => ({
    browser: true
}));

// Mock page store
vi.mock('$app/stores', () => ({
    page: {
        subscribe: vi.fn((fn: any) => {
            fn({ url: new URL('http://localhost/') });
            return () => {};
        })
    }
}));

// Mock $app/paths
vi.mock('$app/paths', () => ({
    base: ''
}));

describe('Main Page Component', () => {
    const savedSettings = () => {
        const document = JSON.parse(localStorage.getItem('randomizer-settings') || '{}');
        return document.settings ?? document;
    };

    const seedStoredSettings = (overrides: Partial<RollSettings> = {}) => {
        const current = savedSettings();
        localStorage.setItem('randomizer-settings', JSON.stringify({
            activeCategories: current.activeCategories ?? ['car_class', 'manufacturer'],
            outputCount: current.outputCount ?? 1,
            disabledAcquiredVia: current.disabledAcquiredVia ?? [],
            lockedResults: current.lockedResults ?? {},
            ...current,
            ...overrides
        }));
    };

    beforeEach(() => {
        localStorage.clear();
        window.history.replaceState({}, '', '/');
        seedStoredSettings({
            activeCategories: ['car_class', 'manufacturer'],
            outputCount: 1,
            disabledAcquiredVia: [],
            lockedResults: {}
        });
        setupFetchMock();
        vi.clearAllMocks();

        // Mock navigator.clipboard
        Object.assign(navigator, {
            clipboard: {
                writeText: vi.fn().mockImplementation(() => Promise.resolve()),
            },
        });
    });

    it('rolls for results when button is clicked', async () => {
        render(Page);
        const rollButton = await screen.findByText(/^Roll$/i, {}, { timeout: 8000 });
        await act(() => fireEvent.click(rollButton));

        await waitFor(() => {
            expect(screen.getByText('Your Event')).toBeTruthy();
        }, { timeout: 8000 });
    });

    it('respects the output count limit (1-12)', async () => {
        render(Page);
        const input = await screen.findByLabelText(/Outputs/i, {}, { timeout: 8000 }) as HTMLInputElement;

        await act(() => fireEvent.change(input, { target: { value: '15' } }));
        expect(savedSettings().outputCount).toBe(1);

        await act(() => fireEvent.change(input, { target: { value: '5' } }));
        expect(savedSettings().outputCount).toBe(5);
        const shared = decodeSettingsUrl(window.location.href);
        expect(shared.ok && shared.value.settings.outputCount).toBe(5);
    });

    it('locks results across rolls', async () => {
        render(Page);
        const rollButton = await screen.findByText(/^Roll$/i, {}, { timeout: 8000 });

        await act(() => fireEvent.click(rollButton));

        const firstResult = await waitFor(() => {
             const val = screen.getAllByText('Class').find(el => el.closest('.bg-neutral-900') && !el.closest('button'))
                ?.parentElement?.querySelector('.text-xl')?.textContent;
             if (!val) throw new Error('Result not found');
             return val;
        }, { timeout: 8000 });

        const lockButtons = await screen.findAllByTitle('Lock Category');
        await act(() => fireEvent.click(lockButtons[0]));

        expect(savedSettings().lockedResults['car_class']).toBeDefined();

        await act(() => fireEvent.click(rollButton));

        await waitFor(() => {
            const secondResult = screen.getAllByText('Class').find(el => el.closest('.bg-neutral-900') && !el.closest('button'))
                ?.parentElement?.querySelector('.text-xl')?.textContent;
            expect(secondResult).toBe(firstResult);
        }, { timeout: 8000 });
    });

    it('regression: shows grid layout for multiple outputs', async () => {
        seedStoredSettings({ outputCount: 2 });
        const { container } = render(Page);

        const rollButton = await screen.findByText(/^Roll$/i, {}, { timeout: 8000 });
        await act(() => fireEvent.click(rollButton));

        await waitFor(() => {
            const resultGrids = container.querySelectorAll('.grid-cols-1.sm\\:grid-cols-2');
            expect(resultGrids.length).toBeGreaterThan(0);
        }, { timeout: 8000 });
    });

    it('handles select all/none/default and other presets', async () => {
        render(Page);
        const allBtn = await screen.findByTitle('Select all categories', {}, { timeout: 8000 });
        const noneBtn = screen.getByTitle('Select no categories');
        const defaultBtn = screen.getByTitle('Standard balanced selection');
        const racingBtn = screen.getByTitle('Focused on the track experience');

        await act(() => fireEvent.click(screen.getByText(/^Roll$/i)));

        await act(() => fireEvent.click(noneBtn));
        expect(savedSettings().activeCategories.length).toBe(0);

        await act(() => fireEvent.click(allBtn));
        expect(savedSettings().activeCategories.length).toBe(CATEGORIES.length);

        await act(() => fireEvent.click(defaultBtn));
        expect(savedSettings().activeCategories).toContain('car_class');
        expect(savedSettings().activeCategories).toContain('weather');

        await act(() => fireEvent.click(racingBtn));
        expect(savedSettings().activeCategories).toContain('track');
        expect(savedSettings().activeCategories).not.toContain('weather');

        const playBtn = screen.getByTitle('Only Horizon Play categories');
        await act(() => fireEvent.click(playBtn));
        expect(savedSettings().activeCategories).toContain('horizon_play_type');
    });

    it('handles Acquired via filtering', async () => {
        render(Page);
        const autoshowCheckbox = await screen.findByLabelText('Autoshow', {}, { timeout: 8000 });

        await act(() => fireEvent.click(autoshowCheckbox));
        expect(savedSettings().disabledAcquiredVia).toContain('Autoshow');
    });

    it('toggles category selection', async () => {
        render(Page);
        await screen.findByText('Configuration', {}, { timeout: 8000 });

        const buttons = screen.getAllByRole('button');
        const classBtn = buttons.find(b => b.textContent?.trim() === 'Class');
        if (!classBtn) throw new Error('Class button not found');

        await act(() => fireEvent.click(classBtn));

        await waitFor(() => {
            expect(savedSettings().activeCategories).not.toContain('car_class');
        }, { timeout: 8000 });
    });

    it('shows error message on load failure', async () => {
        const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
        (global.fetch as any).mockResolvedValueOnce({
            ok: false,
            statusText: 'Server Error',
            status: 500,
            text: async () => ''
        });

        render(Page);

        const errorMsg = await screen.findByText(/Failed to load data/i, {}, { timeout: 8000 });
        expect(errorMsg).toBeTruthy();
        consoleSpy.mockRestore();
    });

    it('handles locks and unlocks all results', async () => {
        render(Page);
        const rollButton = await screen.findByText(/^Roll$/i, {}, { timeout: 8000 });
        await act(() => fireEvent.click(rollButton));

        await waitFor(() => expect(screen.queryByText('Your Event')).toBeTruthy());

        const lockAllBtn = screen.getByText('Lock All');
        const unlockAllBtn = screen.getByText('Unlock All');

        await act(() => fireEvent.click(lockAllBtn));
        expect(Object.keys(savedSettings().lockedResults).length).toBeGreaterThan(0);

        await act(() => fireEvent.click(unlockAllBtn));
        expect(Object.keys(savedSettings().lockedResults).length).toBe(0);
    });

    it('displays complex results with || separator', async () => {
        seedStoredSettings({
            activeCategories: ['specific_car']
        });

        render(Page);
        const rollButton = await screen.findByText(/^Roll$/i, {}, { timeout: 8000 });
        await act(() => fireEvent.click(rollButton));

        await waitFor(() => {
            expect(screen.getByText(/Collection:/i)).toBeTruthy();
        }, { timeout: 8000 });
    });

    it('copies link to clipboard without corrupting icon on rapid clicks', async () => {
        vi.useFakeTimers();
        try {
            render(Page);
            await act(async () => { await Promise.resolve(); });
            const rollButton = await screen.findByText(/^Roll$/i, {}, { timeout: 8000 });
            await act(() => fireEvent.click(rollButton));

            const copyBtn = await screen.findByTitle('Copy Link');
            await act(() => fireEvent.click(copyBtn));
            await act(() => fireEvent.click(copyBtn));

            expect(navigator.clipboard.writeText).toHaveBeenCalledTimes(2);
            expect(screen.getByText('Copied!')).toBeTruthy();

            await act(() => { vi.advanceTimersByTime(2100); });
            expect(screen.queryByText('Copied!')).toBeNull();
            expect(copyBtn.querySelector('svg')).toBeTruthy();
        } finally {
            vi.useRealTimers();
        }
    });

    it('keeps Touge-omitted category slots aligned and excludes them from locks', async () => {
        seedStoredSettings({ activeCategories: ['track', 'car_class'], outputCount: 12, uniqueCombinations: false });
        const originalFetch = global.fetch;
        global.fetch = vi.fn(async (input: string | URL | Request) => {
            if (input.toString().endsWith('/races.csv')) {
                return { ok: true, status: 200, text: async () => 'Name, Type, Subtype\nTouge Run,Touge,Touge\nCircuit,Circuit,Road\n' } as Response;
            }
            return originalFetch(input);
        });
        const { container } = render(Page);
        const rollButton = await screen.findByText(/^Roll$/i, {}, { timeout: 8000 });
        await act(() => fireEvent.click(rollButton));

        await screen.findAllByText('Class', {}, { timeout: 8000 });
        const classHeader = [...container.querySelectorAll('.text-xs.font-bold')]
            .find(element => element.textContent?.trim() === 'Class')!;
        const classCard = classHeader.closest('.bg-neutral-950');
        const trackHeader = [...container.querySelectorAll('.text-xs.font-bold')]
            .find(element => element.textContent?.trim() === 'Track')!;
        const trackCard = trackHeader.closest('.bg-neutral-950');
        expect(classCard).toBeTruthy();
        expect(trackCard).toBeTruthy();
        const classCells = [...classCard!.querySelectorAll('.text-xl')];
        const trackCells = [...trackCard!.querySelectorAll('.text-xl')];
        expect(classCells).toHaveLength(12);
        expect(trackCells).toHaveLength(12);
        const tougePositions = trackCells.flatMap((cell, index) => cell.textContent?.includes('Touge Run') ? [index] : []);
        expect(tougePositions.length).toBeGreaterThan(0);
        expect(tougePositions.every(index => classCells[index].textContent?.includes('---'))).toBe(true);

        await act(() => fireEvent.click(classCard!.querySelector('[title="Lock Category"]')!));
        const saved = savedSettings();
        const lockedPositions = Object.keys(saved.locks.car_class).map(Number);
        expect(lockedPositions).toHaveLength(12 - tougePositions.length);
        expect(lockedPositions.some(position => tougePositions.includes(position))).toBe(false);
        global.fetch = originalFetch;
    });

    it('keeps an unlock control for a locked category whose values are all omitted', async () => {
        seedStoredSettings({
            activeCategories: ['track', 'car_class'],
            outputCount: 2,
            uniqueCombinations: false,
            lockedResults: { car_class: ['A', 'B'] },
            locks: { car_class: { 0: 'A', 1: 'B' } }
        });
        const originalFetch = global.fetch;
        global.fetch = vi.fn(async (input: string | URL | Request) => {
            if (input.toString().endsWith('/races.csv')) {
                return { ok: true, status: 200, text: async () => 'Name, Type, Subtype\nTouge Run,Touge,Touge\n' } as Response;
            }
            return originalFetch(input);
        });
        const { container } = render(Page);
        await screen.findByText(/^Roll$/i, {}, { timeout: 8000 });
        await waitFor(() => {
            const classHeader = [...container.querySelectorAll('.text-xs.font-bold')]
                .find(element => element.textContent?.trim() === 'Class');
            expect(classHeader?.closest('.bg-neutral-950')?.querySelectorAll('.text-xl')).toHaveLength(2);
        });
        const classCard = [...container.querySelectorAll('.text-xs.font-bold')]
            .find(element => element.textContent?.trim() === 'Class')?.closest('.bg-neutral-950');
        expect([...classCard!.querySelectorAll('.text-xl')].every(cell => cell.textContent?.includes('---'))).toBe(true);

        const unlock = classCard!.querySelector<HTMLButtonElement>('[title="Unlock Category"]');
        expect(unlock).toBeTruthy();
        await act(() => fireEvent.click(unlock!));
        expect(savedSettings().locks).not.toHaveProperty('car_class');
        expect(savedSettings().lockedResults).not.toHaveProperty('car_class');
        global.fetch = originalFetch;
    });

    it('persists language selection, updates html lang, and translates category labels without changing category IDs', async () => {
        render(Page);
        await screen.findByText('Configuration');
        const language = await screen.findByRole('combobox', { name: 'Language' });
        await act(() => fireEvent.change(language, { target: { value: 'de' } }));

        expect(getStoredLanguage()).toBe('de');
        expect(document.documentElement.lang).toBe('de');
        const shared = decodeSettingsUrl(window.location.href);
        expect(shared.ok && shared.value.language).toBe('de');
        expect(await screen.findByText('Autoauswahl')).toBeTruthy();
        expect(screen.getByRole('button', { name: 'Horizon-Spezial' })).toBeTruthy();
        expect(CATEGORIES.find(category => category.id === 'horizon_special')?.group).toBe('Car');
    });

    it('keeps acquisition sources in a responsive, accessible checkbox group', async () => {
        const { container } = render(Page);
        const group = await screen.findByRole('group', { name: 'Allow Cars By Source' });
        expect(group.className).toContain('sm:grid-cols-2');
        expect(screen.getByRole('checkbox', { name: 'Autoshow' })).toBeTruthy();
        expect(container.querySelector('[aria-label="Autoshow"]')).toBeTruthy();
    });

    it('creates, edits, activates, and persists custom categories', async () => {
        render(Page);
        const categoryName = await screen.findByLabelText('Category name');
        await act(() => fireEvent.input(categoryName, { target: { value: 'My Rules' } }));
        await act(() => fireEvent.click(screen.getByRole('button', { name: 'Add category' })));
        const optionInput = screen.getByLabelText('Option for My Rules');
        await act(() => fireEvent.input(optionInput, { target: { value: 'Rule A' } }));
        await act(() => fireEvent.click(screen.getByRole('button', { name: 'Add option' })));
        const valueInput = screen.getByRole('textbox', { name: 'Option for My Rules 1' });
        await act(() => fireEvent.change(valueInput, { target: { value: 'Rule Edited' } }));
        const labelInput = screen.getByRole('textbox', { name: 'Category name My Rules' });
        await act(() => fireEvent.change(labelInput, { target: { value: 'Updated Rules' } }));
        await act(() => fireEvent.click(screen.getByRole('button', { name: 'Updated Rules' })));

        const document = JSON.parse(localStorage.getItem('randomizer-settings') || '{}');
        expect(document.customCategoryDefinitions).toEqual([{ id: 'custom_my_rules', label: 'Updated Rules', values: ['Rule Edited'] }]);
        expect(document.settings.activeCategories).toContain('custom_my_rules');
        const shared = decodeSettingsUrl(window.location.href);
        expect(shared.ok && shared.value.customCategoryDefinitions).toEqual(document.customCategoryDefinitions);
        expect(shared.ok && shared.value.settings.activeCategories).toContain('custom_my_rules');
    });

    it('loads shared seed and configuration for this session without overwriting local settings', async () => {
        const local = {
            activeCategories: ['car_class'], outputCount: 7, disabledAcquiredVia: ['DLC'], lockedResults: {}
        };
        localStorage.setItem('randomizer-settings', JSON.stringify(local));
        const shared: VersionedSettings = {
            version: 1,
            settings: {
                activeCategories: ['specific_car'], outputCount: 2, disabledAcquiredVia: [],
                lockedResults: {}, minLaps: 2, maxLaps: 8, minCarClass: 'D', maxCarClass: 'X',
                disabledTrackTypes: [], disabledTrackSubtypes: [], uniqueCombinations: true
            },
            seed: 'shared-seed',
            language: 'de',
            customCategoryDefinitions: [{ id: 'Shared', label: 'Shared', values: ['one', 'two'] }]
        };
        const shareUrl = encodeSettingsUrl(shared, `${window.location.origin}/`);
        window.history.replaceState({}, '', shareUrl);

        render(Page);
        expect(await screen.findByText('shared-seed')).toBeTruthy();
        await waitFor(() => expect(decodeSettingsUrl(window.location.href)).toMatchObject({ ok: true }));
        const decoded = decodeSettingsUrl(window.location.href);
        expect(decoded.ok && decoded.value.settings).toMatchObject(shared.settings);
        expect(decoded.ok && decoded.value.seed).toBe('shared-seed');
        expect(localStorage.getItem('randomizer-settings')).toBe(JSON.stringify(local));
        expect(screen.getByRole('button', { name: 'Auto' })).toBeTruthy();
    });

    it('preserves an explicitly empty active-category list from a shared configuration', async () => {
        const shared: VersionedSettings = {
            version: 1,
            settings: {
                activeCategories: [], outputCount: 2, disabledAcquiredVia: [],
                lockedResults: {}, minLaps: 1, maxLaps: 50, minCarClass: 'D', maxCarClass: 'X',
                disabledTrackTypes: [], disabledTrackSubtypes: [], uniqueCombinations: true
            },
            seed: 'empty-selection',
            language: 'en'
        };
        window.history.replaceState({}, '', encodeSettingsUrl(shared, `${window.location.origin}/`));
        render(Page);

        await screen.findByText('Configuration');
        expect(screen.getAllByRole('button').filter(button => button.hasAttribute('aria-pressed')
            && button.getAttribute('aria-pressed') === 'true')).toHaveLength(0);
        const decoded = decodeSettingsUrl(window.location.href);
        expect(decoded.ok && decoded.value.settings.activeCategories).toEqual([]);
    });

    it('preserves an explicitly empty active-category list from local saved settings', async () => {
        const saved: VersionedSettings = {
            version: 1,
            settings: {
                activeCategories: [], outputCount: 1, disabledAcquiredVia: [],
                lockedResults: {}, minLaps: 1, maxLaps: 50, minCarClass: 'D', maxCarClass: 'X',
                disabledTrackTypes: [], disabledTrackSubtypes: [], uniqueCombinations: true
            },
            language: 'en'
        };
        localStorage.setItem('randomizer-settings', JSON.stringify(saved));
        render(Page);
        await screen.findByText('Configuration');

        expect(screen.getAllByRole('button').filter(button => button.hasAttribute('aria-pressed')
            && button.getAttribute('aria-pressed') === 'true')).toHaveLength(0);
    });

    it('syncs positional lock changes to the share URL and restores them on reload without local writes', async () => {
        const local = {
            activeCategories: ['manufacturer'], outputCount: 5, disabledAcquiredVia: ['DLC'], lockedResults: {}
        };
        localStorage.setItem('randomizer-settings', JSON.stringify(local));
        const shared: VersionedSettings = {
            version: 1,
            settings: {
                activeCategories: ['car_class'], outputCount: 2, disabledAcquiredVia: [],
                lockedResults: {}, minLaps: 1, maxLaps: 50, minCarClass: 'D', maxCarClass: 'X',
                disabledTrackTypes: [], disabledTrackSubtypes: [], uniqueCombinations: false
            },
            seed: 'lock-share',
            language: 'en'
        };
        window.history.replaceState({}, '', encodeSettingsUrl(shared, `${window.location.origin}/`));

        const first = render(Page);
        await screen.findByText('lock-share');
        const localAfterLoad = localStorage.getItem('randomizer-settings');
        await act(() => fireEvent.click(screen.getByTitle('Lock Category')));
        const decoded = decodeSettingsUrl(window.location.href);
        expect(decoded.ok && decoded.value.settings.locks?.car_class).toBeDefined();
        expect(localStorage.getItem('randomizer-settings')).toBe(localAfterLoad);

        const shareUrl = window.location.href;
        first.unmount();
        window.history.replaceState({}, '', shareUrl);
        render(Page);
        await screen.findByText('lock-share');
        expect(await screen.findByTitle('Unlock Category')).toBeTruthy();
        expect(localStorage.getItem('randomizer-settings')).toBe(localAfterLoad);
    });

    it('does not overwrite local settings when a settings URL is malformed', async () => {
        const recoverable = {
            activeCategories: ['car_class'], outputCount: 6, disabledAcquiredVia: ['DLC'], lockedResults: {}
        };
        const original = JSON.stringify(recoverable);
        localStorage.setItem('randomizer-settings', original);
        window.history.replaceState({}, '', '/?settings=not-valid');
        render(Page);

        expect(await screen.findByRole('button', { name: 'Save these settings to this browser' })).toBeTruthy();
        expect(localStorage.getItem('randomizer-settings')).toBe(original);
    });

    it('enables unique combinations by default and exposes lap range (1-50) controls', async () => {
        render(Page);
        const minimum = await screen.findByLabelText('Minimum laps') as HTMLInputElement;
        const maximum = screen.getByLabelText('Maximum laps') as HTMLInputElement;
        const uniqueCheckbox = screen.getByRole('checkbox', { name: /No duplicate combinations/ }) as HTMLInputElement;
        expect(uniqueCheckbox.checked).toBe(true);
        expect(maximum.max).toBe('50');

        await act(() => fireEvent.change(minimum, { target: { value: '3' } }));
        await act(() => fireEvent.change(maximum, { target: { value: '9' } }));
        await act(() => fireEvent.click(uniqueCheckbox));
        const saved = JSON.parse(localStorage.getItem('randomizer-settings') || '{}');
        expect(saved.settings).toMatchObject({ minLaps: 3, maxLaps: 9, uniqueCombinations: false });
    });

    it('includes both lap-range endpoints, rejects values above 50 or inverted ranges, and resets invalid input', async () => {
        seedStoredSettings({ activeCategories: ['laps'], minLaps: 2, maxLaps: 4, outputCount: 12, uniqueCombinations: false });
        const originalFetch = global.fetch;
        global.fetch = vi.fn(async (input: string | URL | Request) => {
            if (input.toString().endsWith('/laps.csv')) {
                return { ok: true, status: 200, text: async () => 'Value\n1\n2\n3\n4\n5\n' } as Response;
            }
            return originalFetch(input);
        });
        const { unmount, container } = render(Page);
        const roll = await screen.findByText(/^Roll$/i);
        await act(() => fireEvent.click(roll));
        await waitFor(() => expect([...container.querySelectorAll('.text-xl')]
            .filter(element => /^\d+$/.test(element.textContent?.trim() ?? '')).length).toBe(12));
        const lapValues = [...container.querySelectorAll('.text-xl')]
            .map(element => element.textContent?.trim()).filter(value => /^\d+$/.test(value ?? ''));
        expect(lapValues).toContain('2');
        expect(lapValues).toContain('4');

        const minimum = screen.getByLabelText('Minimum laps') as HTMLInputElement;
        const maximum = screen.getByLabelText('Maximum laps') as HTMLInputElement;
        await act(() => fireEvent.change(minimum, { target: { value: '5' } }));
        expect(minimum.value).toBe('2');
        await act(() => fireEvent.change(maximum, { target: { value: '51' } }));
        expect(maximum.value).toBe('4');
        await act(() => fireEvent.change(maximum, { target: { value: '1' } }));
        expect(maximum.value).toBe('4');
        expect(savedSettings()).toMatchObject({ minLaps: 2, maxLaps: 4 });
        unmount();
        global.fetch = originalFetch;
    });

    it('allows empty custom categories, keeps option inputs independent, renders real label, rejects duplicates, and clears locks on deletion', async () => {
        render(Page);
        const categoryName = await screen.findByLabelText('Category name');
        await act(() => fireEvent.input(categoryName, { target: { value: 'Temporary List' } }));
        await act(() => fireEvent.click(screen.getByRole('button', { name: 'Add category' })));
        await act(() => fireEvent.input(categoryName, { target: { value: 'Second List' } }));
        await act(() => fireEvent.click(screen.getByRole('button', { name: 'Add category' })));
        expect(JSON.parse(localStorage.getItem('randomizer-settings') || '{}').customCategoryDefinitions)
            .toContainEqual({ id: 'custom_temporary_list', label: 'Temporary List', values: [] });

        const firstOptionInput = screen.getByLabelText('Option for Temporary List') as HTMLInputElement;
        const secondOptionInput = screen.getByLabelText('Option for Second List') as HTMLInputElement;
        await act(() => fireEvent.input(firstOptionInput, { target: { value: 'Same' } }));
        expect(secondOptionInput.value).toBe('');
        const addOptionButtons = screen.getAllByRole('button', { name: 'Add option' });
        await act(() => fireEvent.click(addOptionButtons[0]));
        await act(() => fireEvent.input(screen.getByLabelText('Option for Temporary List'), { target: { value: 'Same' } }));
        await act(() => fireEvent.click(addOptionButtons[0]));
        expect(await screen.findByText('Custom category values must be unique.')).toBeTruthy();
        expect(JSON.parse(localStorage.getItem('randomizer-settings') || '{}').customCategoryDefinitions[0].values)
            .toEqual(['Same']);

        await act(() => fireEvent.click(screen.getByRole('button', { name: 'Temporary List' })));
        await act(() => fireEvent.click(screen.getByText(/^Roll$/i)));
        const categoryLock = await screen.findByRole('button', { name: 'Lock Category Temporary List' });
        await act(() => fireEvent.click(categoryLock));
        expect(savedSettings().lockedResults.custom_temporary_list).toBeDefined();
        await act(() => fireEvent.click(screen.getByRole('button', { name: 'Remove Temporary List' })));
        expect(savedSettings().lockedResults).not.toHaveProperty('custom_temporary_list');
        expect(JSON.parse(localStorage.getItem('randomizer-settings') || '{}').customCategoryDefinitions)
            .toEqual([{ id: 'custom_second_list', label: 'Second List', values: [] }]);
    });

    it('matches exact stunt type details when duplicate PR stunt names exist', async () => {
        seedStoredSettings({
            activeCategories: ['pr_stunt_name', 'pr_stunt_type'],
            outputCount: 1,
            lockedResults: { pr_stunt_type: ['Danger Sign'] },
            locks: { pr_stunt_type: { 0: 'Danger Sign' } }
        });
        const originalFetch = global.fetch;
        global.fetch = vi.fn(async (input: string | URL | Request) => {
            if (input.toString().endsWith('/pr_stunts.csv')) {
                return { ok: true, status: 200, text: async () => 'Name,Type\nTea Farm,Speed Zone\nTea Farm,Danger Sign\n' } as Response;
            }
            return originalFetch(input);
        });
        const { container } = render(Page);
        await screen.findByText('Your Event', {}, { timeout: 8000 });
        const stuntHeader = [...container.querySelectorAll('.text-xs.font-bold')]
            .find(element => element.textContent?.trim() === 'Stunt')!;
        const stuntCard = stuntHeader.closest('.bg-neutral-950')!;
        expect(stuntCard.textContent).toContain('Tea Farm');
        expect(stuntCard.textContent).toContain('Danger Sign');
        expect(stuntCard.textContent).not.toContain('Speed Zone');
        global.fetch = originalFetch;
    });

    it('validates imports before asking for confirmation and applies both modern and legacy custom categories', async () => {
        render(Page);
        const jsonInput = await screen.findByRole('textbox', { name: 'Settings JSON' });
        const imported: VersionedSettings = {
            version: 1,
            settings: {
                activeCategories: ['custom_imported', 'legacy_list'], outputCount: 2, disabledAcquiredVia: [],
                lockedResults: {}, minLaps: 1, maxLaps: 50, minCarClass: 'D', maxCarClass: 'X',
                disabledTrackTypes: [], disabledTrackSubtypes: [], uniqueCombinations: true
            },
            language: 'en',
            customCategories: { legacy_list: ['One', 'Two'] },
            customCategoryDefinitions: [{ id: 'custom_imported', label: 'Imported', values: ['A', 'B'] }]
        };
        await act(() => fireEvent.input(jsonInput, { target: { value: JSON.stringify(imported) } }));
        await act(() => fireEvent.click(screen.getByRole('button', { name: 'Validate and import JSON' })));
        expect(await screen.findByText('Import validated settings? This replaces the current settings.')).toBeTruthy();
        expect(JSON.parse(localStorage.getItem('randomizer-settings') || '{}').settings.activeCategories)
            .not.toContain('custom_imported');

        await act(() => fireEvent.click(screen.getByRole('button', { name: 'Confirm and apply import' })));
        const saved = JSON.parse(localStorage.getItem('randomizer-settings') || '{}');
        expect(saved.customCategoryDefinitions).toEqual([
            { id: 'custom_imported', label: 'Imported', values: ['A', 'B'] },
            { id: 'legacy_list', label: 'legacy_list', values: ['One', 'Two'] }
        ]);
        expect(saved.settings.activeCategories).toContain('custom_imported');
        expect(saved.settings.activeCategories).toContain('legacy_list');
    });

    it('restricts rolled car classes via min/max class range controls and auto-clamps crossing bounds', async () => {
        seedStoredSettings({ activeCategories: ['car_class'], outputCount: 6, uniqueCombinations: false });
        const { container } = render(Page);
        const minClass = await screen.findByLabelText('Minimum class', {}, { timeout: 8000 }) as HTMLSelectElement;
        const maxClass = screen.getByLabelText('Maximum class') as HTMLSelectElement;
        expect(minClass.value).toBe('D');
        expect(maxClass.value).toBe('X');

        await act(() => fireEvent.change(minClass, { target: { value: 'A' } }));
        await act(() => fireEvent.change(maxClass, { target: { value: 'A' } }));
        expect(savedSettings()).toMatchObject({ minCarClass: 'A', maxCarClass: 'A' });
        const shared = decodeSettingsUrl(window.location.href);
        expect(shared.ok && shared.value.settings).toMatchObject({ minCarClass: 'A', maxCarClass: 'A' });

        await waitFor(() => {
            const classHeader = [...container.querySelectorAll('.text-xs.font-bold')]
                .find(element => element.textContent?.trim() === 'Class');
            const cells = [...(classHeader?.closest('.bg-neutral-950')?.querySelectorAll('.text-xl') ?? [])];
            expect(cells).toHaveLength(6);
            expect(cells.every(cell => cell.textContent?.trim() === 'A')).toBe(true);
        });

        // Crossing bounds clamps the paired bound automatically
        await act(() => fireEvent.change(minClass, { target: { value: 'S2' } }));
        expect(savedSettings()).toMatchObject({ minCarClass: 'S2', maxCarClass: 'S2' });
        await act(() => fireEvent.change(maxClass, { target: { value: 'C' } }));
        expect(savedSettings()).toMatchObject({ minCarClass: 'C', maxCarClass: 'C' });
    });

    it('filters track results via Allowed Track Types checkboxes and All/None actions', async () => {
        seedStoredSettings({ activeCategories: ['tracktype', 'track'], outputCount: 4, uniqueCombinations: false });
        const { container } = render(Page);
        const group = await screen.findByRole('group', { name: 'Allowed Track Types' }, { timeout: 8000 });
        expect(group).toBeTruthy();

        const disableAllBtn = screen.getByTitle('Disable all track types');
        await act(() => fireEvent.click(disableAllBtn));
        const dirtCheckbox = screen.getByRole('checkbox', { name: 'Dirt' }) as HTMLInputElement;
        expect(dirtCheckbox.checked).toBe(false);

        await act(() => fireEvent.click(dirtCheckbox));
        expect(dirtCheckbox.checked).toBe(true);
        expect(savedSettings().disabledTrackTypes).not.toContain('Dirt');

        await waitFor(() => {
            const typeHeader = [...container.querySelectorAll('.text-xs.font-bold')]
                .find(element => element.textContent?.trim() === 'Type');
            const cells = [...(typeHeader?.closest('.bg-neutral-950')?.querySelectorAll('.text-xl') ?? [])];
            expect(cells).toHaveLength(4);
            expect(cells.every(cell => cell.textContent?.trim() === 'Dirt')).toBe(true);
        });

        await act(() => fireEvent.click(screen.getByTitle('Enable all track types')));
        expect(savedSettings().disabledTrackTypes).toEqual([]);
    });

    it('filters track results via Allowed Track Subtypes checkboxes and All/None actions', async () => {
        seedStoredSettings({ activeCategories: ['track_subtype', 'track'], outputCount: 4, uniqueCombinations: false });
        const { container } = render(Page);
        const group = await screen.findByRole('group', { name: 'Allowed Track Subtypes' }, { timeout: 8000 });
        expect(group).toBeTruthy();

        await act(() => fireEvent.click(screen.getByTitle('Disable all track subtypes')));
        const circuitCheckbox = screen.getByRole('checkbox', { name: 'Circuit' }) as HTMLInputElement;
        expect(circuitCheckbox.checked).toBe(false);

        await act(() => fireEvent.click(circuitCheckbox));
        expect(circuitCheckbox.checked).toBe(true);
        expect(savedSettings().disabledTrackSubtypes).not.toContain('Circuit');
        const shared = decodeSettingsUrl(window.location.href);
        expect(shared.ok && shared.value.settings.disabledTrackSubtypes).not.toContain('Circuit');

        await waitFor(() => {
            const subtypeHeader = [...container.querySelectorAll('.text-xs.font-bold')]
                .find(element => element.textContent?.trim() === 'Subtype');
            const cells = [...(subtypeHeader?.closest('.bg-neutral-950')?.querySelectorAll('.text-xl') ?? [])];
            expect(cells).toHaveLength(4);
            expect(cells.every(cell => cell.textContent?.trim() === 'Circuit')).toBe(true);
        });

        await act(() => fireEvent.click(screen.getByTitle('Enable all track subtypes')));
        expect(savedSettings().disabledTrackSubtypes).toEqual([]);
    });

    it('resets settings, custom categories, locks, and storage errors after inline confirmation', async () => {
        localStorage.setItem('randomizer-settings', JSON.stringify({
            version: 1,
            settings: {
                activeCategories: ['car_class'], outputCount: 4, disabledAcquiredVia: ['Wheelspin'],
                lockedResults: { car_class: ['A'] }, minLaps: 1, maxLaps: 500, uniqueCombinations: false
            },
            language: 'en'
        }));
        render(Page);
        expect(await screen.findByText(/settings\.maxLaps must be an integer from 1 to 50/i)).toBeTruthy();

        await act(() => fireEvent.click(screen.getByRole('button', { name: 'Reset settings' })));
        await act(() => fireEvent.click(screen.getByRole('button', { name: 'Cancel' })));
        expect(screen.getByRole('button', { name: 'Reset settings' })).toBeTruthy();

        await act(() => fireEvent.click(screen.getByRole('button', { name: 'Reset settings' })));
        await act(() => fireEvent.click(screen.getByRole('button', { name: 'Confirm reset' })));

        await waitFor(() => {
            expect(screen.queryByText(/settings\.maxLaps/i)).toBeNull();
            const stored = JSON.parse(localStorage.getItem('randomizer-settings') || '{}');
            expect(stored.settings).toMatchObject({
                activeCategories: ['car_class', 'car_type', 'tracktype', 'season', 'time_of_day', 'weather'],
                outputCount: 1,
                disabledAcquiredVia: [],
                lockedResults: {},
                minLaps: 1,
                maxLaps: 50,
                minCarClass: 'D',
                maxCarClass: 'X',
                disabledTrackTypes: [],
                disabledTrackSubtypes: [],
                uniqueCombinations: true
            });
            expect(stored.customCategoryDefinitions).toEqual([]);
        });
    });

    it('shows a clear diagnostic and recovery action when neither Circuit nor Sprint is allowed, and updates live in German', async () => {
        seedStoredSettings({ activeCategories: ['car_class', 'tracktype'], outputCount: 1, uniqueCombinations: true });
        render(Page);
        const disableSubtypesBtn = await screen.findByTitle('Disable all track subtypes', {}, { timeout: 8000 });
        await act(() => fireEvent.click(disableSubtypesBtn));

        const status = await screen.findByRole('status', { name: 'No eligible data records found' });
        expect(status.textContent).toContain('neither Circuit nor Sprint selected');
        expect(status.textContent).toContain('Track: Type');

        // Car Class omitted slot should say unavailable (not Touge) because no track rolled
        const unavailableCells = screen.getAllByTitle('No value available for this slot');
        expect(unavailableCells.length).toBeGreaterThanOrEqual(2);
        expect(screen.queryByTitle(/Not applicable for Touge events/i)).toBeNull();

        // Switching language updates the error banner immediately without re-rolling
        const languageSelect = screen.getByRole('combobox', { name: 'Language' });
        await act(() => fireEvent.change(languageSelect, { target: { value: 'de' } }));
        expect(status.textContent).toContain('Keine geeigneten Datensätze gefunden');
        expect(status.textContent).toContain('weder Rundkurs noch Sprint ausgewählt');

        // Clicking the inline quick-fix button re-enables all track subtypes and clears the banner
        const fixButton = screen.getByRole('button', { name: 'Alle Strecken-Untertypen aktivieren' });
        await act(() => fireEvent.click(fixButton));

        await waitFor(() => {
            expect(savedSettings().disabledTrackSubtypes).toEqual([]);
            expect(screen.queryByRole('status', { name: 'Keine geeigneten Datensätze gefunden' })).toBeNull();
        });
    });

    it('explains incompatible car class ranges and resets them via the inline action', async () => {
        seedStoredSettings({ activeCategories: ['car_class'], outputCount: 1, uniqueCombinations: true });
        render(Page);
        const minClass = await screen.findByLabelText('Minimum class', {}, { timeout: 8000 }) as HTMLSelectElement;
        await act(() => fireEvent.change(minClass, { target: { value: 'X' } }));

        const status = await screen.findByRole('status', { name: 'No eligible data records found' });
        expect(status.textContent).toContain('No cars exist in the selected Car Class Range (X – X)');
        expect(status.textContent).toContain('Car: Class');

        await act(() => fireEvent.click(screen.getByRole('button', { name: 'Reset car class range' })));
        await waitFor(() => {
            expect(savedSettings()).toMatchObject({ minCarClass: 'D', maxCarClass: 'X' });
            expect(screen.queryByRole('status', { name: 'No eligible data records found' })).toBeNull();
        });
    });
});


