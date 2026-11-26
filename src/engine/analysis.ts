import { mulberry32, shuffleInPlace } from './rng';
import type {
  AnalysisResult,
  Experiment,
  HistogramBin,
  VerdictLabel,
} from './types';

const PERMUTATION_SEED = 20261130;
const BOOTSTRAP_SEED = 19840421;
const SHUFFLES = 10000;
const BOOTSTRAP_SAMPLES = 5000;
const HIST_BINS = 12;

function mean(xs: number[]): number {
  return xs.reduce((acc, x) => acc + x, 0) / xs.length;
}

function sampleVariance(xs: number[], m: number): number {
  if (xs.length < 2) return 0;
  let sumSq = 0;
  for (const x of xs) {
    const d = x - m;
    sumSq += d * d;
  }
  return sumSq / (xs.length - 1);
}

function quantile(sorted: number[], q: number): number {
  if (sorted.length === 0) return 0;
  const pos = (sorted.length - 1) * q;
  const base = Math.floor(pos);
  const rest = pos - base;
  if (sorted[base + 1] !== undefined) {
    return sorted[base] + rest * (sorted[base + 1] - sorted[base]);
  }
  return sorted[base];
}

function buildHistogram(
  diffs: number[],
  obsDiff: number,
  binCount = HIST_BINS,
): HistogramBin[] {
  if (diffs.length === 0) return [];
  let min = diffs[0];
  let max = diffs[0];
  for (const d of diffs) {
    if (d < min) min = d;
    if (d > max) max = d;
  }

  // Ensure observed diff is within visual span if close, or handle zero-variance
  if (max === min) {
    min -= 0.5;
    max += 0.5;
  }

  const width = (max - min) / binCount;
  const counts = new Array<number>(binCount).fill(0);

  for (const d of diffs) {
    let idx = Math.floor((d - min) / width);
    if (idx >= binCount) idx = binCount - 1;
    if (idx < 0) idx = 0;
    counts[idx]++;
  }

  const maxCount = Math.max(...counts, 1);

  return counts.map((count, i) => {
    const start = min + i * width;
    const end = start + width;
    const center = (start + end) / 2;
    const isHit =
      obsDiff >= 0
        ? center >= obsDiff || (obsDiff >= start && obsDiff <= end)
        : center <= obsDiff || (obsDiff >= start && obsDiff <= end);

    return {
      start,
      end,
      center,
      count,
      heightPct: Math.max(4, Math.round((count / maxCount) * 100)),
      isHit,
    };
  });
}

function formatSigned(val: number): string {
  const rounded = Math.abs(val) < 0.05 ? 0 : val;
  const str = Math.abs(rounded).toFixed(1);
  return rounded >= 0 ? `+${str}` : `−${str}`;
}

/**
 * Estimates extra days needed to reach ~80% power to detect either the current
 * observed difference or a meaningful 0.5-point shift on a 5-point scale.
 * Heuristic: n_per_group ≈ 2 * ((1.96 + 0.84)^2 * s_pooled^2) / delta^2.
 */
function estimateExtraDays(
  groupA: number[],
  groupB: number[],
  meanA: number,
  meanB: number,
  scaleRange: number,
): number {
  const varA = sampleVariance(groupA, meanA);
  const varB = sampleVariance(groupB, meanB);
  const pooledVar =
    ((groupA.length - 1) * varA + (groupB.length - 1) * varB) /
    Math.max(1, groupA.length + groupB.length - 2);

  const minMeaningfulDelta = Math.max(0.4, scaleRange * 0.125);
  const delta = Math.max(Math.abs(meanB - meanA), minMeaningfulDelta);
  const zFactor = (1.96 + 0.84) ** 2; // 7.84 for alpha=0.05, power=0.80

  const neededPerGroup = Math.ceil((2 * zFactor * Math.max(pooledVar, 0.25)) / (delta * delta));
  const currentMinGroup = Math.min(groupA.length, groupB.length);
  const extraActive = Math.max(0, (neededPerGroup - currentMinGroup) * 2);

  if (extraActive <= 7) return 7;
  if (extraActive <= 14) return 14;
  return 21;
}

/**
 * Pure statistical analysis of an experiment's logged days.
 * Excludes rest ('W') days and unlogged days.
 */
export function analyzeExperiment(experiment: Experiment): AnalysisResult {
  const groupA: number[] = [];
  const groupB: number[] = [];
  let restOrMissed = 0;

  for (const day of experiment.schedule) {
    if (day.assignment === 'W') {
      restOrMissed++;
      continue;
    }
    const log = experiment.logs[day.dayNumber];
    if (!log || typeof log.rating !== 'number' || Number.isNaN(log.rating)) {
      restOrMissed++;
      continue;
    }
    if (day.assignment === 'A') groupA.push(log.rating);
    else groupB.push(log.rating);
  }

  const nA = groupA.length;
  const nB = groupB.length;
  const totalLogged = nA + nB;
  const totalDays = experiment.schedule.length;

  // Minimum data rule: at least 4 logged days in each group
  if (nA < 4 || nB < 4) {
    const needA = Math.max(0, 4 - nA);
    const needB = Math.max(0, 4 - nB);
    const needTotal = needA + needB;
    return {
      nA,
      nB,
      restOrMissed,
      totalDays,
      totalLogged,
      meanA: nA > 0 ? mean(groupA) : null,
      meanB: nB > 0 ? mean(groupB) : null,
      diff: nA > 0 && nB > 0 ? mean(groupB) - mean(groupA) : null,
      pValue: null,
      ciLow: null,
      ciHigh: null,
      probPositive: null,
      probNegative: null,
      verdict: 'Too early',
      surePercent: null,
      sentence: `You have ${nB} test ${nB === 1 ? 'day' : 'days'} and ${nA} usual ${nA === 1 ? 'day' : 'days'} logged. Hunch needs at least 4 logged days in each group before drawing any conclusion.`,
      whatWouldSettleIt: `Log at least ${needTotal} more ${needTotal === 1 ? 'day' : 'days'} (${needB > 0 ? `${needB} test` : ''}${needB > 0 && needA > 0 ? ' and ' : ''}${needA > 0 ? `${needA} usual` : ''}) to unlock your first verdict.`,
      suggestedExtraDays: 7,
      wideInterval: false,
      powerNote: null,
      histogram: [],
      shufflesCount: SHUFFLES,
      bootstrapCount: BOOTSTRAP_SAMPLES,
    };
  }

  const meanA = mean(groupA);
  const meanB = mean(groupB);
  const obsDiff = meanB - meanA;

  // 1. Permutation test (10,000 shuffles, fixed seed)
  const combined = [...groupA, ...groupB];
  const permRand = mulberry32(PERMUTATION_SEED);
  const permDiffs = new Array<number>(SHUFFLES);
  let extremeCount = 0;

  for (let i = 0; i < SHUFFLES; i++) {
    shuffleInPlace(combined, permRand);
    let sumB = 0;
    for (let j = 0; j < nB; j++) sumB += combined[j];
    let sumA = 0;
    for (let j = nB; j < combined.length; j++) sumA += combined[j];
    const d = sumB / nB - sumA / nA;
    permDiffs[i] = d;
    if (Math.abs(d) >= Math.abs(obsDiff) - 1e-12) {
      extremeCount++;
    }
  }

  const pValue = extremeCount / SHUFFLES;
  const histogram = buildHistogram(permDiffs, obsDiff, HIST_BINS);

  // 2. Bootstrap 95% interval & probability effect is positive
  const bootRand = mulberry32(BOOTSTRAP_SEED);
  const bootDiffs = new Array<number>(BOOTSTRAP_SAMPLES);
  let posCount = 0;
  let negCount = 0;

  for (let i = 0; i < BOOTSTRAP_SAMPLES; i++) {
    let sumB = 0;
    for (let j = 0; j < nB; j++) {
      sumB += groupB[Math.floor(bootRand() * nB)];
    }
    let sumA = 0;
    for (let j = 0; j < nA; j++) {
      sumA += groupA[Math.floor(bootRand() * nA)];
    }
    const d = sumB / nB - sumA / nA;
    bootDiffs[i] = d;
    if (d > 0) posCount++;
    else if (d < 0) negCount++;
  }

  bootDiffs.sort((a, b) => a - b);
  const ciLow = quantile(bootDiffs, 0.025);
  const ciHigh = quantile(bootDiffs, 0.975);
  const probPositive = posCount / BOOTSTRAP_SAMPLES;
  const probNegative = negCount / BOOTSTRAP_SAMPLES;

  const scaleRange = Math.max(1, experiment.scaleMax - experiment.scaleMin);
  const ciWidth = ciHigh - ciLow;
  const wideInterval = ciLow < 0 && ciHigh > 0 && ciWidth > scaleRange * 0.35;

  // 3. Verdict mapping (plain language, never overclaim)
  let verdict: VerdictLabel;
  let surePercent: number;

  if (obsDiff > 0 && (probPositive >= 0.75 || pValue < 0.10) && probPositive >= 0.70) {
    verdict = 'Probably helps';
    surePercent = Math.round(probPositive * 100);
  } else if (obsDiff < 0 && (probNegative >= 0.75 || pValue < 0.10) && probNegative >= 0.70) {
    verdict = 'Probably hurts';
    surePercent = Math.round(probNegative * 100);
  } else if (nA >= 6 && nB >= 6 && pValue >= 0.30 && !wideInterval) {
    verdict = 'No clear effect';
    surePercent = Math.round((1 - Math.abs(probPositive - 0.5) * 2) * 100);
  } else {
    verdict = 'Not sure yet';
    surePercent = Math.round(Math.max(probPositive, probNegative) * 100);
  }

  const measureLower = experiment.measureLabel.toLowerCase();
  const absDiffStr = Math.abs(obsDiff).toFixed(1);
  const meanBStr = meanB.toFixed(1);
  const meanAStr = meanA.toFixed(1);
  const ciLowStr = formatSigned(ciLow);
  const ciHighStr = formatSigned(ciHigh);

  let sentence = '';
  if (verdict === 'Probably helps') {
    sentence = `On test days your ${measureLower} was about ${absDiffStr} points higher (${meanBStr} versus ${meanAStr}; plausible range ${ciLowStr} to ${ciHighStr}). Treat this as a solid lead across ${totalLogged} logged days, not a proven fact.`;
  } else if (verdict === 'Probably hurts') {
    sentence = `On test days your ${measureLower} was about ${absDiffStr} points lower (${meanBStr} versus ${meanAStr}; plausible range ${ciLowStr} to ${ciHighStr}). This suggests the change may be working against you.`;
  } else if (verdict === 'No clear effect') {
    sentence = `Your ${measureLower} looked very similar on both kinds of days (${meanBStr} on test days versus ${meanAStr} on usual days; plausible range ${ciLowStr} to ${ciHighStr}).`;
  } else {
    sentence = `On test days your ${measureLower} averaged ${meanBStr} versus ${meanAStr} on usual days (difference ${formatSigned(obsDiff)}, plausible range ${ciLowStr} to ${ciHighStr}). Chance alone could still explain this gap.`;
  }

  const suggestedExtraDays = estimateExtraDays(groupA, groupB, meanA, meanB, scaleRange);

  let whatWouldSettleIt = '';
  if (verdict === 'No clear effect') {
    whatWouldSettleIt = `With ${totalLogged} days logged, any true effect is likely small. You can wrap up here or extend by ${suggestedExtraDays} days to check for a subtle difference.`;
  } else {
    whatWouldSettleIt = `${suggestedExtraDays} more days would likely push the answer past 90% sure or back toward "no effect". Want Hunch to schedule them?`;
  }

  const powerNote = wideInterval
    ? `The plausible range (${ciLowStr} to ${ciHighStr}) crosses zero widely. Extending the experiment by ${suggestedExtraDays} days will narrow it.`
    : null;

  return {
    nA,
    nB,
    restOrMissed,
    totalDays,
    totalLogged,
    meanA,
    meanB,
    diff: obsDiff,
    pValue,
    ciLow,
    ciHigh,
    probPositive,
    probNegative,
    verdict,
    surePercent,
    sentence,
    whatWouldSettleIt,
    suggestedExtraDays,
    wideInterval,
    powerNote,
    histogram,
    shufflesCount: SHUFFLES,
    bootstrapCount: BOOTSTRAP_SAMPLES,
  };
}
