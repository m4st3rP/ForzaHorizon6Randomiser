/** A weighted set of values for one disjoint group of row categories. */
export type Factor = Array<{ values: Record<string, string>; weight: bigint }>;
/** A product of factors. */
export type Branch = Factor[];

export interface FactorizedSample {
  rows: Array<Record<string, string>>;
  exhausted: boolean;
}

type Option = { values: Record<string, string>; weight: bigint; signature: string };
type PreparedBranch = {
  options: Option[][];
  optionMaps: Array<Map<string, Option>>;
  factorKeys: string[][];
  sums: bigint[];
  total: bigint;
  keys: string[];
};

const signature = (row: Record<string, string>) =>
  JSON.stringify(Object.keys(row).sort().map(key => [key, row[key]]));

/** Draw an unbiased bigint below bound using 32-bit chunks from rng. */
function randomBelow(bound: bigint, rng: () => number): bigint {
  if (bound <= 0n) throw new RangeError('bound must be positive');
  if (bound === 1n) return 0n;
  const bits = (bound - 1n).toString(2).length;
  const chunks = Math.ceil(bits / 32);
  const range = 1n << BigInt(chunks * 32);
  const cutoff = range - range % bound;
  while (true) {
    let value = 0n;
    for (let i = 0; i < chunks; i++) {
      const sample = rng();
      if (!Number.isFinite(sample) || sample < 0 || sample >= 1)
        throw new RangeError('rng must return a number in [0, 1)');
      value = (value << 32n) | BigInt(Math.floor(sample * 0x100000000));
    }
    if (value < cutoff) return value % bound;
  }
}

function choose<T extends { weight: bigint }>(items: readonly T[], total: bigint, rng: () => number): T {
  let ticket = randomBelow(total, rng);
  for (const item of items) {
    if (ticket < item.weight) return item;
    ticket -= item.weight;
  }
  throw new Error('inconsistent weighted total');
}

/**
 * Samples weighted visible rows without replacement, without materializing the
 * Cartesian product. Each row's probability is proportional to its total
 * weight across all branches that produce it.
 */
export function sampleFactorized(
  branches: readonly Branch[],
  count: number,
  rng: () => number,
): FactorizedSample {
  const prepared: PreparedBranch[] = branches.map(branch => {
    const options = branch.map(factor => {
      const unique = new Map<string, Option>();
      let schema: string | undefined;
      for (const entry of factor) {
        if (entry.weight < 0n) throw new RangeError('weights must be non-negative');
        const entrySchema = JSON.stringify(Object.keys(entry.values).sort());
        if (schema !== undefined && schema !== entrySchema)
          throw new Error('all alternatives in a factor must have the same category keys');
        schema = entrySchema;
        const sig = signature(entry.values);
        const prior = unique.get(sig);
        if (prior) prior.weight += entry.weight;
        else unique.set(sig, { values: { ...entry.values }, weight: entry.weight, signature: sig });
      }
      return [...unique.values()].filter(option => option.weight > 0n);
    });
    const sums = options.map(items => items.reduce((sum, item) => sum + item.weight, 0n));
    const factorKeys = options.map(items => Object.keys(items[0]?.values ?? {}).sort());
    const keys = factorKeys.flat().sort();
    if (new Set(keys).size !== keys.length) throw new Error('factor category keys must be disjoint');
    const optionMaps = options.map(items => new Map(items.map(option => [option.signature, option])));
    return { options, optionMaps, factorKeys, sums, total: sums.reduce((product, sum) => product * sum, 1n), keys };
  });

  const exclusions = new Map<string, Record<string, string>>();
  const rows: Array<Record<string, string>> = [];
  const requested = Math.max(0, Math.floor(count));

  const branchRowWeight = (branch: PreparedBranch, row: Record<string, string>): bigint => {
    const rowKeys = Object.keys(row).sort();
    if (rowKeys.length !== branch.keys.length || rowKeys.some((key, i) => key !== branch.keys[i])) return 0n;
    let weight = 1n;
    for (let index = 0; index < branch.options.length; index++) {
      const factorKey = branch.factorKeys[index];
      const projected = Object.fromEntries(factorKey.map(key => [key, row[key]]));
      const match = branch.optionMaps[index].get(signature(projected));
      if (!match) return 0n;
      weight *= match.weight;
    }
    return weight;
  };
  const remainingTotal = () => prepared.reduce((sum, branch) => {
    let total = branch.total;
    for (const row of exclusions.values()) total -= branchRowWeight(branch, row);
    return sum + total;
  }, 0n);

  for (let draw = 0; draw < requested; draw++) {
    const remaining = remainingTotal();
    if (remaining === 0n) break;
    const choices = prepared.map(branch => {
      let weight = branch.total;
      for (const row of exclusions.values()) weight -= branchRowWeight(branch, row);
      return { branch, weight };
    }).filter(item => item.weight > 0n);
    const selected = choose(choices, remaining, rng).branch;
    const branchExclusions = [...exclusions.values()].flatMap(row => {
      const weight = branchRowWeight(selected, row);
      if (weight === 0n) return [];
      return [{
        row,
        weight,
        factors: selected.factorKeys.map(keys =>
          signature(Object.fromEntries(keys.map(key => [key, row[key]])))),
      }];
    });
    const row: Record<string, string> = {};
    let prefixWeight = 1n;
    for (let index = 0; index < selected.options.length; index++) {
      const prefix = { ...row };
      const factor = selected.options[index];
      const excludedByOption = new Map<string, bigint>();
      for (const excluded of branchExclusions) {
        if (!Object.keys(prefix).every(key => excluded.row[key] === prefix[key])) continue;
        const optionSignature = excluded.factors[index];
        excludedByOption.set(optionSignature, (excludedByOption.get(optionSignature) ?? 0n) + excluded.weight);
      }
      const weighted = factor.map(option => {
        let weight = prefixWeight * option.weight;
        for (let other = index + 1; other < selected.sums.length; other++)
          weight *= selected.sums[other];
        weight -= excludedByOption.get(option.signature) ?? 0n;
        return { option, weight };
      }).filter(item => item.weight > 0n);
      const total = weighted.reduce((sum, item) => sum + item.weight, 0n);
      const selectedOption = choose(weighted, total, rng).option;
      Object.assign(row, selectedOption.values);
      prefixWeight *= selectedOption.weight;
    }
    rows.push(row);
    exclusions.set(signature(row), row);
  }
  return { rows, exhausted: remainingTotal() === 0n };
}

