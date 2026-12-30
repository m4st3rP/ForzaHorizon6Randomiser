<script lang="ts">
    import { onDestroy, onMount } from 'svelte';
    import { replaceState as kitReplaceState } from '$app/navigation';
    import { base } from '$app/paths';
    import logo from '$lib/assets/favicon.svg';
    import { loadCsv } from '$lib/utils/csv';
    import { generateSeed } from '$lib/utils/selector';
    import { CATEGORIES } from '$lib/utils/categories';
    import CategoryControls from '$lib/components/CategoryControls.svelte';
    import MarqueeText from '$lib/components/MarqueeText.svelte';
    import ResultCard from '$lib/components/ResultCard.svelte';
    import RollStatusBanner from '$lib/components/RollStatusBanner.svelte';
    import { collectAcquisitionSources, collectTrackSubtypes, collectTrackTypes, deriveOptions, filterCars, filterRaces, parseDisplayOption } from '$lib/utils/options';
    import { adaptAppData } from '$lib/domain/adapter';
    import { diagnoseRollShortfall, formatRollDiagnostic, type RecoveryActionId, type RollDiagnostic } from '$lib/domain/diagnostics';
    import { roll as rollDomain } from '$lib/domain/engine';
    import { writable, get } from 'svelte/store';
    import { createSettingsSession, tryClearSavedSettings, trySaveVersionedSettings, type SettingsSession, type SettingsSource } from '$lib/settings/persistence';
    import { CAR_CLASSES, carClassIndex, DEFAULT_ROLL_SETTINGS, isCarClass, SETTINGS_LIMITS, type CarClass, type CustomCategory, type RollSettings, type VersionedSettings } from '$lib/settings/settings';
    import { replaceSettingsUrl } from '$lib/settings/url';
    import CustomCategories from '$lib/components/settings/CustomCategories.svelte';
    import SettingsTransfer from '$lib/components/settings/SettingsTransfer.svelte';
    import { getStoredLanguage, setStoredLanguage, SUPPORTED_LANGUAGES, t, translateDataValue, normalizeLanguage, type Language } from '$lib/i18n';
    import type { Car, Race, PrStunt, CategoryResult, CarType, OptionData, DisplayOption } from '$lib/types';

    const DEFAULT_ACTIVE_CATEGORIES = ['car_class', 'car_type', 'tracktype', 'season', 'time_of_day', 'weather'];
    const settingsStore = writable<RollSettings>({
        activeCategories: [], outputCount: 1, disabledAcquiredVia: [], lockedResults: {},
        ...DEFAULT_ROLL_SETTINGS,
        disabledTrackTypes: [...DEFAULT_ROLL_SETTINGS.disabledTrackTypes],
        disabledTrackSubtypes: [...DEFAULT_ROLL_SETTINGS.disabledTrackSubtypes]
    });
    let language: Language = $state('en');
    let cars: Car[] = $state([]);
    let races: Race[] = $state([]);
    let prStunts: PrStunt[] = $state([]);
    let carTypes: CarType[] = $state([]);
    let dataDate: string = $state('');
    let loading = $state(true);
    let error: string | null = $state(null);

    let unlockedResults: CategoryResult[] = $state([]);
    let resultPositions: Record<string, number[]> = $state({});
    let results = $derived.by(() => {
        const activeCatIds = $settingsStore.activeCategories || [];
        return unlockedResults.map(r => {
            if ($settingsStore.lockedResults[r.categoryId] && !$settingsStore.locks?.[r.categoryId] && activeCatIds.includes(r.categoryId)) {
                return {
                    ...r,
                    results: $settingsStore.lockedResults[r.categoryId].map(parseDisplayOption)
                };
            }
            return r;
        }).filter(r => activeCatIds.includes(r.categoryId));
    });
    let currentSeed: string = $state('');
    let customCategoryDefinitions: CustomCategory[] = $state([]);
    let sessionSource: SettingsSource = $state('default');
    let settingsReady = false;
    let preserveStoredSettings = $state(false);
    let rollDiagnostic: RollDiagnostic | null = $state(null);
    let rollExtraMessages: string[] = $state([]);
    let formattedRollDiagnostic = $derived(
        rollDiagnostic ? formatRollDiagnostic(rollDiagnostic, language, customCategoryDefinitions) : null
    );
    let settingsError: string = $state('');
    let confirmingReset = $state(false);
    let linkCopied = $state(false);
    let copyResetTimer: ReturnType<typeof setTimeout> | undefined;

    // Extracted dynamic options
    let allAcquiredViaMethods: string[] = $state([]);
    let allTrackTypes: string[] = $state([]);
    let allTrackSubtypes: string[] = $state([]);

    // Base options from simple CSVs
    let baseOptions: Record<string, string[]> = $state({});

    // Filtered cars and races based on active filters
    let filteredCars = $derived(filterCars(
        cars,
        $settingsStore.disabledAcquiredVia || [],
        $settingsStore.minCarClass,
        $settingsStore.maxCarClass
    ));
    let filteredRaces = $derived(filterRaces(
        races,
        $settingsStore.disabledTrackTypes || [],
        $settingsStore.disabledTrackSubtypes || []
    ));

    // Memoize derived option lookups across repeated rolls with unchanged filters
    let cachedOptionsKey = '';
    let cachedOptions: Record<string, DisplayOption[]> = {};
    function getRollOptions(
        disabledAcquiredVia: string[],
        minCarClass: CarClass,
        maxCarClass: CarClass,
        disabledTrackTypes: string[],
        disabledTrackSubtypes: string[]
    ): Record<string, DisplayOption[]> {
        const key = `${cars.length}|${races.length}|${prStunts.length}|${carTypes.length}|${Object.keys(baseOptions).length}|${disabledAcquiredVia.join('\0')}|${minCarClass}|${maxCarClass}|${disabledTrackTypes.join('\0')}|${disabledTrackSubtypes.join('\0')}`;
        if (key !== cachedOptionsKey) {
            cachedOptions = deriveOptions(
                filterCars(cars, disabledAcquiredVia, minCarClass, maxCarClass),
                filterRaces(races, disabledTrackTypes, disabledTrackSubtypes),
                prStunts, carTypes, baseOptions
            );
            cachedOptionsKey = key;
        }
        return cachedOptions;
    }

    function extractCustomCategories(document: VersionedSettings): CustomCategory[] {
        const definitions = [...(document.customCategoryDefinitions ?? [])];
        const definedIds = new Set(definitions.map(category => category.id));
        if (document.customCategories) {
            for (const [id, values] of Object.entries(document.customCategories)) {
                if (definedIds.has(id)) continue;
                definitions.push({ id, label: id, values: [...values] });
                definedIds.add(id);
            }
        }
        return definitions;
    }

    function replaceBrowserUrl(url: string) {
        try {
            kitReplaceState(url, {});
        } catch {
            // Router may not be initialized yet (e.g. during initial hydration or tests)
        }
        const resolved = new URL(url, window.location.href).href;
        if (window.location.href !== resolved) {
            window.history.replaceState({}, '', url);
        }
    }

    $effect(() => {
        if (typeof document !== 'undefined') {
            document.documentElement.lang = language;
        }
    });

    onDestroy(() => {
        if (copyResetTimer) clearTimeout(copyResetTimer);
    });

    function currentSettingsDocument(seed = currentSeed, settings = get(settingsStore)): VersionedSettings {
        return {
            version: 1,
            settings,
            ...(seed ? { seed } : {}),
            language,
            customCategoryDefinitions
        };
    }

    function persistLocalSettings(settings = get(settingsStore)) {
        if (!settingsReady || sessionSource === 'url' || preserveStoredSettings) return;
        try {
            const saved = trySaveVersionedSettings(localStorage, currentSettingsDocument(currentSeed, settings));
            settingsError = saved.ok ? '' : saved.errors.join('; ');
        } catch {
            settingsError = tr('ui.storageUnavailable');
        }
    }

    settingsStore.subscribe(settings => {
        if (!settingsReady) return;
        if (currentSeed && !loading && !error) {
            roll(currentSeed, settings);
        } else {
            persistLocalSettings(settings);
            syncCurrentSettingsUrl(settings);
        }
    });

    onMount(async () => {
        const incomingUrl = new URL(window.location.href);
        const hasSharedConfig = incomingUrl.searchParams.has('settings');
        const hasLegacySeed = incomingUrl.searchParams.has('seed');
        let initial: SettingsSession = { value: null, source: 'default', errors: [] };
        try {
            initial = get(createSettingsSession({ url: hasSharedConfig ? window.location.href : undefined }));
        } catch {
            initial.errors = [tr('ui.storageUnavailable')];
        }
        sessionSource = hasSharedConfig || hasLegacySeed ? 'url' : initial.source;
        preserveStoredSettings = initial.errors.length > 0;
        settingsError = initial.errors.join('; ');
        const saved = initial.value;
        if (saved) {
            settingsStore.set(saved.settings);
            customCategoryDefinitions = extractCustomCategories(saved);
            language = normalizeLanguage(saved.language);
        } else {
            language = getStoredLanguage();
        }
        settingsReady = true;
        try {
            // First load the main datasets
            const [loadedCars, loadedRaces, loadedPrStunts, loadedCarTypes] = await Promise.all([
                loadCsv<Car>(`${base}/data/cars.csv`),
                loadCsv<Race>(`${base}/data/races.csv`),
                loadCsv<PrStunt>(`${base}/data/pr_stunts.csv`),
                loadCsv<CarType>(`${base}/data/car_type_mapping.csv`),
            ]);
            cars = loadedCars;
            races = loadedRaces;
            prStunts = loadedPrStunts;
            carTypes = loadedCarTypes;

            // Load the small standalone option lists (car_class is derived from cars.csv)
            const simpleCategories = [
                'stock_tuned', 'car_value', 'drivetrain',
                'rarity', 'camera', 'laps', 'season', 'weather', 'time_of_day',
                'horizon_play_type', 'horizon_track_type', 'horizon_class', 'horizon_drivetrain', 'horizon_collisions',
                'horizon_special'
            ];

            await Promise.all(simpleCategories.map(async (catId) => {
                const data = await loadCsv<OptionData>(`${base}/data/${catId}.csv`);
                baseOptions[catId] = data.map(row => row.Value).filter(Boolean);
            }));

            allAcquiredViaMethods = collectAcquisitionSources(cars);
            allTrackTypes = collectTrackTypes(races);
            allTrackSubtypes = collectTrackSubtypes(races);

            // Initialize store if empty
            if (!saved && (!$settingsStore.activeCategories || $settingsStore.activeCategories.length === 0)) {
                // Enable some typical defaults
                $settingsStore.activeCategories = [...DEFAULT_ACTIVE_CATEGORIES];
            }

            try {
                const dateRes = await fetch(`${base}/data/data_date.txt`);
                if (dateRes.ok) dataDate = (await dateRes.text()).trim();
            } catch (e) {
                console.error('Failed to load data date', e);
            }

            loading = false;

            // Check URL for seed
            // Read the original navigation URL: settings initialization can sync
            // the current URL before data loading completes.
            const seedParam = (hasSharedConfig ? saved?.seed : undefined) ??
                incomingUrl.searchParams.get('seed') ?? saved?.seed ?? undefined;
            if (seedParam) {
                currentSeed = seedParam;
                roll(currentSeed);
            } else {
                roll();
            }
        } catch (err) {
            console.error('Data load error:', err);
            error = `${tr('ui.failedLoad')}: ` + (err instanceof Error ? err.message : String(err));
            loading = false;
        }
    });

    function changeLanguage(event: Event) {
        const selected = normalizeLanguage((event.currentTarget as HTMLSelectElement).value);
        language = sessionSource === 'url' ? selected : setStoredLanguage(selected);
        persistLocalSettings();
        syncCurrentSettingsUrl();
    }

    function tr(key: string) { return t(key, language); }

    function roll(seed?: string, settings: RollSettings = get(settingsStore)) {
        if (!seed) {
            seed = generateSeed();
        }
        
        currentSeed = seed;
        const allDefinitions = [
            ...CATEGORIES,
            ...customCategoryDefinitions.map(category => ({
                id: category.id, label: category.label, type: 'dynamic' as const, group: 'Car' as const
            }))
        ];
        const rollOptions = getRollOptions(
            settings.disabledAcquiredVia || [],
            settings.minCarClass,
            settings.maxCarClass,
            settings.disabledTrackTypes || [],
            settings.disabledTrackSubtypes || []
        );
        const minLaps = settings.minLaps || 1;
        const maxLaps = settings.maxLaps || SETTINGS_LIMITS.laps;
        const rangedBaseOptions = {
            ...baseOptions,
            laps: (baseOptions.laps ?? []).filter(value => {
                const laps = Number(value);
                return Number.isFinite(laps) && laps >= minLaps && laps <= maxLaps;
            })
        };
        const legacyLocks = Object.fromEntries(Object.entries(settings.lockedResults)
            .filter(([id]) => !settings.locks?.[id])
            .map(([id, values]) => [id, values.map(value => parseDisplayOption(value).value)]));
        const adapted = adaptAppData({
            cars, races, prStunts, carTypes,
            baseOptions: rangedBaseOptions,
            activeCategories: settings.activeCategories,
            count: settings.outputCount || 1,
            seed,
            disabledAcquiredVia: settings.disabledAcquiredVia,
            minCarClass: settings.minCarClass,
            maxCarClass: settings.maxCarClass,
            disabledTrackTypes: settings.disabledTrackTypes,
            disabledTrackSubtypes: settings.disabledTrackSubtypes,
            lockedResults: legacyLocks,
            customCategories: customCategoryDefinitions.map(({ id, values }) => ({ id, values })),
            unique: settings.uniqueCombinations
        });
        if (settings.locks) {
            adapted.request.locks = { ...adapted.request.locks, ...settings.locks };
        }
        const rolled = rollDomain(adapted.request);
        rollDiagnostic = diagnoseRollShortfall({
            rolled,
            request: adapted.request,
            activeCategories: settings.activeCategories,
            cars,
            races,
            prStunts,
            rangedBaseOptions,
            customCategories: customCategoryDefinitions,
            disabledAcquiredVia: settings.disabledAcquiredVia || [],
            minCarClass: settings.minCarClass,
            maxCarClass: settings.maxCarClass,
            disabledTrackTypes: settings.disabledTrackTypes || [],
            disabledTrackSubtypes: settings.disabledTrackSubtypes || [],
            minLaps,
            maxLaps
        });
        rollExtraMessages = [...adapted.warnings];
        resultPositions = {};
        unlockedResults = allDefinitions.filter(category => settings.activeCategories.includes(category.id))
            .map(category => {
                const byPosition = new Map(rolled.results.map((row, index) =>
                    [rolled.resultPositions[index], row] as const));
                const values: CategoryResult['results'] = Array.from({ length: rolled.requested }, (_, position) => {
                    const row = byPosition.get(position);
                    const value = row?.[category.id];
                    if (value === undefined) {
                        return {
                            value: '',
                            omitted: true,
                            omittedReason: row && category.id === 'car_class' ? 'touge' : 'unavailable'
                        };
                    }
                    if (category.id === 'pr_stunt_name') {
                        const stuntDetails = row?.pr_stunt_type
                            ?? [...new Set(prStunts.filter(stunt => stunt.Name === value).map(stunt => stunt.Type).filter(Boolean))].join(' / ');
                        return { value, ...(stuntDetails ? { details: stuntDetails } : {}) };
                    }
                    const option = rollOptions[category.id]?.find(item => item.value === value);
                    return { value, ...(option?.details ? { details: option.details } : {}) };
                });
                resultPositions[category.id] = values.map((_, position) => position);
                return { categoryId: category.id, label: category.label, group: category.group, results: values };
            }).filter(category => category.results.length > 0);

        persistLocalSettings(settings);
        try {
            const currentUrl = new URL(window.location.href);
            currentUrl.searchParams.delete('seed');
            replaceSettingsUrl(currentSettingsDocument(seed, settings), currentUrl.toString(), replaceBrowserUrl);
        } catch (reason) {
            rollExtraMessages = [...rollExtraMessages, reason instanceof Error ? reason.message : String(reason)];
        }
    }

    function applyRecoveryAction(action: RecoveryActionId) {
        switch (action) {
            case 'enable-track-subtypes':
                settingsStore.update(s => ({ ...s, disabledTrackSubtypes: [] }));
                break;
            case 'enable-track-types':
                settingsStore.update(s => ({ ...s, disabledTrackTypes: [] }));
                break;
            case 'reset-track-filters':
                settingsStore.update(s => ({ ...s, disabledTrackTypes: [], disabledTrackSubtypes: [] }));
                break;
            case 'enable-car-sources':
                settingsStore.update(s => ({ ...s, disabledAcquiredVia: [] }));
                break;
            case 'reset-car-class-range':
                settingsStore.update(s => ({
                    ...s,
                    minCarClass: DEFAULT_ROLL_SETTINGS.minCarClass,
                    maxCarClass: DEFAULT_ROLL_SETTINGS.maxCarClass
                }));
                break;
            case 'reset-car-filters':
                settingsStore.update(s => ({
                    ...s,
                    disabledAcquiredVia: [],
                    minCarClass: DEFAULT_ROLL_SETTINGS.minCarClass,
                    maxCarClass: DEFAULT_ROLL_SETTINGS.maxCarClass
                }));
                break;
            case 'reset-lap-range':
                settingsStore.update(s => ({
                    ...s,
                    minLaps: DEFAULT_ROLL_SETTINGS.minLaps,
                    maxLaps: DEFAULT_ROLL_SETTINGS.maxLaps
                }));
                break;
            case 'unlock-all':
                unlockAll();
                break;
            case 'disable-unique':
                settingsStore.update(s => ({ ...s, uniqueCombinations: false }));
                break;
        }
    }

    function toggleCategory(catId: string) {
        settingsStore.update(s => {
            const arr = s.activeCategories || [];
            const lockedResults = { ...s.lockedResults };
            const locks = { ...s.locks };
            if (arr.includes(catId)) {
                delete lockedResults[catId];
                delete locks[catId];
                return {
                    ...s,
                    activeCategories: arr.filter(v => v !== catId),
                    lockedResults,
                    locks
                };
            } else {
                return { ...s, activeCategories: [...arr, catId] };
            }
        });
    }

    function toggleCustomCategory(categoryId: string) {
        settingsStore.update(settings => {
            const active = settings.activeCategories.includes(categoryId);
            const locks = { ...settings.locks };
            const lockedResults = { ...settings.lockedResults };
            if (active) {
                delete locks[categoryId];
                delete lockedResults[categoryId];
            }
            return {
                ...settings,
                activeCategories: active
                    ? settings.activeCategories.filter(id => id !== categoryId)
                    : [...settings.activeCategories, categoryId],
                locks,
                lockedResults
            };
        });
    }

    function isLocked(categoryId: string): boolean {
        return !!$settingsStore.lockedResults[categoryId] || !!$settingsStore.locks?.[categoryId];
    }

    function updateCustomCategories(definitions: CustomCategory[]) {
        const builtIn = new Set(CATEGORIES.map(category => category.id));
        const ids = definitions.map(category => category.id);
        if (ids.some(id => builtIn.has(id) || !id.trim()) || new Set(ids).size !== ids.length) {
            settingsError = tr('ui.customCategoryConflict');
            return;
        }
        if (definitions.some(category => !category.label.trim() ||
            category.values.some(value => !value.trim()) ||
            new Set(category.values.map(value => value.trim())).size !== category.values.length)) {
            settingsError = tr('ui.customDuplicateValues');
            return;
        }
        const nextDefinitions = definitions.map(category => ({
            ...category, label: category.label.trim(), values: category.values.map(value => value.trim())
        }));
        const nextIds = new Set(nextDefinitions.map(category => category.id));
        const valuesChanged = new Set(nextDefinitions.filter(category => {
            const previous = customCategoryDefinitions.find(current => current.id === category.id);
            return previous && JSON.stringify(previous.values) !== JSON.stringify(category.values);
        }).map(category => category.id));
        settingsReady = false;
        settingsStore.update(settings => ({
            ...settings,
            activeCategories: settings.activeCategories.filter(id => !customCategoryDefinitions.some(category => category.id === id) || nextIds.has(id)),
            lockedResults: Object.fromEntries(Object.entries(settings.lockedResults).filter(([id]) =>
                (!customCategoryDefinitions.some(category => category.id === id) || nextIds.has(id)) && !valuesChanged.has(id))),
            locks: Object.fromEntries(Object.entries(settings.locks ?? {}).filter(([id]) =>
                (!customCategoryDefinitions.some(category => category.id === id) || nextIds.has(id)) && !valuesChanged.has(id)))
        }));
        customCategoryDefinitions = nextDefinitions;
        settingsReady = true;
        if (currentSeed && !loading && !error) {
            roll(currentSeed);
        }
        persistLocalSettings();
        syncCurrentSettingsUrl();
    }

    function applyImportedSettings(document: VersionedSettings) {
        settingsReady = false;
        settingsStore.set(document.settings);
        customCategoryDefinitions = extractCustomCategories(document);
        language = normalizeLanguage(document.language);
        sessionSource = 'local';
        settingsReady = true;
        roll(document.seed ?? generateSeed());
    }

    function handleShareUrl(url: string) {
        replaceBrowserUrl(url);
    }

    function updateUrlForCurrentSettings(settings = get(settingsStore)): string {
        const currentUrl = new URL(window.location.href);
        currentUrl.searchParams.delete('seed');
        return replaceSettingsUrl(currentSettingsDocument(currentSeed, settings), currentUrl.toString(), replaceBrowserUrl);
    }

    function syncCurrentSettingsUrl(settings = get(settingsStore)) {
        if (!settingsReady || !currentSeed) return;
        try {
            updateUrlForCurrentSettings(settings);
        } catch (reason) {
            settingsError = reason instanceof Error ? reason.message : String(reason);
        }
    }

    async function copyCurrentShareLink() {
        try {
            updateUrlForCurrentSettings();
            await navigator.clipboard.writeText(window.location.href);
            linkCopied = true;
            if (copyResetTimer) clearTimeout(copyResetTimer);
            copyResetTimer = setTimeout(() => {
                linkCopied = false;
                copyResetTimer = undefined;
            }, 2000);
        } catch (reason) {
            rollExtraMessages = [reason instanceof Error ? reason.message : String(reason)];
        }
    }

    function saveSharedSettingsLocally() {
        sessionSource = 'local';
        preserveStoredSettings = false;
        persistLocalSettings();
    }

    function resetAllSettings() {
        confirmingReset = false;
        settingsReady = false;
        sessionSource = 'local';
        preserveStoredSettings = false;
        settingsError = '';
        customCategoryDefinitions = [];
        try {
            tryClearSavedSettings(localStorage);
        } catch {
            // Storage may be unavailable; continue resetting the active session.
        }
        const defaults: RollSettings = {
            activeCategories: [...DEFAULT_ACTIVE_CATEGORIES],
            outputCount: 1,
            disabledAcquiredVia: [],
            lockedResults: {},
            ...DEFAULT_ROLL_SETTINGS,
            disabledTrackTypes: [...DEFAULT_ROLL_SETTINGS.disabledTrackTypes],
            disabledTrackSubtypes: [...DEFAULT_ROLL_SETTINGS.disabledTrackSubtypes]
        };
        settingsStore.set(defaults);
        settingsReady = true;
        if (!loading && !error) {
            roll(undefined, defaults);
        } else {
            persistLocalSettings(defaults);
        }
    }

    function updateLapBound(field: 'minLaps' | 'maxLaps', event: Event) {
        const input = event.currentTarget as HTMLInputElement;
        const value = Number(input.value);
        const settings = get(settingsStore);
        if (!Number.isInteger(value) || value < 1 || value > SETTINGS_LIMITS.laps) {
            input.value = String(settings[field]);
            return;
        }
        const next = { ...settings, [field]: value };
        if (next.minLaps > next.maxLaps) {
            input.value = String(settings[field]);
            return;
        }
        settingsStore.set(next);
    }

    function updateCarClassBound(field: 'minCarClass' | 'maxCarClass', event: Event) {
        const select = event.currentTarget as HTMLSelectElement;
        const value = select.value;
        if (!isCarClass(value)) {
            select.value = get(settingsStore)[field];
            return;
        }
        settingsStore.update(settings => {
            let minCarClass: CarClass = field === 'minCarClass' ? value : settings.minCarClass;
            let maxCarClass: CarClass = field === 'maxCarClass' ? value : settings.maxCarClass;
            if (carClassIndex(minCarClass) > carClassIndex(maxCarClass)) {
                if (field === 'minCarClass') maxCarClass = minCarClass;
                else minCarClass = maxCarClass;
            }
            return { ...settings, minCarClass, maxCarClass };
        });
    }

    function toggleTrackType(trackType: string) {
        settingsStore.update(settings => {
            const current = settings.disabledTrackTypes || [];
            const disabledTrackTypes = current.includes(trackType)
                ? current.filter(item => item !== trackType)
                : [...current, trackType];
            return { ...settings, disabledTrackTypes };
        });
    }

    function toggleTrackSubtype(trackSubtype: string) {
        settingsStore.update(settings => {
            const current = settings.disabledTrackSubtypes || [];
            const disabledTrackSubtypes = current.includes(trackSubtype)
                ? current.filter(item => item !== trackSubtype)
                : [...current, trackSubtype];
            return { ...settings, disabledTrackSubtypes };
        });
    }

    function toggleLock(catId: string) {
        settingsStore.update(s => {
            const lockedResults = { ...s.lockedResults };
            const locks = { ...s.locks };
            if (lockedResults[catId] || locks[catId]) {
                delete lockedResults[catId];
                delete locks[catId];
            } else {
                const result = results.find(r => r.categoryId === catId);
                if (result) {
                    lockedResults[catId] = result.results.map(option => option.omitted ? '' : option.details ? `${option.value}||${option.details}` : option.value);
                    locks[catId] = Object.fromEntries(result.results.flatMap((option, index) =>
                        option.omitted ? [] : [[resultPositions[catId]?.[index] ?? index, option.value]]));
                }
            }
            return { ...s, lockedResults, locks };
        });
    }

    function lockAll() {
        settingsStore.update(s => {
            const lockedResults = { ...s.lockedResults };
            const locks = { ...s.locks };
            results.forEach(r => {
                if (r.results.every(option => option.omitted)) return;
                lockedResults[r.categoryId] = r.results.map(option => option.omitted ? '' : option.details ? `${option.value}||${option.details}` : option.value);
                locks[r.categoryId] = Object.fromEntries(r.results.flatMap((option, index) =>
                    option.omitted ? [] : [[resultPositions[r.categoryId]?.[index] ?? index, option.value]]));
            });
            return { ...s, lockedResults, locks };
        });
    }

    function unlockAll() {
        settingsStore.update(s => ({ ...s, lockedResults: {}, locks: {} }));
    }

    function changeOutputCount(e: Event) {
        const input = e.target as HTMLInputElement;
        const val = parseInt(input.value);
        if (val > 0 && val <= SETTINGS_LIMITS.outputCount) {
            settingsStore.update(s => {
                const lockedResults = Object.fromEntries(
                    Object.entries(s.lockedResults).flatMap(([category, values]) => {
                        const retained = values.slice(0, val).filter(value =>
                            typeof value === 'string' && value.trim().length > 0
                        );
                        return retained.length ? [[category, retained]] : [];
                    })
                );
                const locks = Object.fromEntries(
                    Object.entries(s.locks ?? {}).flatMap(([category, positions]) => {
                        const retained = Object.fromEntries(
                            Object.entries(positions).filter(([position, value]) =>
                                /^(0|[1-9]\d*)$/.test(position) &&
                                Number(position) < val &&
                                typeof value === 'string' &&
                                value.trim().length > 0
                            )
                        );
                        return Object.keys(retained).length ? [[category, retained]] : [];
                    })
                );
                return { ...s, outputCount: val, lockedResults, locks };
            });
        } else {
            input.value = String(get(settingsStore).outputCount);
        }
    }

    function toggleAcquiredVia(method: string) {
        settingsStore.update(s => {
            const arr = s.disabledAcquiredVia || [];
            if (arr.includes(method)) {
                return { ...s, disabledAcquiredVia: arr.filter(v => v !== method) };
            } else {
                return { ...s, disabledAcquiredVia: [...arr, method] };
            }
        });
    }

    function applyPreset(categoryIds: string[]) {
        settingsStore.update(s => {
            const lockedResults = { ...s.lockedResults };
            const locks = { ...s.locks };
            Object.keys(lockedResults).forEach(id => {
                if (!categoryIds.includes(id)) delete lockedResults[id];
            });
            Object.keys(locks).forEach(id => {
                if (!categoryIds.includes(id)) delete locks[id];
            });
            return {
                ...s,
                activeCategories: categoryIds,
                lockedResults,
                locks
            };
        });
    }

</script>

<div class="min-h-screen bg-neutral-950 text-neutral-100 p-4 md:p-8 font-sans">
    <div class="max-w-7xl mx-auto space-y-8">
        
        <header class="text-center space-y-4 pt-4">
            <div class="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div class="flex flex-col items-center gap-2 sm:flex-row sm:gap-4 sm:text-left">
                    <img src={logo} alt="" width="64" height="64" class="size-14 shrink-0 md:size-16" />
                    <h1 class="text-4xl md:text-5xl font-extrabold tracking-tight text-transparent bg-clip-text bg-linear-to-r from-red-400 via-red-500 to-red-600">{tr('ui.title')}</h1>
                </div>
                <label class="flex items-center gap-2 text-sm text-neutral-300">
                    <span>{tr('ui.language')}</span>
                    <select aria-label={tr('ui.language')} value={language} onchange={changeLanguage} class="bg-neutral-900 border border-neutral-700 rounded-lg px-3 py-2 text-white">
                        {#each SUPPORTED_LANGUAGES as supportedLanguage}
                            <option value={supportedLanguage}>{tr(supportedLanguage === 'en' ? 'ui.english' : 'ui.german')}</option>
                        {/each}
                    </select>
                </label>
            </div>
        </header>

        {#if loading}
            <div class="text-center text-xl text-neutral-500 py-12">{tr('ui.loading')}</div>
        {:else if error}
            <div class="bg-red-500/10 border border-red-500/50 text-red-500 p-4 rounded-lg">{error}</div>
        {:else}
            
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <!-- Settings Panel -->
                <div class="lg:col-span-4 space-y-6 bg-neutral-900 p-6 rounded-3xl border border-neutral-800 shadow-xl">
                    <div class="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-800 pb-4 mb-4">
                        <h2 class="text-xl font-bold text-neutral-200">{tr('ui.configuration')}</h2>
                        {#if confirmingReset}
                            <div class="flex items-center gap-2">
                                <button
                                    type="button"
                                    onclick={resetAllSettings}
                                    class="text-xs px-2.5 py-1.5 rounded-lg border border-red-500 bg-red-600 text-white font-semibold hover:bg-red-500 transition-colors"
                                >
                                    {tr('ui.confirmReset')}
                                </button>
                                <button
                                    type="button"
                                    onclick={() => { confirmingReset = false; }}
                                    class="text-xs px-2.5 py-1.5 rounded-lg border border-neutral-700 bg-neutral-950 text-neutral-300 hover:border-neutral-500 transition-colors"
                                >
                                    {tr('ui.cancel')}
                                </button>
                            </div>
                        {:else}
                            <button
                                type="button"
                                onclick={() => { confirmingReset = true; }}
                                title={tr('ui.resetSettingsTitle')}
                                class="text-xs px-2.5 py-1.5 rounded-lg border border-neutral-700 bg-neutral-950 text-neutral-400 hover:text-red-400 hover:border-red-500/50 transition-colors"
                            >
                                {tr('ui.resetSettings')}
                            </button>
                        {/if}
                    </div>
                    
                    <div class="space-y-4">
                        <div class="bg-neutral-950 p-4 rounded-xl border border-neutral-800 space-y-3">
                            <div class="flex items-center justify-between gap-3">
                                <label for="output-count" class="font-medium text-neutral-300">{tr('ui.outputs')}</label>
                                <input 
                                    id="output-count" 
                                    type="number" 
                                    min="1" 
                                    max={SETTINGS_LIMITS.outputCount}
                                    value={$settingsStore.outputCount}
                                    onchange={changeOutputCount}
                                    class="bg-neutral-800 text-white w-16 px-2 py-1 rounded border border-neutral-700 text-center focus:outline-none focus:border-red-500 transition-colors"
                                />
                            </div>
                            <div class="border-t border-neutral-800 pt-3 space-y-1">
                                <label class="flex items-center gap-3 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        aria-describedby="unique-combinations-hint"
                                        class="accent-red-500 w-4 h-4 rounded border-neutral-700 bg-neutral-900 focus:ring-red-500 focus:ring-offset-neutral-950 shrink-0"
                                        checked={$settingsStore.uniqueCombinations}
                                        onchange={(event) => settingsStore.update(settings => ({
                                            ...settings, uniqueCombinations: (event.currentTarget as HTMLInputElement).checked
                                        }))}
                                    />
                                    <span class="text-sm font-medium text-neutral-200">{tr('ui.uniqueCombinations')}</span>
                                </label>
                                <p id="unique-combinations-hint" class="pl-7 text-xs text-neutral-400">{tr('ui.uniqueCombinationsHint')}</p>
                            </div>
                        </div>
                        <div class="bg-neutral-950 p-4 rounded-xl border border-neutral-800 space-y-3">
                            <div class="text-xs font-semibold uppercase tracking-wider text-neutral-400">{tr('ui.lapRange')}</div>
                            <div class="grid grid-cols-2 gap-3">
                                <label class="flex flex-col gap-1 text-sm text-neutral-300">
                                    {tr('ui.minLaps')}
                                    <input type="number" min="1" max={SETTINGS_LIMITS.laps} value={$settingsStore.minLaps}
                                        onchange={(event) => updateLapBound('minLaps', event)}
                                        class="bg-neutral-800 text-white px-2 py-1 rounded border border-neutral-700 focus:outline-none focus:border-red-500 transition-colors" />
                                </label>
                                <label class="flex flex-col gap-1 text-sm text-neutral-300">
                                    {tr('ui.maxLaps')}
                                    <input type="number" min="1" max={SETTINGS_LIMITS.laps} value={$settingsStore.maxLaps}
                                        onchange={(event) => updateLapBound('maxLaps', event)}
                                        class="bg-neutral-800 text-white px-2 py-1 rounded border border-neutral-700 focus:outline-none focus:border-red-500 transition-colors" />
                                </label>
                            </div>
                        </div>
                        <div class="bg-neutral-950 p-4 rounded-xl border border-neutral-800 space-y-3">
                            <div class="flex items-center justify-between gap-2">
                                <div class="text-xs font-semibold uppercase tracking-wider text-neutral-400">{tr('ui.classRange')}</div>
                                <span class="text-xs text-neutral-400 tabular-nums">{$settingsStore.minCarClass} – {$settingsStore.maxCarClass}</span>
                            </div>
                            <div class="grid grid-cols-2 gap-3">
                                <label class="flex flex-col gap-1 text-sm text-neutral-300">
                                    {tr('ui.minCarClass')}
                                    <select
                                        value={$settingsStore.minCarClass}
                                        onchange={(event) => updateCarClassBound('minCarClass', event)}
                                        class="bg-neutral-800 text-white px-2 py-1.5 rounded border border-neutral-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus:border-red-500 transition-colors"
                                    >
                                        {#each CAR_CLASSES as carClass}
                                            <option value={carClass}>{carClass}</option>
                                        {/each}
                                    </select>
                                </label>
                                <label class="flex flex-col gap-1 text-sm text-neutral-300">
                                    {tr('ui.maxCarClass')}
                                    <select
                                        value={$settingsStore.maxCarClass}
                                        onchange={(event) => updateCarClassBound('maxCarClass', event)}
                                        class="bg-neutral-800 text-white px-2 py-1.5 rounded border border-neutral-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus:border-red-500 transition-colors"
                                    >
                                        {#each CAR_CLASSES as carClass}
                                            <option value={carClass}>{carClass}</option>
                                        {/each}
                                    </select>
                                </label>
                            </div>
                            {#if cars.length > 0}
                                <p class="text-xs tabular-nums {filteredCars.length === 0 ? 'text-amber-300 font-medium' : 'text-neutral-500'}">{tr('ui.poolIncludes')} {filteredCars.length} / {cars.length} {tr('ui.cars')}.</p>
                            {/if}
                        </div>
                        {#if allTrackTypes.length > 0 || allTrackSubtypes.length > 0}
                            <div class="bg-neutral-950 p-4 rounded-xl border border-neutral-800 space-y-3">
                                {#if allTrackTypes.length > 0}
                                    <div class="space-y-3">
                                        <div class="flex items-center justify-between gap-2">
                                            <div class="text-xs font-semibold uppercase tracking-wider text-neutral-400">{tr('ui.allowedTrackTypes')}</div>
                                            <div class="flex gap-1.5 shrink-0">
                                                <button
                                                    type="button"
                                                    class="text-xs px-2 py-1 rounded border border-neutral-700 bg-neutral-900 text-neutral-400 hover:text-red-400 hover:border-red-500/50 transition-colors whitespace-nowrap"
                                                    onclick={() => { settingsStore.update(s => ({ ...s, disabledTrackTypes: [] })); }}
                                                    title={tr('ui.enableTrackTypes')}
                                                >
                                                    {tr('ui.all')}
                                                </button>
                                                <button
                                                    type="button"
                                                    class="text-xs px-2 py-1 rounded border border-neutral-700 bg-neutral-900 text-neutral-400 hover:text-red-400 hover:border-red-500/50 transition-colors whitespace-nowrap"
                                                    onclick={() => { settingsStore.update(s => ({ ...s, disabledTrackTypes: [...allTrackTypes] })); }}
                                                    title={tr('ui.disableTrackTypes')}
                                                >
                                                    {tr('ui.none')}
                                                </button>
                                            </div>
                                        </div>
                                        <div role="group" aria-label={tr('ui.allowedTrackTypes')} class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                            {#each allTrackTypes as trackType}
                                                <label class="group flex min-w-0 overflow-hidden items-center gap-2.5 p-2 rounded-lg border hover:border-neutral-600 cursor-pointer transition-colors {($settingsStore.disabledTrackTypes || []).includes(trackType) ? 'bg-neutral-900/50 border-neutral-800 text-neutral-500' : 'bg-red-500/10 border-red-500/30 text-red-400'}">
                                                    <input
                                                        type="checkbox"
                                                        class="accent-red-500 w-4 h-4 rounded border-neutral-700 bg-neutral-900 focus:ring-red-500 focus:ring-offset-neutral-950 shrink-0"
                                                        checked={!($settingsStore.disabledTrackTypes || []).includes(trackType)}
                                                        aria-label={translateDataValue('tracktype', trackType, language)}
                                                        onchange={() => toggleTrackType(trackType)}
                                                    />
                                                    <MarqueeText text={translateDataValue('tracktype', trackType, language)} class="text-sm font-medium leading-tight" />
                                                </label>
                                            {/each}
                                        </div>
                                    </div>
                                {/if}
                                {#if allTrackSubtypes.length > 0}
                                    <div class="space-y-3 {allTrackTypes.length > 0 ? 'border-t border-neutral-800 pt-3' : ''}">
                                        <div class="flex items-center justify-between gap-2">
                                            <div class="text-xs font-semibold uppercase tracking-wider text-neutral-400">{tr('ui.allowedTrackSubtypes')}</div>
                                            <div class="flex gap-1.5 shrink-0">
                                                <button
                                                    type="button"
                                                    class="text-xs px-2 py-1 rounded border border-neutral-700 bg-neutral-900 text-neutral-400 hover:text-red-400 hover:border-red-500/50 transition-colors whitespace-nowrap"
                                                    onclick={() => { settingsStore.update(s => ({ ...s, disabledTrackSubtypes: [] })); }}
                                                    title={tr('ui.enableTrackSubtypes')}
                                                >
                                                    {tr('ui.all')}
                                                </button>
                                                <button
                                                    type="button"
                                                    class="text-xs px-2 py-1 rounded border border-neutral-700 bg-neutral-900 text-neutral-400 hover:text-red-400 hover:border-red-500/50 transition-colors whitespace-nowrap"
                                                    onclick={() => { settingsStore.update(s => ({ ...s, disabledTrackSubtypes: [...allTrackSubtypes] })); }}
                                                    title={tr('ui.disableTrackSubtypes')}
                                                >
                                                    {tr('ui.none')}
                                                </button>
                                            </div>
                                        </div>
                                        <div role="group" aria-label={tr('ui.allowedTrackSubtypes')} class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                            {#each allTrackSubtypes as trackSubtype}
                                                <label class="group flex min-w-0 overflow-hidden items-center gap-2.5 p-2 rounded-lg border hover:border-neutral-600 cursor-pointer transition-colors {($settingsStore.disabledTrackSubtypes || []).includes(trackSubtype) ? 'bg-neutral-900/50 border-neutral-800 text-neutral-500' : 'bg-red-500/10 border-red-500/30 text-red-400'}">
                                                    <input
                                                        type="checkbox"
                                                        class="accent-red-500 w-4 h-4 rounded border-neutral-700 bg-neutral-900 focus:ring-red-500 focus:ring-offset-neutral-950 shrink-0"
                                                        checked={!($settingsStore.disabledTrackSubtypes || []).includes(trackSubtype)}
                                                        aria-label={translateDataValue('track_subtype', trackSubtype, language)}
                                                        onchange={() => toggleTrackSubtype(trackSubtype)}
                                                    />
                                                    <MarqueeText text={translateDataValue('track_subtype', trackSubtype, language)} class="text-sm font-medium leading-tight" />
                                                </label>
                                            {/each}
                                        </div>
                                    </div>
                                {/if}
                                <p class="text-xs tabular-nums {filteredRaces.length === 0 ? 'text-amber-300 font-medium' : 'text-neutral-500'}">{tr('ui.poolIncludes')} {filteredRaces.length} / {races.length} {tr('ui.tracks')}.</p>
                            </div>
                        {/if}

                        <div>
                            <div class="flex items-center justify-between mb-3 border-b border-neutral-800 pb-2">
                                <h3 class="font-semibold text-neutral-400 text-sm uppercase tracking-wider mb-0">{tr('ui.activeCategories')}</h3>
                            </div>

                            <h4 class="font-semibold text-neutral-400 text-xs uppercase tracking-wider mb-2 mt-4">{tr('ui.presets')}</h4>
                            <div class="flex flex-wrap gap-2">
                                <button
                                    class="text-xs px-3 py-1.5 rounded border border-neutral-700 bg-neutral-900 text-neutral-400 hover:text-red-400 hover:border-red-500/50 transition-colors"
                                    onclick={() => applyPreset([...CATEGORIES.map(c => c.id), ...customCategoryDefinitions.map(c => c.id)])}
                                    title={tr('ui.titleSelectAll')}
                                >
                                    {tr('ui.all')}
                                </button>
                                <button
                                    class="text-xs px-3 py-1.5 rounded border border-neutral-700 bg-neutral-900 text-neutral-400 hover:text-red-400 hover:border-red-500/50 transition-colors"
                                    onclick={() => applyPreset([])}
                                    title={tr('ui.titleSelectNone')}
                                >
                                    {tr('ui.none')}
                                </button>
                                <button
                                    class="text-xs px-3 py-1.5 rounded border border-neutral-700 bg-neutral-900 text-neutral-400 hover:text-red-400 hover:border-red-500/50 transition-colors"
                                    onclick={() => applyPreset(['car_class', 'car_type', 'tracktype', 'season', 'time_of_day', 'weather'])}
                                    title={tr('ui.titleDefault')}
                                >
                                    {tr('ui.default')}
                                </button>
                                <button
                                    class="text-xs px-3 py-1.5 rounded border border-neutral-700 bg-neutral-900 text-neutral-400 hover:text-red-400 hover:border-red-500/50 transition-colors"
                                    onclick={() => applyPreset(['track', 'tracktype', 'laps', 'car_class', 'car_type'])}
                                    title={tr('ui.titleRacing')}
                                >
                                    {tr('ui.racing')}
                                </button>
                                <button
                                    class="text-xs px-3 py-1.5 rounded border border-neutral-700 bg-neutral-900 text-neutral-400 hover:text-red-400 hover:border-red-500/50 transition-colors"
                                    onclick={() => applyPreset(['specific_car', 'countries', 'decades', 'season', 'time_of_day', 'weather'])}
                                    title={tr('ui.titleCruising')}
                                >
                                    {tr('ui.cruising')}
                                </button>
                                <button
                                    class="text-xs px-3 py-1.5 rounded border border-neutral-700 bg-neutral-900 text-neutral-400 hover:text-red-400 hover:border-red-500/50 transition-colors"
                                    onclick={() => applyPreset(['car_class', 'stock_tuned', 'year', 'camera', 'laps', 'time_of_day', 'weather'])}
                                    title={tr('ui.titleAuthentic')}
                                >
                                    {tr('ui.authentic')}
                                </button>
                                <button
                                    class="text-xs px-3 py-1.5 rounded border border-neutral-700 bg-neutral-900 text-neutral-400 hover:text-red-400 hover:border-red-500/50 transition-colors"
                                    onclick={() => applyPreset(CATEGORIES.filter(c => c.group === 'Car').map(c => c.id))}
                                    title={tr('ui.titleCars')}
                                >
                                    {tr('ui.cars')}
                                </button>
                                <button
                                    class="text-xs px-3 py-1.5 rounded border border-neutral-700 bg-neutral-900 text-neutral-400 hover:text-red-400 hover:border-red-500/50 transition-colors"
                                    onclick={() => applyPreset(CATEGORIES.filter(c => c.group === 'Track').map(c => c.id))}
                                    title={tr('ui.titleTracks')}
                                >
                                    {tr('ui.tracks')}
                                </button>
                                <button
                                    class="text-xs px-3 py-1.5 rounded border border-neutral-700 bg-neutral-900 text-neutral-400 hover:text-red-400 hover:border-red-500/50 transition-colors"
                                    onclick={() => applyPreset(CATEGORIES.filter(c => c.group === 'Horizon Play').map(c => c.id))}
                                    title={tr('ui.titlePlay')}
                                >
                                    {tr('ui.play')}
                                </button>
                                <button
                                    class="text-xs px-3 py-1.5 rounded border border-neutral-700 bg-neutral-900 text-neutral-400 hover:text-red-400 hover:border-red-500/50 transition-colors"
                                    onclick={() => applyPreset(['car_class', 'car_type', 'pr_stunt_name'])}
                                    title={tr('ui.titleStunts')}
                                >
                                    {tr('ui.stunts')}
                                </button>
                            </div>

                            <h4 class="font-semibold text-neutral-400 text-xs uppercase tracking-wider mb-2 mt-4">{tr('ui.carChoices')}</h4>
                            <CategoryControls categories={CATEGORIES.filter(c => c.group === 'Car')} activeCategories={$settingsStore.activeCategories} ontoggle={toggleCategory} language={language} />

                            <div class="w-full h-px bg-neutral-800 my-4"></div>

                            <h4 class="font-semibold text-neutral-400 text-xs uppercase tracking-wider mb-2">{tr('ui.trackChoices')}</h4>
                            <CategoryControls categories={CATEGORIES.filter(c => c.group === 'Track')} activeCategories={$settingsStore.activeCategories} ontoggle={toggleCategory} language={language} />

                            <div class="w-full h-px bg-neutral-800 my-4"></div>

                            <h4 class="font-semibold text-neutral-400 text-xs uppercase tracking-wider mb-2">{tr('ui.horizonChoices')}</h4>
                            <CategoryControls categories={CATEGORIES.filter(c => c.group === 'Horizon Play')} activeCategories={$settingsStore.activeCategories} ontoggle={toggleCategory} language={language} />

                            <div class="w-full h-px bg-neutral-800 my-4"></div>

                            <h4 class="font-semibold text-neutral-400 text-xs uppercase tracking-wider mb-2">{tr('ui.stuntChoices')}</h4>
                            <CategoryControls categories={CATEGORIES.filter(c => c.group === 'PR Stunts')} activeCategories={$settingsStore.activeCategories} ontoggle={toggleCategory} language={language} />

                            <div class="w-full h-px bg-neutral-800 my-4"></div>
                            <CustomCategories
                                categories={customCategoryDefinitions}
                                onchange={updateCustomCategories}
                                language={language}
                            />
                            {#if customCategoryDefinitions.length > 0}
                                <div class="flex flex-wrap gap-2 mt-3" aria-label={tr('ui.customActive')}>
                                    {#each customCategoryDefinitions as category}
                                        {@const active = $settingsStore.activeCategories.includes(category.id)}
                                        <button type="button" aria-pressed={active} onclick={() => toggleCustomCategory(category.id)}
                                            class="px-3 py-1.5 rounded-lg text-sm border {active ? 'bg-red-500/20 border-red-500/50 text-red-400' : 'bg-neutral-950 border-neutral-800 text-neutral-500'}">
                                            {category.label}
                                        </button>
                                    {/each}
                                </div>
                            {/if}

                            {#if allAcquiredViaMethods.length > 0}
                                <div class="w-full h-px bg-neutral-800 my-4"></div>
                                <div class="flex items-center justify-between mb-3">
                                    <h3 class="font-semibold text-neutral-400 text-sm uppercase tracking-wider mb-0">{tr('ui.allowSources')}</h3>
                                    <div class="flex gap-2">
                                        <button 
                                            class="text-xs px-2 py-1 rounded border border-neutral-700 bg-neutral-900 text-neutral-400 hover:text-red-400 hover:border-red-500/50 transition-colors"
                                            onclick={() => { settingsStore.update(s => ({ ...s, disabledAcquiredVia: [] })); }}
                                            title={tr('ui.enableSources')}
                                        >
                                            {tr('ui.all')}
                                        </button>
                                        <button 
                                            class="text-xs px-2 py-1 rounded border border-neutral-700 bg-neutral-900 text-neutral-400 hover:text-red-400 hover:border-red-500/50 transition-colors"
                                            onclick={() => { settingsStore.update(s => ({ ...s, disabledAcquiredVia: [...allAcquiredViaMethods] })); }}
                                            title={tr('ui.disableSources')}
                                        >
                                            {tr('ui.none')}
                                        </button>
                                    </div>
                                </div>
                                <div role="group" aria-label={tr('ui.allowSources')} class="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-72 overflow-y-auto pr-2 custom-scrollbar">
                                    {#each allAcquiredViaMethods as method}
                                        {@const isDisabled = ($settingsStore.disabledAcquiredVia || []).includes(method)}
                                        <label class="group flex min-w-0 overflow-hidden items-center gap-3 p-2 rounded-lg border hover:border-neutral-600 cursor-pointer transition-colors {isDisabled ? 'bg-neutral-950 border-neutral-800 text-neutral-500' : 'bg-red-500/10 border-red-500/30 text-red-400'}">
                                            <input 
                                                type="checkbox" 
                                                class="accent-red-500 w-4 h-4 rounded border-neutral-700 bg-neutral-900 focus:ring-red-500 focus:ring-offset-neutral-900 shrink-0"
                                                checked={!isDisabled}
                                                aria-label={translateDataValue('collection', method, language)}
                                                onchange={() => toggleAcquiredVia(method)}
                                            />
                                            <MarqueeText text={translateDataValue('collection', method, language)} class="text-sm font-medium leading-tight" />
                                        </label>
                                    {/each}
                                </div>
                                <div class="text-xs mt-2 {filteredCars.length === 0 ? 'text-amber-300 font-medium' : 'text-neutral-500'}">
                                    <p>{tr('ui.poolIncludes')} {filteredCars.length} / {cars.length} {tr('ui.cars')}.</p>
                                </div>
                            {/if}
                        </div>
                    </div>
                    <SettingsTransfer value={currentSettingsDocument()} onapply={applyImportedSettings} onshare={handleShareUrl} language={language} />
                    {#if sessionSource === 'url' || preserveStoredSettings}
                        <button type="button" class="text-sm underline text-neutral-300" onclick={saveSharedSettingsLocally}>{tr('ui.saveLocally')}</button>
                    {/if}
                    {#if settingsError}<p role="alert" class="text-sm text-amber-300">{settingsError}</p>{/if}
                </div>

                <!-- Main Display -->
                <div class="lg:col-span-8 space-y-8 flex flex-col">
                    
                    <div class="flex flex-col md:flex-row flex-wrap gap-4 items-stretch md:items-center bg-neutral-900 p-6 rounded-3xl border border-neutral-800 shadow-xl">
                        <button 
                            class="w-full md:w-auto md:flex-1 px-12 py-5 bg-linear-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white font-bold rounded-2xl shadow-lg transition-transform active:scale-95 text-2xl"
                            onclick={() => roll()}
                        >
                            {tr('ui.roll')}
                        </button>
                        <div class="flex flex-wrap gap-2 w-full md:w-auto md:min-w-fit">
                            <button
                                class="flex-1 md:flex-none px-4 py-3 md:py-5 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 font-bold rounded-2xl border border-neutral-700 transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
                                onclick={lockAll}
                                title={tr('ui.lockAllTitle')}
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
                                <span>{tr('ui.lockAll')}</span>
                            </button>
                            <button
                                class="flex-1 md:flex-none px-4 py-3 md:py-5 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 font-bold rounded-2xl border border-neutral-700 transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
                                onclick={unlockAll}
                                title={tr('ui.unlockAllTitle')}
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 9.9-1"></path></svg>
                                <span>{tr('ui.unlockAll')}</span>
                            </button>
                        </div>
                    </div>
                    <RollStatusBanner
                        diagnostic={formattedRollDiagnostic}
                        extraMessages={rollExtraMessages}
                        onaction={applyRecoveryAction}
                    />

                    {#if results.length > 0}
                        {@const carResults = results.filter(r => r.group === 'Car')}
                        {@const trackResults = results.filter(r => r.group === 'Track')}
                        {@const horizonResults = results.filter(r => r.group === 'Horizon Play')}
                        {@const prStuntResults = results.filter(r => r.group === 'PR Stunts')}
                        <div class="bg-neutral-900 p-6 md:p-8 rounded-3xl border border-neutral-800 shadow-2xl relative overflow-hidden">
                            <div class="absolute top-0 left-0 w-full h-1 bg-linear-to-r from-red-400 via-red-500 to-red-600"></div>
                            
                            <div class="flex justify-between items-center mb-8 border-b border-neutral-800 pb-4">
                                <h3 class="text-2xl font-bold text-white">{tr('ui.yourEvent')}</h3>
                                <div class="text-neutral-500 text-sm flex items-center gap-3">
                                    <span>{tr('ui.seed')}: <code class="bg-neutral-950 px-2 py-1 rounded text-neutral-300 font-mono">{currentSeed}</code></span>
                                    <button 
                                        class="text-red-400 hover:text-red-300 transition-colors p-2 bg-red-500/10 rounded-lg"
                                        title={tr('ui.copyLink')}
                                        onclick={copyCurrentShareLink}
                                    >
                                        {#if linkCopied}
                                            <span class="text-green-400">{tr('ui.copied')}</span>
                                        {:else}
                                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
                                        {/if}
                                    </button>
                                </div>
                            </div>

                            {#each [
                                { group: 'Car', items: carResults },
                                { group: 'Track', items: trackResults },
                                { group: 'Horizon Play', items: horizonResults },
                                { group: 'PR Stunts', items: prStuntResults }
                            ] as section, index}
                                {#if section.items.length > 0}
                                    {#if index > 0 && results.some(result => ['Car', 'Track', 'Horizon Play', 'PR Stunts'].indexOf(result.group) < index && result.group !== section.group)}
                                        <div class="w-full h-px bg-neutral-800 my-8"></div>
                                    {/if}
                                    <h4 class="text-lg font-bold text-neutral-300 mb-4 {index === 0 ? 'mt-2' : ''}">{tr(`group.${section.group === 'Car' ? 'car' : section.group === 'Track' ? 'track' : section.group === 'Horizon Play' ? 'horizon_play' : 'pr_stunts'}`)}</h4>
                                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        {#each section.items as catResult}
                                            <ResultCard result={catResult} locked={isLocked(catResult.categoryId)} ontogglelock={toggleLock} language={language} />
                                        {/each}
                                    </div>
                                {/if}
                            {/each}
                        </div>
                    {:else if currentSeed === ''}
                        <div class="grow flex items-center justify-center bg-neutral-900/50 p-12 rounded-3xl border border-neutral-800 border-dashed">
                            <p class="text-neutral-500 text-xl font-medium tracking-wide">{tr('ui.selectAndRoll')}</p>
                        </div>
                    {/if}
                </div>
            </div>
        {/if}

        <footer class="text-center pt-12 pb-4 text-neutral-500 text-sm space-y-2">
            <div>
                {tr('ui.carSource')} <a href="https://forza.net/fh6cars" target="_blank" rel="noopener noreferrer" class="text-red-400 hover:text-red-300 transition-colors">{tr('ui.officialCarList')}</a>.
            </div>
            <div>
                {tr('ui.outOfDate')} <a href="https://github.com/m4st3rp/ForzaHorizon6Randomiser/issues/new" target="_blank" rel="noopener noreferrer" class="text-red-400 hover:text-red-300 transition-colors">{tr('ui.createIssue')}</a>.
            </div>
            <div>
                {tr('ui.dataDate')}: {dataDate || '2026-06-05'}
            </div>
        </footer>
    </div>
</div>
