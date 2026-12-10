import type { Car, CarType, PrStunt, Race } from '../types';
import type { DomainRecord, RecordKind, RollCategory, RollRequest } from './engine';

export interface CustomCategoryInput {
  id: string;
  values: readonly string[];
}
export interface AppRollInput {
  cars: readonly Car[];
  races: readonly Race[];
  prStunts: readonly PrStunt[];
  carTypes: readonly CarType[];
  /** Existing standalone CSV values keyed by the app's category IDs. */
  baseOptions?: Readonly<Record<string, readonly string[]>>;
  activeCategories: readonly string[];
  count: number;
  seed: string | number;
  disabledAcquiredVia?: readonly string[];
  /** Existing settings format: one locked value per output position. */
  lockedResults?: Readonly<Record<string, readonly string[]>>;
  customCategories?: readonly CustomCategoryInput[];
  unique?: boolean;
  /** @deprecated Unique mode samples factorized pools; this legacy setting is ignored. */
  enumerationLimit?: number;
}
export interface AppRollAdapterResult {
  request: RollRequest;
  /** Missing/duplicate mappings and unsupported requested categories for owner review. */
  warnings: string[];
}

const carCategoryFields: Readonly<Record<string, string>> = {
  manufacturer: 'manufacturer',
  year: 'year',
  decades: 'decades',
  car_type: 'car_type',
  countries: 'countries',
  specific_car: 'specific_car',
  broader_car_categories: 'broader_car_categories',
  car_class: 'car_class'
};
const raceFields: Readonly<Record<string, string>> = {
  track: 'track',
  tracktype: 'tracktype',
  track_subtype: 'track_subtype'
};
const stuntFields: Readonly<Record<string, string>> = {
  pr_stunt_name: 'pr_stunt_name',
  pr_stunt_type: 'pr_stunt_type'
};

/** Match the app's current acquisition-source filter semantics. */
export function filterEligibleCars(cars: readonly Car[], disabled: readonly string[] = []): Car[] {
  return cars.filter(car => {
    const sources = (car.Collection ?? '').split(',').map(s => s.trim()).filter(Boolean);
    return !sources.length || sources.some(source => !disabled.includes(source));
  });
}

function carValues(car: Car, mappings: ReadonlyMap<string, string>, warnings: Set<string>): Record<string, string | undefined> {
  const yearMatch = String(car['Car Name'] ?? '').match(/^(\d{4})/);
  const type = car['Car Type'] ?? '';
  const broad = mappings.get(type);
  if (type && broad === undefined) warnings.add(`No broad-category mapping for car type "${type}".`);
  // Dataset stores performance rating and class together (e.g. "900 D"),
  // while the app's selectable class list contains only the class token.
  const classMatch = String(car['Car Class'] ?? '').match(/(?:^|\s)(D|C|B|A|S1|S2|R|X)$/i);
  const values: Record<string, string | undefined> = {
    manufacturer: car.Make,
    car_type: type,
    countries: car.Country,
    car_class: classMatch?.[1]?.toUpperCase(),
    specific_car: car['Car Name'],
    broader_car_categories: broad
  };
  if (yearMatch) {
    const year = Number(yearMatch[1]);
    values.year = String(year);
    values.decades = year < 1950 ? 'Pre-1950s' : `${Math.floor(year / 10) * 10}s`;
  }
  return values;
}

/**
 * Adapts the loaded app datasets/settings into the standalone domain engine.
 * The caller should pass active category IDs and settings directly, then call
 * roll(adapter.request). Known car, race and stunt fields are record-related;
 * supplied base/custom option lists remain standalone and equally likely.
 */
export function adaptAppData(input: AppRollInput): AppRollAdapterResult {
  const warnings = new Set<string>();
  const mapping = new Map<string, string>();
  for (const row of input.carTypes) {
    if (!row.Car_Type || !row.Category) continue;
    if (mapping.has(row.Car_Type) && mapping.get(row.Car_Type) !== row.Category)
      warnings.add(`Conflicting broad-category mappings for car type "${row.Car_Type}".`);
    else mapping.set(row.Car_Type, row.Category);
  }
  const cars = filterEligibleCars(input.cars, input.disabledAcquiredVia);
  const records: DomainRecord[] = cars.map(car => ({ kind: 'car', values: carValues(car, mapping, warnings) }));
  records.push(...input.races.map(race => {
    const marker = 'touge';
    const touge = [race.Name, race.Type, race.Subtype]
      .some(value => String(value ?? '').toLowerCase().includes(marker));
    return {
      kind: 'race' as const,
      values: { track: race.Name, tracktype: race.Type, track_subtype: race.Subtype, __touge: String(touge) }
    };
  }));
  records.push(...input.prStunts.map(stunt => ({
    kind: 'stunt' as const,
    // Keep values in the app's displayed-name form. Type remains a relation,
    // unlike a standalone option list, and name locks use the plain name.
    values: { pr_stunt_name: stunt.Name, pr_stunt_type: stunt.Type }
  })));

  const custom = new Map((input.customCategories ?? []).map(category => [category.id, category.values]));
  const categories: RollCategory[] = [];
  for (const id of input.activeCategories) {
    const carField = carCategoryFields[id];
    const raceField = raceFields[id];
    const stuntField = stuntFields[id];
    if (carField) categories.push({ id, relation: 'car' });
    else if (raceField) categories.push({ id, relation: 'race' });
    else if (stuntField) categories.push({ id, relation: 'stunt' });
    else {
      const values = custom.get(id) ?? input.baseOptions?.[id];
      if (values) categories.push({ id, values: [...values] });
      else warnings.add(`Active category "${id}" has no known relationship or option values; it was omitted.`);
    }
  }

  const locks: Record<string, Record<number, string>> = {};
  for (const [id, values] of Object.entries(input.lockedResults ?? {})) {
    if (!input.activeCategories.includes(id)) continue;
    values.forEach((value, index) => {
      if (!value) return;
      (locks[id] ??= {})[index] = value;
    });
  }
  const request: RollRequest = {
    categories, records, count: input.count, seed: input.seed,
    unique: input.unique, locks,
    tougeMarker: 'touge'
  };
  return { request, warnings: [...warnings].sort() };
}

/** Stable relationship lookup, exported for UI adapters/tests that need metadata. */
export function relationForCategory(id: string): RecordKind | undefined {
  if (carCategoryFields[id]) return 'car';
  if (raceFields[id]) return 'race';
  if (stuntFields[id]) return 'stunt';
  return undefined;
}
