import { generateSchedule } from './schedule';
import type { Experiment } from './types';

export interface HunchTemplate {
  chip: string;
  question: string;
  testBehavior: string;
  usualBehavior: string;
  measureLabel: string;
  scaleLowLabel: string;
  scaleHighLabel: string;
}

export const TEN_HUNCHES: HunchTemplate[] = [
  {
    chip: 'Coffee cutoff at noon',
    question: 'Does stopping coffee at noon improve my sleep quality?',
    testBehavior: 'No caffeine after 12:00 pm',
    usualBehavior: 'Drink coffee whenever I want',
    measureLabel: 'Sleep quality',
    scaleLowLabel: 'restless',
    scaleHighLabel: 'deep sleep',
  },
  {
    chip: 'Phone-free first hour',
    question: 'Does a phone-free first hour improve my focus?',
    testBehavior: 'No phone for the first hour after waking',
    usualBehavior: 'Check my phone in bed',
    measureLabel: 'Focus',
    scaleLowLabel: 'scattered',
    scaleHighLabel: 'locked in',
  },
  {
    chip: 'Walk after lunch',
    question: 'Does a 15-minute walk after lunch boost my afternoon energy?',
    testBehavior: 'Walk outside for 15 minutes right after lunch',
    usualBehavior: 'Go straight back to my desk',
    measureLabel: 'Afternoon energy',
    scaleLowLabel: 'sluggish',
    scaleHighLabel: 'alert',
  },
  {
    chip: '25-minute study blocks',
    question: 'Do 25-minute timed blocks help me finish more deep work?',
    testBehavior: 'Work in 25-minute timer blocks with 5-minute breaks',
    usualBehavior: 'Work without a timer',
    measureLabel: 'Deep work',
    scaleLowLabel: 'distracted',
    scaleHighLabel: 'in flow',
  },
  {
    chip: 'Screens off at 10 pm',
    question: 'Does turning screens off at 10 pm help me fall asleep faster?',
    testBehavior: 'Put phone and laptop away at 10:00 pm',
    usualBehavior: 'Use screens until bedtime',
    measureLabel: 'Ease of falling asleep',
    scaleLowLabel: 'tossing',
    scaleHighLabel: 'asleep fast',
  },
  {
    chip: 'Music while working',
    question: 'Does instrumental music improve my coding focus?',
    testBehavior: 'Listen to instrumental music while working',
    usualBehavior: 'Work in silence',
    measureLabel: 'Focus',
    scaleLowLabel: 'scattered',
    scaleHighLabel: 'locked in',
  },
  {
    chip: 'Cold water in the morning',
    question: 'Does a glass of cold water on waking lift my morning alertness?',
    testBehavior: 'Drink a full glass of cold water right after waking',
    usualBehavior: 'Start with coffee or nothing',
    measureLabel: 'Morning alertness',
    scaleLowLabel: 'groggy',
    scaleHighLabel: 'sharp',
  },
  {
    chip: 'Plan tomorrow tonight',
    question: 'Does writing tomorrow’s top 3 tasks at night lower my morning stress?',
    testBehavior: 'Write 3 priorities on paper before bed',
    usualBehavior: 'Figure out the day in the morning',
    measureLabel: 'Morning calm',
    scaleLowLabel: 'overwhelmed',
    scaleHighLabel: 'calm',
  },
  {
    chip: 'Stretch before bed',
    question: 'Does 5 minutes of stretching before bed reduce morning stiffness?',
    testBehavior: 'Stretch for 5 minutes before getting into bed',
    usualBehavior: 'Go straight to sleep',
    measureLabel: 'Morning comfort',
    scaleLowLabel: 'stiff',
    scaleHighLabel: 'loose',
  },
  {
    chip: 'Write your own',
    question: '',
    testBehavior: '',
    usualBehavior: '',
    measureLabel: 'Energy',
    scaleLowLabel: 'low',
    scaleHighLabel: 'high',
  },
];

/**
 * Creates a realistic 14-day demo experiment with 13 logged days (and 1 washout rest day)
 * whose computed numbers produce a "Probably helps" verdict (~0.6–0.7 diff, ~78-85% sure).
 */
export function createDemoExperiment(): Experiment {
  const seed = 424242;
  const schedule = generateSchedule(14, seed, true);
  // Deterministic realistic ratings for A (avg ~3.4) and B (avg ~4.1)
  const ratingsA = [3, 4, 3, 3, 4, 4];
  const ratingsB = [4, 4, 5, 4, 3, 5, 4];
  let iA = 0;
  let iB = 0;
  const logs: Experiment['logs'] = {};
  const notes: Record<number, string> = {
    2: 'Felt calmer making breakfast without scrolling.',
    6: 'Slept badly the night before.',
    11: 'Got two solid hours of deep work done before noon.',
  };

  for (const day of schedule) {
    if (day.assignment === 'W') continue;
    const rating =
      day.assignment === 'A'
        ? ratingsA[iA++ % ratingsA.length]
        : ratingsB[iB++ % ratingsB.length];
    logs[day.dayNumber] = {
      dayNumber: day.dayNumber,
      rating,
      note: notes[day.dayNumber],
      loggedAt: new Date(Date.now() - (14 - day.dayNumber) * 86400000).toISOString(),
    };
  }

  return {
    id: 'demo-phone-free',
    question: 'Does a phone-free first hour improve my focus?',
    testBehavior: 'No phone for the first hour after waking',
    usualBehavior: 'Check my phone in bed',
    measureLabel: 'Focus',
    scaleMin: 1,
    scaleMax: 5,
    scaleLowLabel: 'scattered',
    scaleHighLabel: 'locked in',
    durationDays: 14,
    washout: true,
    seed,
    schedule,
    logs,
    reflectionNote: 'Mornings felt calmer, but poor sleep days were noisy.',
    createdAt: new Date(Date.now() - 14 * 86400000).toISOString(),
    isDemo: true,
  };
}
