import type { Car, CarType, DisplayOption, PrStunt, Race } from '$lib/types';
import { filterEligibleCars, filterEligibleRaces } from '$lib/domain/adapter';
import { decadeForYear } from '$lib/domain/engine';
import type { CarClass } from '$lib/settings/settings';

const TRACK_TYPE_ORDER = ['Road', 'Dirt', 'Cross Country', 'Street', 'Touge', 'Drag'] as const;
const TRACK_SUBTYPE_ORDER = ['Circuit', 'Sprint'] as const;

export function parseDisplayOption(value: string): DisplayOption {
    const separator = value.indexOf('||');
    return separator < 0
        ? { value }
        : { value: value.slice(0, separator), details: value.slice(separator + 2) };
}

export function filterCars(
    cars: Car[],
    disabledSources: string[],
    minCarClass?: CarClass,
    maxCarClass?: CarClass
): Car[] {
    return filterEligibleCars(cars, disabledSources, minCarClass, maxCarClass);
}

export function filterRaces(
    races: Race[],
    disabledTrackTypes: string[] = [],
    disabledTrackSubtypes: string[] = []
): Race[] {
    return filterEligibleRaces(races, disabledTrackTypes, disabledTrackSubtypes);
}

export function deriveOptions(
    cars: Car[], races: Race[], stunts: PrStunt[], carTypes: CarType[],
    baseOptions: Record<string, string[]>
): Record<string, DisplayOption[]> {
    const opts: Record<string, DisplayOption[]> = Object.fromEntries(
        Object.entries(baseOptions).map(([key, values]) => [key, values.map(value => ({ value }))])
    );
    if (!cars.length) return opts;
    const strings = (values: string[]) => values.map(value => ({ value }));
    opts.manufacturer = strings([...new Set(cars.map(car => car.Make).filter(Boolean))].sort());
    const years = cars.map(car => {
        const match = String(car['Car Name']).match(/^(\d{4})/);
        return match ? parseInt(match[1]) : null;
    }).filter((year): year is number => year !== null);
    opts.year = strings([...new Set(years.map(String))].sort());
    opts.decades = strings([...new Set(years.map(decadeForYear))].sort());
    opts.countries = strings([...new Set(cars.map(car => car.Country).filter(Boolean))].sort());
    opts.specific_car = cars.map(car => {
        const acquired = car.Collection?.trim() || '';
        const addons = car['Add-Ons']?.trim() || '';
        const details = acquired && addons ? `Collection: ${acquired} | Add-Ons: ${addons}`
            : acquired ? `Collection: ${acquired}` : addons ? `Add-Ons: ${addons}` : undefined;
        return { value: car['Car Name'], ...(details ? { details } : {}) };
    });
    opts.track = strings(races.map(race => race.Name));
    opts.tracktype = strings([...new Set(races.map(race => race.Type).filter(Boolean))].sort());
    opts.track_subtype = strings([...new Set(races.map(race => race.Subtype).filter(Boolean))].sort());
    opts.pr_stunt_name = stunts.map(stunt => ({ value: stunt.Name, details: stunt.Type }));
    opts.pr_stunt_type = strings([...new Set(stunts.map(stunt => stunt.Type).filter(Boolean))].sort());
    opts.car_type = strings([...new Set(cars.map(car => car['Car Type']).filter(Boolean))].sort());
    const mapping = new Map<string, Set<string>>();
    cars.forEach(car => {
        const type = carTypes.find(item => item.Car_Type === car['Car Type']);
        if (type) {
            if (!mapping.has(type.Category)) mapping.set(type.Category, new Set());
            mapping.get(type.Category)!.add(type.Car_Type);
        }
    });
    opts.broader_car_categories = [...mapping.keys()].sort().map(category => ({
        value: category, details: [...mapping.get(category)!].sort().join(', ')
    }));
    return opts;
}

export function collectAcquisitionSources(cars: Car[]): string[] {
    return [...new Set(cars.flatMap(car => car.Collection
        ? car.Collection.split(',').map(method => method.trim()).filter(Boolean) : []))].sort();
}

export function collectTrackTypes(races: Race[]): string[] {
    const types = [...new Set(races.map(race => String(race.Type ?? '').trim()).filter(Boolean))];
    return types.sort((a, b) => {
        const aIdx = TRACK_TYPE_ORDER.indexOf(a as (typeof TRACK_TYPE_ORDER)[number]);
        const bIdx = TRACK_TYPE_ORDER.indexOf(b as (typeof TRACK_TYPE_ORDER)[number]);
        if (aIdx !== -1 && bIdx !== -1) return aIdx - bIdx;
        if (aIdx !== -1) return -1;
        if (bIdx !== -1) return 1;
        return a.localeCompare(b);
    });
}

export function collectTrackSubtypes(races: Race[]): string[] {
    const subtypes = [...new Set(races.map(race => String(race.Subtype ?? '').trim()).filter(Boolean))];
    return subtypes.sort((a, b) => {
        const aIdx = TRACK_SUBTYPE_ORDER.indexOf(a as (typeof TRACK_SUBTYPE_ORDER)[number]);
        const bIdx = TRACK_SUBTYPE_ORDER.indexOf(b as (typeof TRACK_SUBTYPE_ORDER)[number]);
        if (aIdx !== -1 && bIdx !== -1) return aIdx - bIdx;
        if (aIdx !== -1) return -1;
        if (bIdx !== -1) return 1;
        return a.localeCompare(b);
    });
}
