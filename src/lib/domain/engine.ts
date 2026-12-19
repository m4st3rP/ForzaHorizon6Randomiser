/** Pure, data-source-agnostic seeded roll engine. */
import { sampleFactorized, type Branch } from './factorized';
export type RecordKind = 'car' | 'race' | 'stunt';
export interface DomainRecord { kind: RecordKind; values: Record<string, string | undefined>; }
export interface RollCategory { id: string; relation?: RecordKind; values?: readonly string[]; }
export interface RollRequest {
  categories: readonly RollCategory[];
  records: readonly DomainRecord[];
  count: number;
  seed: string | number;
  unique?: boolean;
  /** category -> output index -> stable value */
  locks?: Readonly<Record<string, Readonly<Record<number, string>>>>;
  eligible?: (record: DomainRecord) => boolean;
  tougeMarker?: string;
}
export interface RollResult {
  results: Array<Record<string, string>>;
  /** Original requested position for each result, parallel to `results`. */
  resultPositions: number[];
  requested: number;
  shortfall: number;
  reason?: 'no-eligible-records' | 'no-compatible-combinations' | 'unique-combinations-exhausted';
  /** Exact distinct combination count when every position's pool was exhausted; otherwise null. */
  availableCombinations: number | null;
}

function hashSeed(seed: string | number): number {
  let hash = 0;
  for (const char of String(seed)) hash = (Math.imul(hash, 31) + char.charCodeAt(0)) | 0;
  return hash >>> 0;
}
function rng(seed: string | number): () => number {
  let a = hashSeed(seed);
  return () => {
    let t = a += 0x6D2B79F5;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rowKey = (row: Record<string, string>) => JSON.stringify(Object.keys(row).sort().map(k => [k, row[k]]));
interface Candidate { row: Record<string, string>; }

/**
 * Related records are sampled uniformly within each relation group, so derived
 * values are weighted by eligible-record count. Standalone values are uniform.
 * Unique rolls sample factorized visible rows per position, then find a maximum
 * matching so no visible row is assigned more than once.
 */
export function roll(request: RollRequest): RollResult {
  const count = Math.max(0, Math.floor(request.count));
  const random = rng(request.seed);
  const records = request.records.filter(r => !request.eligible || request.eligible(r));
  const groups = new Map<RecordKind, RollCategory[]>();
  for (const c of request.categories) if (c.relation)
    groups.set(c.relation, [...(groups.get(c.relation) ?? []), c]);
  const standalone = request.categories.filter(c => !c.relation);
  const kinds = (['race', 'car', 'stunt'] as const).filter(kind => groups.has(kind));
  const pools: Candidate[][] = [];

  // Default rolls do not need a catalogue of every possible combination.
  // Draw one underlying record per relation group and one value per standalone
  // category, retaining record-count weighting without a Cartesian product.
  if (!request.unique) {
    const results: Array<Record<string, string>> = [];
    const resultPositions: number[] = [];
    for (let position = 0; position < count; position++) {
      const compatible = (kind: RecordKind, categories: RollCategory[]) =>
        records.filter(record => record.kind === kind && categories.every(category =>
          record.values[category.id] !== undefined &&
          (request.locks?.[category.id]?.[position] === undefined ||
            request.locks[category.id][position] === record.values[category.id])));
      const standaloneOptions = standalone.map(category => [...new Set(category.values ?? [])].filter(value =>
        request.locks?.[category.id]?.[position] === undefined || request.locks[category.id][position] === value));
      const marker = (request.tougeMarker ?? 'touge').toLowerCase();
      const raceIdentifiesTouge = (raceGroup: readonly RollCategory[], race: DomainRecord) =>
        raceGroup.some(category =>
          (category.id === 'track' && race.values.__touge === 'true') ||
          race.values[category.id]!.toLowerCase().includes(marker)
        );
      const viableRaces = groups.has('race')
        ? compatible('race', groups.get('race')!).filter(race => {
            const raceGroup = groups.get('race')!;
            const touge = raceIdentifiesTouge(raceGroup, race);
            const carGroup = groups.get('car');
            const stuntGroup = groups.get('stunt');
            return (!carGroup || compatible('car', touge
              ? carGroup.filter(category => category.id !== 'car_class') : carGroup).length > 0) &&
              (!stuntGroup || compatible('stunt', stuntGroup).length > 0) &&
              standaloneOptions.every(values => values.length > 0);
          })
        : [];
      const row: Record<string, string> = {};
      let touge = false;
      let valid = true;
      for (const kind of kinds) {
        const group = groups.get(kind)!;
        const use: RollCategory[] = kind === 'car' && touge ? group.filter(c => c.id !== 'car_class') : group;
        const candidates: DomainRecord[] = kind === 'race' ? viableRaces : compatible(kind, use);
        if (!candidates.length) { valid = false; break; }
        const selected: DomainRecord = candidates[Math.floor(random() * candidates.length)];
        for (const c of use) row[c.id] = selected.values[c.id]!;
        if (kind === 'race') {
          touge = raceIdentifiesTouge(use, selected);
        }
      }
      if (!valid) continue;
      for (const [index, c] of standalone.entries()) {
        const values = standaloneOptions[index];
        if (!values.length) { valid = false; break; }
        row[c.id] = values[Math.floor(random() * values.length)];
      }
      if (valid) {
        results.push(row);
        resultPositions.push(position);
      }
    }
    const shortfall = count - results.length;
    const hasRelated = kinds.length > 0;
    const noEligible = hasRelated && kinds.some(kind => !records.some(record => record.kind === kind));
    return {
      results, resultPositions, requested: count, shortfall, availableCombinations: null,
      ...(shortfall ? { reason: noEligible ? 'no-eligible-records' as const : 'no-compatible-combinations' as const } : {})
    };
  }

  let allExhausted = true;
  const marker = (request.tougeMarker ?? 'touge').toLowerCase();
  for (let position = 0; position < count; position++) {
    // Branch separately by race-visible option so its hidden Touge property
    // can choose the applicable car factor without leaking into output rows.
    const races = groups.get('race');
    const raceOptions = races ? new Map<string, { values: Record<string, string>; weight: bigint; touge: boolean }>() : undefined;
    if (races) for (const record of records.filter(r => r.kind === 'race' && races.every(c =>
      r.values[c.id] !== undefined &&
      (request.locks?.[c.id]?.[position] === undefined || request.locks[c.id][position] === r.values[c.id])))) {
      const values = Object.fromEntries(races.map(c => [c.id, record.values[c.id]!]));
      const touge = races.some(c =>
        (c.id === 'track' && record.values.__touge === 'true') ||
        record.values[c.id]!.toLowerCase().includes(marker)
      );
      const key = JSON.stringify([values, touge]);
      const old = raceOptions!.get(key);
      raceOptions!.set(key, { values, touge, weight: (old?.weight ?? 0n) + 1n });
    }
    const seeds = raceOptions
      ? ([false, true] as const).map(touge => ({
          touge,
          options: [...raceOptions.values()].filter(option => option.touge === touge)
        })).filter(group => group.options.length)
      : [{ touge: false, options: [{ values: {}, weight: 1n }] }];
    const branches: Branch[] = [];
    for (const seed of seeds) {
      const branch: Branch = [];
      if (races) branch.push(seed.options.map(option => ({ values: option.values, weight: option.weight })));
      let valid = true;
      for (const kind of kinds) {
        if (kind === 'race') continue;
        const group = groups.get(kind)!;
        const use = kind === 'car' && seed.touge ? group.filter(c => c.id !== 'car_class') : group;
        const options = new Map<string, { values: Record<string, string>; weight: bigint }>();
        for (const record of records.filter(r => r.kind === kind && use.every(c =>
          r.values[c.id] !== undefined &&
          (request.locks?.[c.id]?.[position] === undefined || request.locks[c.id][position] === r.values[c.id])))) {
          const values = Object.fromEntries(use.map(c => [c.id, record.values[c.id]!]));
          const key = rowKey(values);
          const old = options.get(key);
          options.set(key, { values, weight: (old?.weight ?? 0n) + 1n });
        }
        if (!options.size) { valid = false; break; }
        branch.push([...options.values()]);
      }
      if (!valid) continue;
      for (const category of standalone) {
        const values = [...new Set(category.values ?? [])].filter(value =>
          request.locks?.[category.id]?.[position] === undefined || request.locks[category.id][position] === value)
          .map(value => ({ values: { [category.id]: value }, weight: 1n }));
        if (!values.length) { valid = false; break; }
        branch.push(values);
      }
      if (valid) branches.push(branch);
    }
    const sampled = sampleFactorized(branches, count, random);
    if (!sampled.exhausted) allExhausted = false;
    pools.push(sampled.rows.map(row => ({ row })));
  }

  // sampleFactorized returns a weighted random order without replacement;
  // maximum bipartite matching then finds the largest valid distinct assignment.
  // Greedy per-position picks can falsely shortfall (e.g. pools {a,b}, {a}).
  // Matching needs at most `count` choices from each position, so sampling
  // that many distinct rows per position is sufficient by Hall's theorem.
  const preferences = pools;
  const owner = new Map<string, number>();
  const assignment = new Map<number, Candidate>();
  const match = (position: number, visited: Set<string>): boolean => {
    for (const candidate of preferences[position]) {
      const k = rowKey(candidate.row);
      if (visited.has(k)) continue;
      visited.add(k);
      const previous = owner.get(k);
      if (previous === undefined || match(previous, visited)) {
        owner.set(k, position);
        assignment.set(position, candidate);
        return true;
      }
    }
    return false;
  };
  for (let position = 0; position < preferences.length; position++) match(position, new Set());
  const results = [...assignment.entries()].sort(([a], [b]) => a - b).map(([, candidate]) => candidate.row);
  const resultPositions = [...assignment.keys()].sort((a, b) => a - b);
  const union = new Set(pools.flatMap(pool => pool.map(item => rowKey(item.row))));
  const shortfall = count - results.length;
  return {
    results, resultPositions, requested: count, shortfall, availableCombinations: allExhausted ? union.size : null,
    ...(shortfall ? { reason: pools.some(pool => pool.length === 0)
      ? (kinds.some(kind => !records.some(record => record.kind === kind))
        ? 'no-eligible-records' as const : 'no-compatible-combinations' as const)
      : 'unique-combinations-exhausted' as const } : {})
  };
}

export function decadeForYear(year: number): string {
  return year < 1950 ? 'Pre-1950s' : `${Math.floor(year / 10) * 10}s`;
}
