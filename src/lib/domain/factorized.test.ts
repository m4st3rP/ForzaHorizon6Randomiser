import { describe, expect, it } from 'vitest';
import { sampleFactorized, type Branch } from './factorized';

const seeded = (seed: number) => () => {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 0x100000000;
};

describe('sampleFactorized', () => {
  it('can reach the tail of a large product without enumerating it', () => {
    const branch: Branch = [
      Array.from({ length: 1000 }, (_, i) => ({ values: { a: String(i) }, weight: 1n })),
      Array.from({ length: 1000 }, (_, i) => ({ values: { b: String(i) }, weight: 1n })),
    ];
    let tailSeen = false;
    for (let seed = 0; seed < 100; seed++) {
      const result = sampleFactorized([branch], 12, seeded(seed));
      expect(result.rows).toHaveLength(12);
      expect(new Set(result.rows.map(row => JSON.stringify(row))).size).toBe(12);
      tailSeen ||= result.rows.some(row => Number(row.a) >= 990 || Number(row.b) >= 990);
    }
    expect(tailSeen).toBe(true);
  });

  it('combines duplicate branches and never returns duplicate visible rows', () => {
    const branch: Branch = [[{ values: { x: 'same' }, weight: 2n }]];
    const result = sampleFactorized([branch, branch, [[{ values: { x: 'other' }, weight: 1n }]]], 3, seeded(1));
    expect(result.rows).toHaveLength(2);
    expect(new Set(result.rows.map(row => row.x)).size).toBe(2);
    expect(result.exhausted).toBe(true);
  });

  it('reports exact exhaustion and handles empty products', () => {
    expect(sampleFactorized([[[]]], 2, seeded(0))).toEqual({ rows: [], exhausted: true });
    const emptyProduct = sampleFactorized([[]], 2, seeded(0));
    expect(emptyProduct).toEqual({ rows: [{}], exhausted: true });
  });

  it('supports weights beyond Number.MAX_SAFE_INTEGER and is deterministic', () => {
    const huge = BigInt(Number.MAX_SAFE_INTEGER) + 123n;
    const branches: Branch[] = [[
      [{ values: { x: 'a' }, weight: huge }, { values: { x: 'b' }, weight: 1n }],
    ]];
    expect(sampleFactorized(branches, 2, seeded(123))).toEqual(sampleFactorized(branches, 2, seeded(123)));
    expect(sampleFactorized(branches, 2, seeded(123)).rows).toHaveLength(2);
  });

  it('deduplicates options and respects exact category keys', () => {
    const result = sampleFactorized([[
      [{ values: { x: 'v' }, weight: 2n }, { values: { x: 'v' }, weight: 3n }],
      [{ values: { y: 'v' }, weight: 1n }],
    ]], 4, seeded(4));
    expect(result.rows).toHaveLength(1);
    expect(result.rows[0]).toEqual({ x: 'v', y: 'v' });
    expect(result.exhausted).toBe(true);
  });

  it('only excludes a row from branches with the exact same key set', () => {
    const withClass: Branch = [[{ values: { route: 'r', class: 'A' }, weight: 1n }]];
    const touge: Branch = [[{ values: { route: 'r' }, weight: 1n }]];
    const result = sampleFactorized([withClass, touge], 3, seeded(8));
    expect(result.rows).toHaveLength(2);
    expect(result.rows).toContainEqual({ route: 'r', class: 'A' });
    expect(result.rows).toContainEqual({ route: 'r' });
    expect(result.exhausted).toBe(true);
  });

  it('uses the selected prefix weight in conditional weighted choices', () => {
    const branch: Branch = [
      [{ values: { a: 'A' }, weight: 3n }, { values: { a: 'B' }, weight: 1n }],
      [{ values: { b: 'x' }, weight: 1n }, { values: { b: 'y' }, weight: 1n }],
    ];
    let eligible = 0;
    let aY = 0;
    for (let seed = 0; seed < 2000; seed++) {
      const { rows } = sampleFactorized([branch], 2, seeded(seed));
      if (rows[0].a === 'A' && rows[0].b === 'x') {
        eligible++;
        if (rows[1].a === 'A' && rows[1].b === 'y') aY++;
      }
    }
    // Given first row A/x, remaining weights are A/y=3, B/x=1, B/y=1.
    expect(eligible).toBeGreaterThan(100);
    expect(aY / eligible).toBeGreaterThan(0.52);
    expect(aY / eligible).toBeLessThan(0.68);
  });

  it('rejects alternatives with inconsistent key schemas', () => {
    expect(() => sampleFactorized([[
      [{ values: { route: 'r' }, weight: 1n }, { values: { route: 'r', class: 'A' }, weight: 1n }],
    ]], 1, seeded(0))).toThrow(/same category keys/);
  });
});
