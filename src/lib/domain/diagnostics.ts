import type { Car, PrStunt, Race } from '../types';
import { CAR_CLASSES, type CarClass, type CustomCategory } from '../settings/settings';
import { CATEGORIES } from '../utils/categories';
import { collectTrackSubtypes, collectTrackTypes } from '../utils/options';
import { t, translateDataValue, type Language } from '../i18n';
import { filterEligibleCars, filterEligibleRaces, relationForCategory } from './adapter';
import type { DomainRecord, RecordKind, RollRequest, RollResult } from './engine';

export type RecoveryActionId =
	| 'enable-track-subtypes'
	| 'enable-track-types'
	| 'reset-track-filters'
	| 'enable-car-sources'
	| 'reset-car-class-range'
	| 'reset-car-filters'
	| 'reset-lap-range'
	| 'unlock-all'
	| 'disable-unique';

export type RollIssueId =
	| 'no-track-subtypes'
	| 'no-track-types'
	| 'no-track-types-and-subtypes'
	| 'incompatible-track-filters'
	| 'no-race-data'
	| 'no-car-sources'
	| 'empty-car-class-range'
	| 'no-car-sources-and-class-range'
	| 'incompatible-car-filters'
	| 'no-car-data'
	| 'no-stunt-data'
	| 'empty-custom-category'
	| 'empty-lap-range'
	| 'empty-standalone-category'
	| 'missing-category-values'
	| 'incompatible-locks'
	| 'unique-combinations-exhausted'
	| 'no-compatible-combinations';

export interface RollIssue {
	id: RollIssueId;
	affectedCategoryIds: string[];
	customCategoryLabel?: string;
	params?: {
		disabledTrackSubtypes?: string[];
		allowedTrackTypes?: string[];
		allowedTrackSubtypes?: string[];
		minCarClass?: CarClass;
		maxCarClass?: CarClass;
		minLaps?: number;
		maxLaps?: number;
		availableCombinations?: number | null;
		requested?: number;
		produced?: number;
	};
	action?: RecoveryActionId;
}

export interface RollDiagnostic {
	requested: number;
	produced: number;
	shortfall: number;
	availableCombinations: number | null;
	reason?: RollResult['reason'];
	issues: RollIssue[];
}

export interface FormattedRollIssue {
	id: RollIssueId;
	message: string;
	suggestion?: string;
	action?: {
		id: RecoveryActionId;
		label: string;
	};
}

export interface FormattedRollDiagnostic {
	headline: string;
	subtitle?: string;
	issues: FormattedRollIssue[];
}

export interface DiagnoseRollInput {
	rolled: RollResult;
	request: RollRequest;
	activeCategories: readonly string[];
	cars: readonly Car[];
	races: readonly Race[];
	prStunts: readonly PrStunt[];
	rangedBaseOptions: Readonly<Record<string, readonly string[]>>;
	customCategories: readonly CustomCategory[];
	disabledAcquiredVia: readonly string[];
	minCarClass: CarClass;
	maxCarClass: CarClass;
	disabledTrackTypes: readonly string[];
	disabledTrackSubtypes: readonly string[];
	minLaps: number;
	maxLaps: number;
}

const ACTION_TRANSLATION_KEY: Record<RecoveryActionId, string> = {
	'enable-track-subtypes': 'ui.diag.action.enableTrackSubtypes',
	'enable-track-types': 'ui.diag.action.enableTrackTypes',
	'reset-track-filters': 'ui.diag.action.resetTrackFilters',
	'enable-car-sources': 'ui.diag.action.enableCarSources',
	'reset-car-class-range': 'ui.diag.action.resetCarClassRange',
	'reset-car-filters': 'ui.diag.action.resetCarFilters',
	'reset-lap-range': 'ui.diag.action.resetLapRange',
	'unlock-all': 'ui.diag.action.unlockAll',
	'disable-unique': 'ui.diag.action.disableUnique'
};

function interpolate(template: string, values: Record<string, string | number>): string {
	return template.replace(/\{(\w+)\}/g, (_, key: string) =>
		key in values ? String(values[key]) : `{${key}}`
	);
}

function groupTranslationKey(group: 'Car' | 'Track' | 'Horizon Play' | 'PR Stunts'): string {
	switch (group) {
		case 'Car':
			return 'group.car';
		case 'Track':
			return 'group.track';
		case 'Horizon Play':
			return 'group.horizon_play';
		case 'PR Stunts':
			return 'group.pr_stunts';
	}
}

function formatCategoryList(
	categoryIds: readonly string[],
	language: Language,
	customCategories: readonly CustomCategory[]
): string {
	const customById = new Map(customCategories.map(category => [category.id, category.label]));
	const grouped = new Map<string, string[]>();
	const ungrouped: string[] = [];

	for (const id of categoryIds) {
		const def = CATEGORIES.find(category => category.id === id);
		if (def) {
			const groupLabel = t(groupTranslationKey(def.group), language);
			const key = `category.${def.id}`;
			const translated = t(key, language);
			const label = translated === key ? def.label : translated;
			const bucket = grouped.get(groupLabel) ?? [];
			bucket.push(label);
			grouped.set(groupLabel, bucket);
		} else {
			ungrouped.push(customById.get(id) ?? id);
		}
	}

	const parts: string[] = [];
	for (const [groupLabel, labels] of grouped.entries()) {
		parts.push(`${groupLabel}: ${labels.join(', ')}`);
	}
	if (ungrouped.length) {
		parts.push(ungrouped.join(', '));
	}
	return parts.join('; ');
}

function formatDisabledSubtypes(subtypes: readonly string[], language: Language): string {
	const localized = subtypes.map(subtype => translateDataValue('track_subtype', subtype, language));
	if (localized.length === 2) {
		return interpolate(t('ui.diag.neitherNor', language), { a: localized[0], b: localized[1] });
	}
	if (localized.length === 1) {
		return interpolate(t('ui.diag.notSelected', language), { item: localized[0] });
	}
	return interpolate(t('ui.diag.noneOfList', language), { items: localized.join(', ') });
}

function recordsHaveField(records: readonly DomainRecord[], kind: RecordKind, categoryId: string): boolean {
	return records.some(record => record.kind === kind && record.values[categoryId] !== undefined);
}

/**
 * Inspects a roll shortfall and returns structured, actionable causes explaining
 * which active categories and filters resulted in no eligible records or combinations.
 */
export function diagnoseRollShortfall(input: DiagnoseRollInput): RollDiagnostic | null {
	const { rolled, request, activeCategories } = input;
	if (rolled.shortfall <= 0 || activeCategories.length === 0) return null;

	const issues: RollIssue[] = [];
	const activeRaceCategories = activeCategories.filter(id => relationForCategory(id) === 'race');
	const activeCarCategories = activeCategories.filter(id => relationForCategory(id) === 'car');
	const activeStuntCategories = activeCategories.filter(id => relationForCategory(id) === 'stunt');

	const filteredRaces = filterEligibleRaces(
		input.races,
		input.disabledTrackTypes,
		input.disabledTrackSubtypes
	);
	const filteredCars = filterEligibleCars(
		input.cars,
		input.disabledAcquiredVia,
		input.minCarClass,
		input.maxCarClass
	);

	// 1. Diagnose Track / Race pool emptiness
	if (activeRaceCategories.length > 0) {
		if (filteredRaces.length === 0) {
			if (input.races.length === 0) {
				issues.push({ id: 'no-race-data', affectedCategoryIds: activeRaceCategories });
			} else {
				const allTrackTypes = collectTrackTypes([...input.races]);
				const allTrackSubtypes = collectTrackSubtypes([...input.races]);
				const racesMatchingTypes = filterEligibleRaces(input.races, input.disabledTrackTypes, []);
				const racesMatchingSubtypes = filterEligibleRaces(input.races, [], input.disabledTrackSubtypes);
				const typesEmpty = racesMatchingTypes.length === 0;
				const subtypesEmpty = racesMatchingSubtypes.length === 0;

				if (typesEmpty && subtypesEmpty) {
					issues.push({
						id: 'no-track-types-and-subtypes',
						affectedCategoryIds: activeRaceCategories,
						params: { disabledTrackSubtypes: allTrackSubtypes },
						action: 'reset-track-filters'
					});
				} else if (subtypesEmpty) {
					issues.push({
						id: 'no-track-subtypes',
						affectedCategoryIds: activeRaceCategories,
						params: { disabledTrackSubtypes: allTrackSubtypes },
						action: 'enable-track-subtypes'
					});
				} else if (typesEmpty) {
					issues.push({
						id: 'no-track-types',
						affectedCategoryIds: activeRaceCategories,
						action: 'enable-track-types'
					});
				} else {
					const disabledTypesSet = new Set(input.disabledTrackTypes.map(item => item.trim()));
					const disabledSubtypesSet = new Set(input.disabledTrackSubtypes.map(item => item.trim()));
					issues.push({
						id: 'incompatible-track-filters',
						affectedCategoryIds: activeRaceCategories,
						params: {
							allowedTrackTypes: allTrackTypes.filter(item => !disabledTypesSet.has(item)),
							allowedTrackSubtypes: allTrackSubtypes.filter(item => !disabledSubtypesSet.has(item))
						},
						action: 'reset-track-filters'
					});
				}
			}
		} else {
			const missingRaceFields = activeRaceCategories.filter(
				id => !recordsHaveField(request.records, 'race', id)
			);
			if (missingRaceFields.length > 0) {
				issues.push({ id: 'missing-category-values', affectedCategoryIds: missingRaceFields });
			}
		}
	}

	// 2. Diagnose Car pool emptiness
	if (activeCarCategories.length > 0) {
		if (filteredCars.length === 0) {
			if (input.cars.length === 0) {
				issues.push({ id: 'no-car-data', affectedCategoryIds: activeCarCategories });
			} else {
				const carsMatchingSources = filterEligibleCars(
					input.cars,
					input.disabledAcquiredVia,
					CAR_CLASSES[0],
					CAR_CLASSES[CAR_CLASSES.length - 1]
				);
				const carsMatchingClass = filterEligibleCars(
					input.cars,
					[],
					input.minCarClass,
					input.maxCarClass
				);
				const sourcesEmpty = carsMatchingSources.length === 0;
				const classEmpty = carsMatchingClass.length === 0;

				if (sourcesEmpty && classEmpty) {
					issues.push({
						id: 'no-car-sources-and-class-range',
						affectedCategoryIds: activeCarCategories,
						params: { minCarClass: input.minCarClass, maxCarClass: input.maxCarClass },
						action: 'reset-car-filters'
					});
				} else if (sourcesEmpty) {
					issues.push({
						id: 'no-car-sources',
						affectedCategoryIds: activeCarCategories,
						action: 'enable-car-sources'
					});
				} else if (classEmpty) {
					issues.push({
						id: 'empty-car-class-range',
						affectedCategoryIds: activeCarCategories,
						params: { minCarClass: input.minCarClass, maxCarClass: input.maxCarClass },
						action: 'reset-car-class-range'
					});
				} else {
					issues.push({
						id: 'incompatible-car-filters',
						affectedCategoryIds: activeCarCategories,
						params: { minCarClass: input.minCarClass, maxCarClass: input.maxCarClass },
						action: 'reset-car-filters'
					});
				}
			}
		} else {
			const missingCarFields = activeCarCategories.filter(
				id => !recordsHaveField(request.records, 'car', id)
			);
			if (missingCarFields.length > 0) {
				issues.push({ id: 'missing-category-values', affectedCategoryIds: missingCarFields });
			}
		}
	}

	// 3. Diagnose PR Stunt pool emptiness
	if (activeStuntCategories.length > 0 && input.prStunts.length === 0) {
		issues.push({ id: 'no-stunt-data', affectedCategoryIds: activeStuntCategories });
	}

	// 4. Diagnose empty standalone or custom categories
	const customById = new Map(input.customCategories.map(category => [category.id, category]));
	for (const id of activeCategories) {
		if (relationForCategory(id)) continue;
		const custom = customById.get(id);
		if (custom) {
			if (custom.values.length === 0) {
				issues.push({
					id: 'empty-custom-category',
					affectedCategoryIds: [id],
					customCategoryLabel: custom.label
				});
			}
			continue;
		}
		if (id === 'laps' && (input.rangedBaseOptions.laps?.length ?? 0) === 0) {
			issues.push({
				id: 'empty-lap-range',
				affectedCategoryIds: ['laps'],
				params: { minLaps: input.minLaps, maxLaps: input.maxLaps },
				action: 'reset-lap-range'
			});
			continue;
		}
		if (id in input.rangedBaseOptions && (input.rangedBaseOptions[id]?.length ?? 0) === 0) {
			issues.push({ id: 'empty-standalone-category', affectedCategoryIds: [id] });
		}
	}

	// 5. Fallback for non-empty-pool shortfalls (locks or exhausted unique combinations)
	if (issues.length === 0) {
		if (rolled.reason === 'unique-combinations-exhausted') {
			issues.push({
				id: 'unique-combinations-exhausted',
				affectedCategoryIds: [...activeCategories],
				params: {
					availableCombinations: rolled.availableCombinations,
					requested: rolled.requested,
					produced: rolled.results.length
				},
				action: 'disable-unique'
			});
		} else {
			const lockedCategoryIds = activeCategories.filter(
				id => request.locks?.[id] && Object.keys(request.locks[id]).length > 0
			);
			if (lockedCategoryIds.length > 0) {
				issues.push({
					id: 'incompatible-locks',
					affectedCategoryIds: lockedCategoryIds,
					action: 'unlock-all'
				});
			} else {
				issues.push({
					id: 'no-compatible-combinations',
					affectedCategoryIds: [...activeCategories]
				});
			}
		}
	}

	return {
		requested: rolled.requested,
		produced: rolled.results.length,
		shortfall: rolled.shortfall,
		availableCombinations: rolled.availableCombinations,
		reason: rolled.reason,
		issues
	};
}

function formatIssue(
	issue: RollIssue,
	language: Language,
	customCategories: readonly CustomCategory[]
): FormattedRollIssue {
	const categories = formatCategoryList(issue.affectedCategoryIds, language, customCategories);
	const action = issue.action
		? { id: issue.action, label: t(ACTION_TRANSLATION_KEY[issue.action], language) }
		: undefined;

	switch (issue.id) {
		case 'no-track-subtypes': {
			const subtypes = formatDisabledSubtypes(issue.params?.disabledTrackSubtypes ?? [], language);
			return {
				id: issue.id,
				message: interpolate(t('ui.diag.noTrackSubtypes', language), { subtypes, categories }),
				suggestion: t('ui.diag.noTrackSubtypesSuggestion', language),
				action
			};
		}
		case 'no-track-types':
			return {
				id: issue.id,
				message: interpolate(t('ui.diag.noTrackTypes', language), { categories }),
				suggestion: t('ui.diag.noTrackTypesSuggestion', language),
				action
			};
		case 'no-track-types-and-subtypes': {
			const subtypes = formatDisabledSubtypes(issue.params?.disabledTrackSubtypes ?? [], language);
			return {
				id: issue.id,
				message: interpolate(t('ui.diag.noTrackTypesAndSubtypes', language), { subtypes, categories }),
				suggestion: t('ui.diag.noTrackTypesAndSubtypesSuggestion', language),
				action
			};
		}
		case 'incompatible-track-filters': {
			const types = (issue.params?.allowedTrackTypes ?? [])
				.map(value => translateDataValue('tracktype', value, language))
				.join(', ');
			const subtypes = (issue.params?.allowedTrackSubtypes ?? [])
				.map(value => translateDataValue('track_subtype', value, language))
				.join(', ');
			return {
				id: issue.id,
				message: interpolate(t('ui.diag.incompatibleTrackFilters', language), { types, subtypes, categories }),
				suggestion: t('ui.diag.incompatibleTrackFiltersSuggestion', language),
				action
			};
		}
		case 'no-race-data':
			return {
				id: issue.id,
				message: interpolate(t('ui.diag.noRaceData', language), { categories })
			};
		case 'no-car-sources':
			return {
				id: issue.id,
				message: interpolate(t('ui.diag.noCarSources', language), { categories }),
				suggestion: t('ui.diag.noCarSourcesSuggestion', language),
				action
			};
		case 'empty-car-class-range':
			return {
				id: issue.id,
				message: interpolate(t('ui.diag.emptyCarClassRange', language), {
					min: issue.params?.minCarClass ?? 'D',
					max: issue.params?.maxCarClass ?? 'X',
					categories
				}),
				suggestion: t('ui.diag.emptyCarClassRangeSuggestion', language),
				action
			};
		case 'no-car-sources-and-class-range':
			return {
				id: issue.id,
				message: interpolate(t('ui.diag.noCarSourcesAndClassRange', language), {
					min: issue.params?.minCarClass ?? 'D',
					max: issue.params?.maxCarClass ?? 'X',
					categories
				}),
				suggestion: t('ui.diag.noCarSourcesAndClassRangeSuggestion', language),
				action
			};
		case 'incompatible-car-filters':
			return {
				id: issue.id,
				message: interpolate(t('ui.diag.incompatibleCarFilters', language), {
					min: issue.params?.minCarClass ?? 'D',
					max: issue.params?.maxCarClass ?? 'X',
					categories
				}),
				suggestion: t('ui.diag.incompatibleCarFiltersSuggestion', language),
				action
			};
		case 'no-car-data':
			return {
				id: issue.id,
				message: interpolate(t('ui.diag.noCarData', language), { categories })
			};
		case 'no-stunt-data':
			return {
				id: issue.id,
				message: interpolate(t('ui.diag.noStuntData', language), { categories })
			};
		case 'empty-custom-category':
			return {
				id: issue.id,
				message: interpolate(t('ui.diag.emptyCustomCategory', language), {
					label: issue.customCategoryLabel ?? categories
				}),
				suggestion: t('ui.diag.emptyCustomCategorySuggestion', language)
			};
		case 'empty-lap-range':
			return {
				id: issue.id,
				message: interpolate(t('ui.diag.emptyLapRange', language), {
					min: issue.params?.minLaps ?? 1,
					max: issue.params?.maxLaps ?? 50
				}),
				suggestion: t('ui.diag.emptyLapRangeSuggestion', language),
				action
			};
		case 'empty-standalone-category':
			return {
				id: issue.id,
				message: interpolate(t('ui.diag.emptyStandaloneCategory', language), { categories })
			};
		case 'missing-category-values':
			return {
				id: issue.id,
				message: interpolate(t('ui.diag.missingCategoryValues', language), { categories }),
				suggestion: t('ui.diag.missingCategoryValuesSuggestion', language)
			};
		case 'incompatible-locks':
			return {
				id: issue.id,
				message: interpolate(t('ui.diag.incompatibleLocks', language), { categories }),
				suggestion: t('ui.diag.incompatibleLocksSuggestion', language),
				action
			};
		case 'unique-combinations-exhausted': {
			const available = issue.params?.availableCombinations;
			const message = available !== null && available !== undefined
				? interpolate(t('ui.diag.uniqueExhausted', language), { available })
				: interpolate(t('ui.diag.uniqueExhaustedUnknown', language), {
						requested: issue.params?.requested ?? 1
					});
			return {
				id: issue.id,
				message,
				suggestion: t('ui.diag.uniqueExhaustedSuggestion', language),
				action
			};
		}
		case 'no-compatible-combinations':
		default:
			return {
				id: issue.id,
				message: t('ui.diag.noCompatible', language),
				suggestion: t('ui.diag.noCompatibleSuggestion', language)
			};
	}
}

export function formatRollDiagnostic(
	diagnostic: RollDiagnostic,
	language: Language,
	customCategories: readonly CustomCategory[] = []
): FormattedRollDiagnostic {
	const isZeroOutputs = diagnostic.produced === 0;
	const hasEmptyPoolIssue = diagnostic.issues.some(issue =>
		issue.id !== 'incompatible-locks' &&
		issue.id !== 'unique-combinations-exhausted' &&
		issue.id !== 'no-compatible-combinations'
	);

	let headline: string;
	let subtitle: string | undefined;
	if (isZeroOutputs) {
		headline = hasEmptyPoolIssue
			? t('ui.diag.headlineNoRecords', language)
			: t('ui.diag.headlineNoOutputs', language);
		subtitle = interpolate(t('ui.diag.outputsCount', language), {
			requested: diagnostic.requested
		});
	} else {
		headline = interpolate(t('ui.diag.headlinePartial', language), {
			produced: diagnostic.produced,
			requested: diagnostic.requested
		});
	}

	return {
		headline,
		subtitle,
		issues: diagnostic.issues.map(issue => formatIssue(issue, language, customCategories))
	};
}
