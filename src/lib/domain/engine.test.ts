import { describe, expect, it } from 'vitest';
import { decadeForYear, roll, type DomainRecord } from './engine';

const records: DomainRecord[] = [
  { kind: 'car', values: { manufacturer: 'A', year: '1940', decades: 'Pre-1950s', car_class: 'A', specific_car: 'A1' } },
  { kind: 'car', values: { manufacturer: 'B', year: '1955', decades: '1950s', car_class: 'B', specific_car: 'B1' } },
  { kind: 'car', values: { manufacturer: 'B', year: '1956', decades: '1950s', car_class: 'B', specific_car: 'B2' } },
  { kind: 'race', values: { track: 'Touge Run', track_subtype: 'Touge' } },
  { kind: 'race', values: { track: 'Circuit', track_subtype: 'Road' } },
  { kind: 'stunt', values: { pr_stunt_name: 'Jump', pr_stunt_type: 'Danger Sign' } }
];
const categories = [
  { id: 'manufacturer', relation: 'car' as const },
  { id: 'year', relation: 'car' as const },
  { id: 'track', relation: 'race' as const },
  { id: 'track_subtype', relation: 'race' as const },
  { id: 'car_class', relation: 'car' as const },
  { id: 'custom', values: ['x', 'y'] }
];

describe('pure roll engine', () => {
  it('is seeded and keeps derived fields from the same eligible record', () => {
    const request = { categories, records, count: 8, seed: 'same' };
    const a = roll(request);
    expect(roll(request)).toEqual(a);
    expect(a.results.every(r => r.manufacturer === 'A' ? r.year === '1940' : ['1955', '1956'].includes(r.year))).toBe(true);
  });

  it('weights derived values by eligible record count and honors filters', () => {
    const result = roll({ categories: categories.slice(0, 2), records, count: 20, seed: 2,
      eligible: r => r.kind !== 'car' || r.values.manufacturer === 'B' });
    expect(result.results.every(r => r.manufacturer === 'B')).toBe(true);
    expect(result.results.map(r => r.year).sort()).toEqual(expect.arrayContaining(['1955', '1956']));
  });

  it('supports partial locks and reports incompatible locks without inventing matches', () => {
    const result = roll({ categories: categories.slice(0, 2), records, count: 1, seed: 1,
      locks: { manufacturer: { 0: 'A' }, year: { 0: '1955' } } });
    expect(result.results).toEqual([]);
    expect(result.shortfall).toBe(1);
    expect(result.reason).toBe('no-compatible-combinations');
  });

  it('omits car class only for a Touge position', () => {
    const result = roll({ categories: categories.slice(0, 5), records, count: 12, seed: 3 });
    expect(result.results.some(r => r.track === 'Touge Run' && !('car_class' in r))).toBe(true);
    expect(result.results.some(r => r.track === 'Circuit' && 'car_class' in r)).toBe(true);
  });

  it('returns a bounded unique shortfall, while allowing repeated values across categories', () => {
    const result = roll({ categories: [{ id: 'choice', values: ['same', 'same', 'other'] }], records: [], count: 8, seed: 4, unique: true });
    expect(result.results).toHaveLength(2);
    expect(result.shortfall).toBe(6);
  });

  it('enumerates combinations never sampled by duplicate-mode rolls before reporting exhaustion', () => {
    const request = {
      categories: [{ id: 'left', values: ['a', 'b', 'c'] }, { id: 'right', values: ['1', '2', '3'] }],
      records: [], count: 9, seed: 'all', unique: true
    };
    const result = roll(request);
    expect(result.results).toHaveLength(9);
    expect(result.shortfall).toBe(0);
    expect(result.availableCombinations).toBe(9);
    expect(new Set(result.results.map(r => JSON.stringify(r))).size).toBe(9);
  });

  it('computes unique candidate availability across related groups and honors position locks', () => {
    const result = roll({
      categories: [
        { id: 'manufacturer', relation: 'car' },
        { id: 'track', relation: 'race' },
        { id: 'custom', values: ['x', 'y'] }
      ],
      records, count: 5, seed: 91, unique: true,
      locks: { track: { 0: 'Touge Run', 1: 'Touge Run', 2: 'Touge Run', 3: 'Touge Run', 4: 'Touge Run' } }
    });
    // Two eligible manufacturer values x one Touge track x two custom values.
    expect(result.availableCombinations).toBe(4);
    expect(result.results).toHaveLength(4);
    expect(result.shortfall).toBe(1);
    expect(result.reason).toBe('unique-combinations-exhausted');
    expect(result.results.every(r => r.track === 'Touge Run')).toBe(true);
  });

  it('returns a deterministic factorized sample when a position pool exceeds the requested count', () => {
    const result = roll({
      categories: [{ id: 'a', values: ['1', '2', '3', '4'] }, { id: 'b', values: ['x', 'y', 'z'] }],
      records: [], count: 10, seed: 1, unique: true
    });
    expect(result.reason).toBeUndefined();
    expect(result.availableCombinations).toBeNull();
    expect(result.results.length).toBeGreaterThan(0);
    expect(roll({
      categories: [{ id: 'a', values: ['1', '2', '3', '4'] }, { id: 'b', values: ['x', 'y', 'z'] }],
      records: [], count: 10, seed: 1, unique: true
    })).toEqual(result);
  });

  it('does not enumerate huge standalone Cartesian spaces or claim exact availability', () => {
    const result = roll({
      categories: [
        { id: 'a', values: Array.from({ length: 1_000 }, (_, i) => `a${i}`) },
        { id: 'b', values: Array.from({ length: 1_000 }, (_, i) => `b${i}`) }
      ],
      records: [], count: 20, seed: 'huge', unique: true
    });
    expect(result.results).toHaveLength(20);
    expect(new Set(result.results.map(row => JSON.stringify(row))).size).toBe(20);
    expect(result.availableCombinations).toBeNull();
    expect(roll({
      categories: [
        { id: 'a', values: Array.from({ length: 1_000 }, (_, i) => `a${i}`) },
        { id: 'b', values: Array.from({ length: 1_000 }, (_, i) => `b${i}`) }
      ],
      records: [], count: 20, seed: 'huge', unique: true
    })).toEqual(result);
  });

  it('samples tail diversity from products larger than 100,000 without claiming exhaustion', () => {
    const result = roll({
      categories: [
        { id: 'a', values: Array.from({ length: 1_000 }, (_, i) => `a${i}`) },
        { id: 'b', values: Array.from({ length: 1_000 }, (_, i) => `b${i}`) },
        { id: 'tail', values: ['tail'] }
      ],
      records: [], count: 40, seed: 'factorized-tail', unique: true
    });
    expect(result.results).toHaveLength(40);
    expect(result.results.every(row => row.tail === 'tail')).toBe(true);
    expect(result.availableCombinations).toBeNull();
    expect(roll({
      categories: [
        { id: 'a', values: Array.from({ length: 1_000 }, (_, i) => `a${i}`) },
        { id: 'b', values: Array.from({ length: 1_000 }, (_, i) => `b${i}`) },
        { id: 'tail', values: ['tail'] }
      ],
      records: [], count: 40, seed: 'factorized-tail', unique: true
    })).toEqual(result);
  });

  it('reports exact scarce union and handles per-position constrained pools', () => {
    const scarce = roll({
      categories: [{ id: 'v', values: ['only'] }], records: [], count: 4, seed: 1, unique: true
    });
    expect(scarce.results).toEqual([{ v: 'only' }]);
    expect(scarce.shortfall).toBe(3);
    expect(scarce.availableCombinations).toBe(1);

    const locks = roll({
      categories: [{ id: 'v', values: ['a', 'b', 'c'] }], records: [], count: 3, seed: 2, unique: true,
      locks: { v: { 0: 'a', 1: 'a' } }
    });
    expect(locks.results).toHaveLength(2);
    expect(locks.shortfall).toBe(1);
    expect(locks.availableCombinations).toBe(3);
    expect(locks.resultPositions).toHaveLength(2);
    expect(locks.resultPositions).toEqual([0, 2]);
  });

  it('keeps duplicate branch multiplicity, ignores car-class locks for Touge, and handles zero count', () => {
    const duplicateRecords: DomainRecord[] = [
      { kind: 'race', values: { track: 'Touge Run', __touge: 'true' } },
      { kind: 'race', values: { track: 'Touge Run', __touge: 'true' } },
      { kind: 'car', values: { car_class: 'A', manufacturer: 'Maker' } }
    ];
    const result = roll({
      categories: [
        { id: 'track', relation: 'race' },
        { id: 'car_class', relation: 'car' },
        { id: 'manufacturer', relation: 'car' }
      ],
      records: duplicateRecords, count: 1, seed: 'touge-lock', unique: true,
      locks: { car_class: { 0: 'impossible' } }
    });
    expect(result.results).toEqual([{ track: 'Touge Run', manufacturer: 'Maker' }]);

    const zero = roll({ categories: [{ id: 'x', values: ['x'] }], records: [], count: 0, seed: 1, unique: true });
    expect(zero.results).toEqual([]);
    expect(zero.shortfall).toBe(0);
  });

  it('reports incompatibility when any requested position has an empty candidate pool', () => {
    const result = roll({
      categories: [{ id: 'value', values: ['a', 'b', 'c'] }],
      records: [], count: 2, seed: 11, unique: true,
      locks: { value: { 0: 'missing' } }
    });
    expect(result.results).toHaveLength(1);
    expect(result.resultPositions).toEqual([1]);
    expect(result.shortfall).toBe(1);
    expect(result.reason).toBe('no-compatible-combinations');
    expect(result.availableCombinations).toBeNull();
  });

  it('reports no eligible records only when a required relation has none', () => {
    const result = roll({
      categories: [{ id: 'car_class', relation: 'car' }],
      records: [], count: 2, seed: 1, unique: true
    });
    expect(result.reason).toBe('no-eligible-records');
  });

  it('chooses a viable Touge race instead of shortfalling on an incompatible circuit', () => {
    const result = roll({
      categories: [
        { id: 'track', relation: 'race' },
        { id: 'car_class', relation: 'car' },
        { id: 'manufacturer', relation: 'car' }
      ],
      records: [
        { kind: 'race', values: { track: 'Circuit' } },
        { kind: 'race', values: { track: 'Touge Run' } },
        { kind: 'car', values: { car_class: 'A', manufacturer: 'Maker' } }
      ],
      count: 8, seed: 'viable-race', locks: { car_class: Object.fromEntries(Array.from({ length: 8 }, (_, i) => [i, 'missing'])) }
    });
    expect(result.results).toHaveLength(8);
    expect(result.results.every(row => row.track === 'Touge Run' && !('car_class' in row))).toBe(true);
  });

  it('finds a complete unique assignment when greedy choice would block a locked position', () => {
    const result = roll({
      categories: [{ id: 'value', values: ['a', 'b'] }], records: [], count: 2,
      seed: 1, unique: true, locks: { value: { 1: 'a' } }
    });
    expect(result.results).toHaveLength(2);
    expect(new Set(result.results.map(r => r.value))).toEqual(new Set(['a', 'b']));
    expect(result.shortfall).toBe(0);
  });

  it('samples large non-unique product spaces without enumerating the product', () => {
    const largeRecords: DomainRecord[] = [
      ...Array.from({ length: 1_500 }, (_, i) => ({
        kind: 'car' as const, values: { specific_car: `Car ${i}`, manufacturer: `Maker ${i % 50}` }
      })),
      ...Array.from({ length: 150 }, (_, i) => ({
        kind: 'race' as const, values: { track: `Race ${i}`, track_subtype: i % 2 ? 'Sprint' : 'Circuit' }
      }))
    ];
    const request = {
      categories: [
        { id: 'specific_car', relation: 'car' as const },
        { id: 'manufacturer', relation: 'car' as const },
        { id: 'track', relation: 'race' as const },
        { id: 'weather', values: Array.from({ length: 100 }, (_, i) => `Weather ${i}`) }
      ],
      records: largeRecords, count: 40, seed: 'large-nonunique', unique: false
    };
    const result = roll(request);
    expect(result.reason).toBeUndefined();
    expect(result.results).toHaveLength(40);
    expect(roll(request)).toEqual(result);
    expect(result.results.every(row => row.specific_car && row.manufacturer && row.track && row.weather)).toBe(true);
  });

  it('handles empty pools and pre-1950 decade grouping', () => {
    expect(roll({ categories: [{ id: 'year', relation: 'car' }], records: [], count: 2, seed: 1 }).reason).toBe('no-eligible-records');
    expect(decadeForYear(1949)).toBe('Pre-1950s');
    expect(decadeForYear(1950)).toBe('1950s');
  });

  it('does not omit car_class when only track_subtype (Sprint) is active', () => {
    const sprintOnly = roll({
      categories: [
        { id: 'track_subtype', relation: 'race' },
        { id: 'car_class', relation: 'car' }
      ],
      records: [
        { kind: 'race', values: { track: 'Mt. Haruna', tracktype: 'Touge', track_subtype: 'Sprint', __touge: 'true' } },
        { kind: 'car', values: { car_class: 'A' } }
      ],
      count: 1, seed: 'subtype-only', unique: true
    });
    expect(sprintOnly.results).toEqual([{ track_subtype: 'Sprint', car_class: 'A' }]);
  });
});

