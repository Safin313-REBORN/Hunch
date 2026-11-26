import { mulberry32, shuffleInPlace } from './rng';
import type { DayAssignment, ScheduleDay } from './types';

function hasLongRun(seq: DayAssignment[], maxRun = 3): boolean {
  let run = 0;
  let prev: DayAssignment | null = null;
  for (const item of seq) {
    if (item === 'W') {
      run = 0;
      prev = null;
      continue;
    }
    if (item === prev) {
      run += 1;
      if (run > maxRun) return true;
    } else {
      prev = item;
      run = 1;
    }
  }
  return false;
}

/**
 * Build a balanced sequence of `activeCount` A/B assignments with |count(A) - count(B)| <= 1
 * and no more than 3 identical days in a row.
 */
function buildBalancedActiveSequence(
  activeCount: number,
  rand: () => number,
  biasFirst: 'A' | 'B' = 'B',
): ('A' | 'B')[] {
  if (activeCount <= 0) return [];
  const countB =
    biasFirst === 'B' ? Math.ceil(activeCount / 2) : Math.floor(activeCount / 2);
  const countA = activeCount - countB;
  const base: ('A' | 'B')[] = [
    ...Array<'A'>(countA).fill('A'),
    ...Array<'B'>(countB).fill('B'),
  ];

  // Try random shuffles first
  for (let attempt = 0; attempt < 200; attempt++) {
    const candidate = shuffleInPlace([...base], rand);
    if (!hasLongRun(candidate, 3)) {
      return candidate;
    }
  }

  // Deterministic fallback interleaving if random attempts fail (e.g. tiny N)
  const fallback: ('A' | 'B')[] = [];
  let remA = countA;
  let remB = countB;
  let turn: 'A' | 'B' = biasFirst;
  while (remA > 0 || remB > 0) {
    if (turn === 'B' && remB > 0) {
      fallback.push('B');
      remB--;
      turn = 'A';
    } else if (turn === 'A' && remA > 0) {
      fallback.push('A');
      remA--;
      turn = 'B';
    } else if (remB > 0) {
      fallback.push('B');
      remB--;
    } else {
      fallback.push('A');
      remA--;
    }
  }
  return fallback;
}

/**
 * Generates a balanced randomized schedule of A (usual), B (test), and optional W (rest) days.
 * When `washout` is true, 1 rest day (`W`) is placed after switches between A and B blocks,
 * keeping total length equal to `days`, |count(A) - count(B)| <= 1, and max run <= 3.
 */
export function generateSchedule(
  days: number,
  seed: number,
  washout: boolean,
): ScheduleDay[] {
  const rand = mulberry32(seed);
  const totalDays = Math.max(1, Math.floor(days));

  if (!washout || totalDays < 4) {
    const seq = buildBalancedActiveSequence(totalDays, rand, rand() < 0.5 ? 'A' : 'B');
    return seq.map((assignment, idx) => ({ dayNumber: idx + 1, assignment }));
  }

  // Build alternating blocks of size 2..3 separated by a single 'W' rest day
  // Choose number of blocks k so activeDays = totalDays - (k - 1) fits in blocks of 2..3
  let k = Math.max(2, Math.round((totalDays + 1) / 3.5));
  while (k > 2 && totalDays - (k - 1) < 2 * k) k--;
  while (totalDays - (k - 1) > 3 * k) k++;

  const activeDays = totalDays - (k - 1);
  const first: 'A' | 'B' = rand() < 0.5 ? 'A' : 'B';
  const second: 'A' | 'B' = first === 'A' ? 'B' : 'A';

  const nFirstBlocks = Math.ceil(k / 2);
  const nSecondBlocks = Math.floor(k / 2);
  const totalFirst =
    first === 'B' ? Math.ceil(activeDays / 2) : Math.floor(activeDays / 2);
  const totalSecond = activeDays - totalFirst;

  const splitIntoBlocks = (total: number, count: number): number[] => {
    const base = Math.floor(total / count);
    const rem = total % count;
    const sizes = Array.from({ length: count }, (_, i) =>
      i < rem ? base + 1 : base,
    );
    return shuffleInPlace(sizes, rand);
  };

  const firstSizes = splitIntoBlocks(totalFirst, nFirstBlocks);
  const secondSizes = splitIntoBlocks(totalSecond, nSecondBlocks);

  const seq: DayAssignment[] = [];
  for (let i = 0; i < k; i++) {
    const label = i % 2 === 0 ? first : second;
    const size =
      i % 2 === 0
        ? firstSizes[Math.floor(i / 2)]
        : secondSizes[Math.floor(i / 2)];
    for (let j = 0; j < size; j++) {
      seq.push(label);
    }
    if (i < k - 1) {
      seq.push('W');
    }
  }

  return seq.map((assignment, idx) => ({ dayNumber: idx + 1, assignment }));
}

/**
 * Appends `extraDays` new randomized days to an existing schedule,
 * maintaining overall A/B balance (+/- 1) and the max-3 run-length rule.
 */
export function extendSchedule(
  existing: ScheduleDay[],
  extraDays: number,
  seed: number,
  washout: boolean,
): ScheduleDay[] {
  const rand = mulberry32(seed);
  const countA = existing.filter((d) => d.assignment === 'A').length;
  const countB = existing.filter((d) => d.assignment === 'B').length;
  const biasFirst: 'A' | 'B' = countA > countB ? 'B' : 'A';

  const addition = generateSchedule(extraDays, Math.floor(rand() * 1e9), washout);
  // Adjust first vs second if needed to keep global balance
  const newA = addition.filter((d) => d.assignment === 'A').length;
  const newB = addition.filter((d) => d.assignment === 'B').length;
  const totalA = countA + newA;
  const totalB = countB + newB;

  if (Math.abs(totalA - totalB) > 1) {
    const activeSeq = buildBalancedActiveSequence(extraDays, rand, biasFirst);
    const startDay = existing.length + 1;
    return [
      ...existing,
      ...activeSeq.map((assignment, idx) => ({
        dayNumber: startDay + idx,
        assignment,
      })),
    ];
  }

  const startDay = existing.length + 1;
  return [
    ...existing,
    ...addition.map((d, idx) => ({
      dayNumber: startDay + idx,
      assignment: d.assignment,
    })),
  ];
}
