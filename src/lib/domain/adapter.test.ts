import { describe, expect, it } from 'vitest';
import type { Car, CarType, PrStunt, Race } from '../types';
import { roll } from './engine';
import { adaptAppData, filterEligibleCars, filterEligibleRaces, relationForCategory } from './adapter';
import { translateDataValue } from '../i18n';

const cars: Car[] = [
  { Make: 'A', 'Car Name': '1940 A One', 'Car Type': 'Vintage', 'Car Class': 'D', Country: 'Japan', Collection: 'Autoshow', 'Add-Ons': '' },
  { Make: 'B', 'Car Name': '1965 B Two', 'Car Type': 'Modern', 'Car Class': 'A', Country: 'USA', Collection: 'Wheelspin', 'Add-Ons': 'Pack' },
  { Make: 'C', 'Car Name': '2020 C Three', 'Car Type': 'Unmapped', 'Car Class': 'S1', Country: 'UK', Collection: '', 'Add-Ons': '' }
];
const races: Race[] = [
  { Name: 'Touge Ridge', Type: 'Road', Subtype: 'Touge' },
  { Name: 'City Circuit', Type: 'Road', Subtype: 'Circuit' }
];
const stunts: PrStunt[] = [
  { Name: 'Big Jump', Type: 'Danger Sign' },
  { Name: 'Speed Run', Type: 'Speed Trap' }
];
const carTypes: CarType[] = [
  { Car_Type: 'Vintage', Category: 'Classics' },
  { Car_Type: 'Modern', Category: 'Sports' }
];

describe('app-data engine adapter', () => {
  it('maps supported app categories to compatible car, race and stunt records', () => {
    const adapted = adaptAppData({
      cars, races, prStunts: stunts, carTypes,
      activeCategories: ['manufacturer', 'year', 'decades', 'car_type', 'countries', 'specific_car', 'broader_car_categories',
        'track', 'track_subtype', 'pr_stunt_name', 'pr_stunt_type'],
      count: 10, seed: 'adapter'
    });
    const result = roll(adapted.request);
    for (const row of result.results) {
      if (row.manufacturer === 'A') {
        expect(row.year).toBe('1940');
        expect(row.decades).toBe('Pre-1950s');
        expect(row.car_type).toBe('Vintage');
        expect(row.broader_car_categories).toBe('Classics');
      }
      if (row.track === 'Touge Ridge') expect(row.track_subtype).toBe('Touge');
      expect(stunts.some(s => s.Name === row.pr_stunt_name && s.Type === row.pr_stunt_type)).toBe(true);
    }
    expect(adapted.warnings).toContain('No broad-category mapping for car type "Unmapped".');
  });

  it('rolls PR stunt names and types from the same stunt across seeds', () => {
    for (const seed of Array.from({ length: 20 }, (_, index) => `stunt-${index}`)) {
      const adapted = adaptAppData({
        cars, races, prStunts: stunts, carTypes,
        activeCategories: ['pr_stunt_name', 'pr_stunt_type'], count: 8, seed
      });
      for (const row of roll(adapted.request).results) {
        expect(stunts.some(stunt =>
          stunt.Name === row.pr_stunt_name && stunt.Type === row.pr_stunt_type
        )).toBe(true);
      }
    }
  });

  it('returns no stunt choices when the enabled stunt pool is empty', () => {
    const adapted = adaptAppData({
      cars, races, prStunts: [], carTypes,
      activeCategories: ['pr_stunt_name', 'pr_stunt_type'], count: 5, seed: 'empty-stunts'
    });
    expect(roll(adapted.request).results).toEqual([]);
  });

  it('rolls Horizon Special using its stable value without changing the displayed correction', () => {
    const stableValue = 'Reasonably Prices Cars';
    const adapted = adaptAppData({
      cars, races, prStunts: stunts, carTypes,
      baseOptions: { horizon_special: [stableValue] },
      activeCategories: ['horizon_special'], count: 5, seed: 'horizon-special'
    });
    expect(roll(adapted.request).results).toEqual(
      Array.from({ length: 5 }, () => ({ horizon_special: stableValue }))
    );
    expect(translateDataValue('horizon_special', stableValue, 'en')).toBe('Reasonably Priced Cars');
    expect(stableValue).toBe('Reasonably Prices Cars');
  });

  it('filters eligible cars before building records and preserves app acquisition semantics', () => {
    expect(filterEligibleCars(cars, ['Autoshow'])).toEqual([cars[1], cars[2]]);
    const adapted = adaptAppData({
      cars, races, prStunts: stunts, carTypes, activeCategories: ['manufacturer', 'year'],
      disabledAcquiredVia: ['Autoshow'], count: 5, seed: 1
    });
    expect(adapted.request.records.filter(r => r.kind === 'car').map(r => r.values.manufacturer)).toEqual(['B', 'C']);
    expect(roll(adapted.request).results.every(r => r.manufacturer !== 'A')).toBe(true);
  });

  it('supports supplied standalone and custom categories with position locks', () => {
    const adapted = adaptAppData({
      cars, races, prStunts: stunts, carTypes,
      baseOptions: { season: ['Summer', 'Winter'] },
      customCategories: [{ id: 'my_list', values: ['alpha', 'beta'] }],
      activeCategories: ['season', 'my_list', 'manufacturer'],
      lockedResults: { season: ['Winter'], my_list: ['beta'], manufacturer: ['B'] },
      count: 1, seed: 'locks'
    });
    expect(adapted.request.categories).toContainEqual({ id: 'season', values: ['Summer', 'Winter'] });
    expect(adapted.request.categories).toContainEqual({ id: 'my_list', values: ['alpha', 'beta'] });
    expect(roll(adapted.request).results).toEqual([{ manufacturer: 'B', season: 'Winter', my_list: 'beta' }]);
  });

  it('restricts car class for Touge even when only track name is active', () => {
    const adapted = adaptAppData({
      cars, races, prStunts: stunts, carTypes, activeCategories: ['track', 'car_class'],
      baseOptions: { car_class: ['D', 'A', 'S1'] }, count: 30, seed: 7
    });
    const results = roll(adapted.request).results;
    expect(results.some(r => r.track === 'Touge Ridge' && !('car_class' in r))).toBe(true);
    expect(results.some(r => r.track === 'City Circuit' && 'car_class' in r)).toBe(true);
  });

  it('identifies mappings and explicitly flags unsupported active categories', () => {
    expect(relationForCategory('specific_car')).toBe('car');
    expect(relationForCategory('track_subtype')).toBe('race');
    expect(relationForCategory('pr_stunt_type')).toBe('stunt');
    expect(relationForCategory('season')).toBeUndefined();
    const adapted = adaptAppData({
      cars, races, prStunts: stunts, carTypes, activeCategories: ['unknown'],
      count: 1, seed: 0
    });
    expect(adapted.request.categories).toEqual([]);
    expect(adapted.warnings).toContain('Active category "unknown" has no known relationship or option values; it was omitted.');
  });

  it('filters eligible cars by inclusive lower and upper car class range', () => {
    expect(filterEligibleCars(cars, [], 'B', 'A')).toEqual([cars[1]]);
    expect(filterEligibleCars(cars, [], 'A', 'S1')).toEqual([cars[1], cars[2]]);
    expect(filterEligibleCars(cars, ['Wheelspin'], 'A', 'S1')).toEqual([cars[2]]);
    const adapted = adaptAppData({
      cars, races, prStunts: stunts, carTypes,
      activeCategories: ['car_class', 'manufacturer'],
      minCarClass: 'A', maxCarClass: 'A',
      count: 5, seed: 'class-range'
    });
    const rolled = roll(adapted.request);
    expect(rolled.results).toHaveLength(5);
    expect(rolled.results.every(row => row.car_class === 'A' && row.manufacturer === 'B')).toBe(true);
  });

  it('filters eligible races by disabledTrackTypes so tracktype, track, and subtype stay compatible', () => {
    const mixedRaces: Race[] = [
      { Name: 'City Circuit', Type: 'Road', Subtype: 'Circuit' },
      { Name: 'Mud Trail', Type: ' Dirt ', Subtype: 'Sprint' },
      { Name: 'Strip Run', Type: 'Drag', Subtype: 'Sprint' }
    ];
    expect(filterEligibleRaces(mixedRaces, ['Road', 'Drag'])).toEqual([mixedRaces[1]]);
    const adapted = adaptAppData({
      cars, races: mixedRaces, prStunts: stunts, carTypes,
      activeCategories: ['tracktype', 'track', 'track_subtype'],
      disabledTrackTypes: ['Road', 'Drag'],
      count: 4, seed: 'track-filter'
    });
    const rolled = roll(adapted.request);
    expect(rolled.results).toHaveLength(4);
    expect(rolled.results.every(row => row.track === 'Mud Trail' && row.tracktype.trim() === 'Dirt')).toBe(true);
  });

  it('filters eligible races by disabledTrackSubtypes alongside track types', () => {
    const mixedRaces: Race[] = [
      { Name: 'City Circuit', Type: 'Road', Subtype: 'Circuit' },
      { Name: 'Coast Sprint', Type: 'Road', Subtype: ' Sprint ' },
      { Name: 'Mud Scramble', Type: 'Dirt', Subtype: 'Circuit' }
    ];
    expect(filterEligibleRaces(mixedRaces, [], ['Sprint'])).toEqual([mixedRaces[0], mixedRaces[2]]);
    expect(filterEligibleRaces(mixedRaces, ['Dirt'], ['Sprint'])).toEqual([mixedRaces[0]]);
    const adapted = adaptAppData({
      cars, races: mixedRaces, prStunts: stunts, carTypes,
      activeCategories: ['track', 'tracktype', 'track_subtype'],
      disabledTrackSubtypes: ['Sprint'],
      count: 6, seed: 'subtype-filter'
    });
    const rolled = roll(adapted.request);
    expect(rolled.results).toHaveLength(6);
    expect(rolled.results.every(row => row.track_subtype.trim() === 'Circuit')).toBe(true);
  });
});
