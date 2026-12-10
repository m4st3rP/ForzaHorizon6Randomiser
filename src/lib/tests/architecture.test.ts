import { describe, expect, it } from 'vitest';
import type { Car } from '../types';
import { collectAcquisitionSources, deriveOptions, filterCars, parseDisplayOption } from '../utils/options';
import { createResults } from '../utils/randomizer-engine';
import { CATEGORIES } from '../utils/categories';

const cars: Car[] = [
    { Make: 'A', 'Car Name': '1998 Model', 'Car Type': 'Road', 'Car Class': 'A', Country: 'Japan', Collection: 'Autoshow, DLC', 'Add-Ons': 'Pack' },
    { Make: 'B', 'Car Name': '2005 Other', 'Car Type': 'Race', 'Car Class': 'B', Country: 'Italy', Collection: '', 'Add-Ons': '' }
];

describe('architecture domain modules', () => {
    it('filters cars by disabled acquisition sources and retains source-free cars', () => {
        expect(filterCars(cars, ['Autoshow', 'DLC'])).toEqual([cars[1]]);
        expect(collectAcquisitionSources(cars)).toEqual(['Autoshow', 'DLC']);
    });

    it('derives structured options and handles empty data', () => {
        const options = deriveOptions(cars, [], [], [], { season: ['Summer'] });
        expect(options.specific_car[0]).toEqual({ value: '1998 Model', details: 'Collection: Autoshow, DLC | Add-Ons: Pack' });
        expect(options.season).toEqual([{ value: 'Summer' }]);
        expect(deriveOptions([], [], [], [], {}).manufacturer).toBeUndefined();
        expect(parseDisplayOption('Car||Details')).toEqual({ value: 'Car', details: 'Details' });
    });

    it('creates stable seeded rolls, respects output count, and includes available categories', () => {
        const options = { car_class: [{ value: 'A' }, { value: 'B' }] };
        const first = createResults(CATEGORIES, options, 3, 'regression');
        expect(createResults(CATEGORIES, options, 3, 'regression')).toEqual(first);
        expect(first).toHaveLength(1);
        expect(first[0].results).toHaveLength(3);
    });
});
