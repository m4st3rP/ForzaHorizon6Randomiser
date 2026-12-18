import { describe, expect, it } from 'vitest';
import type { Car } from '../types';
import { collectAcquisitionSources, deriveOptions, filterCars, parseDisplayOption } from '../utils/options';
import { adaptAppData } from '../domain/adapter';
import { roll } from '../domain/engine';

const cars: Car[] = [
    { Make: 'A', 'Car Name': '1938 Classic', 'Car Type': 'Road', 'Car Class': '100 D', Country: 'Japan', Collection: 'Autoshow, DLC', 'Add-Ons': 'Pack' },
    { Make: 'B', 'Car Name': '2005 Other', 'Car Type': 'Race', 'Car Class': '700 A', Country: 'Italy', Collection: '', 'Add-Ons': '' }
];

describe('architecture domain modules', () => {
    it('filters cars by disabled acquisition sources and retains source-free cars', () => {
        expect(filterCars(cars, ['Autoshow', 'DLC'])).toEqual([cars[1]]);
        expect(collectAcquisitionSources(cars)).toEqual(['Autoshow', 'DLC']);
    });

    it('derives structured options including Pre-1950s decades and handles empty data', () => {
        const options = deriveOptions(cars, [], [], [], { season: ['Summer'] });
        expect(options.specific_car[0]).toEqual({ value: '1938 Classic', details: 'Collection: Autoshow, DLC | Add-Ons: Pack' });
        expect(options.decades).toEqual([{ value: '2000s' }, { value: 'Pre-1950s' }]);
        expect(options.season).toEqual([{ value: 'Summer' }]);
        expect(deriveOptions([], [], [], [], {}).manufacturer).toBeUndefined();
        expect(parseDisplayOption('Car||Details')).toEqual({ value: 'Car', details: 'Details' });
    });

    it('creates stable seeded rolls through the domain engine', () => {
        const adapted = adaptAppData({
            cars, races: [], prStunts: [], carTypes: [],
            activeCategories: ['car_class'], count: 2, seed: 'regression', unique: true
        });
        const first = roll(adapted.request);
        expect(roll(adapted.request)).toEqual(first);
        expect(first.results).toHaveLength(2);
    });
});
