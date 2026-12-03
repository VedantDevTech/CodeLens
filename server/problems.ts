import { PROBLEMS_PART_1 } from './problems-part1.ts';
import { PROBLEMS_PART_2 } from './problems-part2.ts';
import type { AlgorithmTestCase, ProblemDefinition, SqlDataset } from './types.ts';

export const ALL_PROBLEMS: ProblemDefinition[] = [
  ...PROBLEMS_PART_1,
  ...PROBLEMS_PART_2,
];

export const PROBLEM_BY_SLUG = new Map<string, ProblemDefinition>(
  ALL_PROBLEMS.map((p) => [p.slug, p])
);

export const PROBLEM_BY_ID = new Map<number, ProblemDefinition>(
  ALL_PROBLEMS.map((p) => [p.id, p])
);

function deepEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a === 'number' && typeof b === 'number') {
    if (Number.isNaN(a) && Number.isNaN(b)) return true;
    return Math.abs(a - b) < 1e-6;
  }
  if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object') {
    return false;
  }
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) {
      if (!deepEqual(a[i], b[i])) return false;
    }
    return true;
  }
  const objA = a as Record<string, unknown>;
  const objB = b as Record<string, unknown>;
  const keysA = Object.keys(objA);
  const keysB = Object.keys(objB);
  if (keysA.length !== keysB.length) return false;
  for (const k of keysA) {
    if (!Object.prototype.hasOwnProperty.call(objB, k)) return false;
    if (!deepEqual(objA[k], objB[k])) return false;
  }
  return true;
}

export function validateAlgorithmOutput(
  problem: ProblemDefinition,
  testCase: AlgorithmTestCase,
  actual: unknown
): { passed: boolean; reason?: string } {
  if (problem.validatorType === 'pair_sum_indices') {
    const [nums, target] = testCase.args as [number[], number];
    if (testCase.expected === null) {
      return actual === null
        ? { passed: true }
        : { passed: false, reason: 'Expected null when no valid pair exists.' };
    }
    if (!Array.isArray(actual) || actual.length !== 2) {
      return { passed: false, reason: 'Expected an array of two distinct indices [i, j].' };
    }
    const [i, j] = actual as [number, number];
    if (
      !Number.isInteger(i) ||
      !Number.isInteger(j) ||
      i === j ||
      i < 0 ||
      j < 0 ||
      i >= nums.length ||
      j >= nums.length
    ) {
      return { passed: false, reason: 'Indices must be two distinct valid positions in nums.' };
    }
    if (nums[i] + nums[j] !== target) {
      return {
        passed: false,
        reason: `nums[${i}] + nums[${j}] = ${nums[i] + nums[j]}, expected ${target}.`,
      };
    }
    return { passed: true };
  }

  if (problem.validatorType === 'dependency_build_order') {
    const [tasks, deps] = testCase.args as [string[], [string, string][]];
    if (testCase.expected === null) {
      return actual === null
        ? { passed: true }
        : { passed: false, reason: 'Expected null because the dependency graph contains a cycle.' };
    }
    if (!Array.isArray(actual) || actual.length !== tasks.length) {
      return { passed: false, reason: `Expected an ordering of all ${tasks.length} tasks.` };
    }
    const pos = new Map<string, number>();
    for (let idx = 0; idx < actual.length; idx++) {
      const t = String(actual[idx]);
      if (pos.has(t)) {
        return { passed: false, reason: `Task "${t}" appears more than once in build order.` };
      }
      pos.set(t, idx);
    }
    for (const t of tasks) {
      if (!pos.has(t)) {
        return { passed: false, reason: `Missing task "${t}" from build order.` };
      }
    }
    for (const [pre, nxt] of deps) {
      if ((pos.get(pre) ?? 0) >= (pos.get(nxt) ?? 0)) {
        return { passed: false, reason: `Dependency violated: "${pre}" must precede "${nxt}".` };
      }
    }
    return { passed: true };
  }

  return deepEqual(actual, testCase.expected)
    ? { passed: true }
    : { passed: false };
}

export function validateSqlDatasetResult(
  dataset: SqlDataset,
  actualColumns: string[],
  actualRows: unknown[][]
): { passed: boolean; reason?: string } {
  const normCols = actualColumns.map((c) => c.trim().toLowerCase());
  const expCols = dataset.expectedColumns.map((c) => c.trim().toLowerCase());
  if (normCols.length !== expCols.length) {
    return {
      passed: false,
      reason: `Expected columns [${dataset.expectedColumns.join(', ')}], received [${actualColumns.join(', ')}].`,
    };
  }
  for (let i = 0; i < expCols.length; i++) {
    if (normCols[i] !== expCols[i]) {
      return {
        passed: false,
        reason: `Column ${i + 1} expected "${dataset.expectedColumns[i]}", got "${actualColumns[i]}".`,
      };
    }
  }
  if (actualRows.length !== dataset.expectedRows.length) {
    return {
      passed: false,
      reason: `Expected ${dataset.expectedRows.length} row(s), received ${actualRows.length}.`,
    };
  }
  const normalizeCell = (v: unknown) => (v === undefined ? null : v);
  const normActual = actualRows.map((row) => row.map(normalizeCell));
  const normExp = dataset.expectedRows.map((row) => row.map(normalizeCell));

  if (dataset.orderMatters) {
    return deepEqual(normActual, normExp)
      ? { passed: true }
      : { passed: false, reason: 'Row values or ordering did not match expected output.' };
  }
  const sortKey = (row: unknown[]) => JSON.stringify(row);
  const sortedA = [...normActual].sort((a, b) => sortKey(a).localeCompare(sortKey(b)));
  const sortedE = [...normExp].sort((a, b) => sortKey(a).localeCompare(sortKey(b)));
  return deepEqual(sortedA, sortedE)
    ? { passed: true }
    : { passed: false, reason: 'Result rows did not match expected output.' };
}
