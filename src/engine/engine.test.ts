import { describe, expect, it } from 'vitest';
import { analyzeExperiment } from './analysis';
import { createDemoExperiment } from './demoData';
import { buildSummaryText, exportToCSV } from './export';
import { extendSchedule, generateSchedule } from './schedule';
import type { Experiment, ScheduleDay } from './types';

function maxConsecutive(schedule: ScheduleDay[]): number {
  let maxRun = 0;
  let run = 0;
  let prev: string | null = null;
  for (const d of schedule) {
    if (d.assignment === 'W') {
      run = 0;
      prev = null;
      continue;
    }
    if (d.assignment === prev) {
      run++;
    } else {
      prev = d.assignment;
      run = 1;
    }
    if (run > maxRun) maxRun = run;
  }
  return maxRun;
}

function makeExperiment(
  ratingsA: number[],
  ratingsB: number[],
  overrides: Partial<Experiment> = {},
): Experiment {
  const schedule: ScheduleDay[] = [];
  const logs: Experiment['logs'] = {};
  let day = 1;
  for (const r of ratingsA) {
    schedule.push({ dayNumber: day, assignment: 'A' });
    logs[day] = { dayNumber: day, rating: r, loggedAt: '2026-11-01T20:00:00Z' };
    day++;
  }
  for (const r of ratingsB) {
    schedule.push({ dayNumber: day, assignment: 'B' });
    logs[day] = { dayNumber: day, rating: r, loggedAt: '2026-11-01T20:00:00Z' };
    day++;
  }
  return {
    id: 'test-exp',
    question: 'Does this test habit help?',
    testBehavior: 'Do the test habit',
    usualBehavior: 'Do the usual thing',
    measureLabel: 'Focus',
    scaleMin: 1,
    scaleMax: 5,
    scaleLowLabel: 'low',
    scaleHighLabel: 'high',
    durationDays: schedule.length,
    washout: false,
    seed: 12345,
    schedule,
    logs,
    createdAt: '2026-11-01T08:00:00Z',
    ...overrides,
  };
}

describe('Schedule generator', () => {
  it.each([7, 14, 21])('generates balanced %i-day schedule without washout and max run <= 3', (days) => {
    for (let seed = 1; seed <= 25; seed++) {
      const sched = generateSchedule(days, seed * 97, false);
      expect(sched).toHaveLength(days);
      const countA = sched.filter((d) => d.assignment === 'A').length;
      const countB = sched.filter((d) => d.assignment === 'B').length;
      expect(Math.abs(countA - countB)).toBeLessThanOrEqual(1);
      expect(maxConsecutive(sched)).toBeLessThanOrEqual(3);
    }
  });

  it.each([7, 14, 21])('generates balanced %i-day schedule with washout rest days between switches', (days) => {
    for (let seed = 1; seed <= 25; seed++) {
      const sched = generateSchedule(days, seed * 131, true);
      expect(sched).toHaveLength(days);
      const countA = sched.filter((d) => d.assignment === 'A').length;
      const countB = sched.filter((d) => d.assignment === 'B').length;
      expect(Math.abs(countA - countB)).toBeLessThanOrEqual(1);
      expect(maxConsecutive(sched)).toBeLessThanOrEqual(3);
      // No direct A->B or B->A switch without a W day
      for (let i = 1; i < sched.length; i++) {
        const prev = sched[i - 1].assignment;
        const curr = sched[i].assignment;
        if (prev !== 'W' && curr !== 'W') {
          expect(curr).toBe(prev);
        }
      }
    }
  });

  it('is deterministic for a given seed', () => {
    const s1 = generateSchedule(14, 999, true);
    const s2 = generateSchedule(14, 999, true);
    expect(s1).toEqual(s2);
  });

  it('extends schedule by 7 days while maintaining overall balance', () => {
    const base = generateSchedule(14, 42, true);
    const extended = extendSchedule(base, 7, 84, true);
    expect(extended).toHaveLength(21);
    const countA = extended.filter((d) => d.assignment === 'A').length;
    const countB = extended.filter((d) => d.assignment === 'B').length;
    expect(Math.abs(countA - countB)).toBeLessThanOrEqual(1);
  });
});

describe('Statistical analysis & verdict mapping', () => {
  it('enforces the minimum data rule (< 4 days in either group -> Too early)', () => {
    const exp = makeExperiment([3, 4, 3], [5, 5, 5, 5]);
    const res = analyzeExperiment(exp);
    expect(res.verdict).toBe('Too early');
    expect(res.pValue).toBeNull();
    expect(res.nA).toBe(3);
    expect(res.nB).toBe(4);
  });

  it('returns large p-value and No clear effect for identical groups', () => {
    const exp = makeExperiment([3, 4, 3, 4, 3, 4], [3, 4, 3, 4, 3, 4]);
    const res = analyzeExperiment(exp);
    expect(res.diff).toBeCloseTo(0, 5);
    expect(res.pValue).toBeGreaterThan(0.5);
    expect(res.verdict).toBe('No clear effect');
  });

  it('returns small p-value and Probably helps for clearly separated positive groups', () => {
    const exp = makeExperiment([2, 2, 1, 2, 2, 1], [5, 5, 4, 5, 5, 4]);
    const res = analyzeExperiment(exp);
    expect(res.diff).toBeGreaterThan(2.5);
    expect(res.pValue).toBeLessThan(0.01);
    expect(res.probPositive).toBeGreaterThan(0.95);
    expect(res.verdict).toBe('Probably helps');
    expect(res.histogram).toHaveLength(12);
    expect(res.histogram.some((b) => b.isHit)).toBe(true);
  });

  it('returns Probably hurts for clearly separated negative groups', () => {
    const exp = makeExperiment([5, 5, 4, 5, 5, 4], [2, 2, 1, 2, 2, 1]);
    const res = analyzeExperiment(exp);
    expect(res.diff).toBeLessThan(-2.5);
    expect(res.pValue).toBeLessThan(0.01);
    expect(res.verdict).toBe('Probably hurts');
  });

  it('returns Not sure yet and a power note when interval crosses zero widely', () => {
    const exp = makeExperiment([1, 5, 2, 5], [2, 5, 1, 5]);
    const res = analyzeExperiment(exp);
    expect(res.verdict).toBe('Not sure yet');
    expect(res.wideInterval).toBe(true);
    expect(res.powerNote).toContain('crosses zero widely');
  });

  it('excludes rest (W) days from analysis', () => {
    const exp = makeExperiment([2, 2, 2, 2], [4, 4, 4, 4]);
    exp.schedule.push({ dayNumber: 9, assignment: 'W' });
    exp.logs[9] = { dayNumber: 9, rating: 1, loggedAt: '2026-11-01T20:00:00Z' };
    const res = analyzeExperiment(exp);
    expect(res.nA).toBe(4);
    expect(res.nB).toBe(4);
    expect(res.meanA).toBe(2);
    expect(res.meanB).toBe(4);
  });

  it('produces a valid Probably helps verdict on the seeded demo experiment', () => {
    const demo = createDemoExperiment();
    const res = analyzeExperiment(demo);
    expect(res.verdict).toBe('Probably helps');
    expect(res.totalLogged).toBeGreaterThanOrEqual(10);
    expect(res.diff).toBeGreaterThan(0.4);
    expect(res.surePercent).toBeGreaterThanOrEqual(75);
  });
});

describe('Export helpers', () => {
  it('exports valid RFC 4180 CSV with escaped quotes, commas, and formula-safe notes', () => {
    const exp = makeExperiment([3, 4, 3, 4], [4, 5, 4, 5]);
    exp.logs[1].note = 'Slept badly, "woke up twice"';
    exp.logs[2].note = '=SUM(A1:A2)';
    const csv = exportToCSV(exp);
    const lines = csv.split('\n');
    expect(lines[0]).toBe('day,assignment,behavior,rating,note,logged_at');
    expect(lines[1]).toContain('"Slept badly, ""woke up twice"""');
    expect(lines[2]).toContain("'=SUM(A1:A2)");
    expect(lines).toHaveLength(9);
  });

  it('builds a plain-text summary containing disclaimer and sample sizes', () => {
    const demo = createDemoExperiment();
    const res = analyzeExperiment(demo);
    const text = buildSummaryText(demo, res);
    expect(text).toContain('Not medical advice. Results describe your own data only.');
    expect(text).toContain(demo.question);
    expect(text).toContain(res.verdict);
  });
});
