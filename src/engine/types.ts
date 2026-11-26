export type DayAssignment = 'A' | 'B' | 'W';

export interface ScheduleDay {
  dayNumber: number;
  assignment: DayAssignment;
}

export interface DayLog {
  dayNumber: number;
  rating: number;
  note?: string;
  loggedAt: string;
}

export interface Experiment {
  id: string;
  question: string;
  testBehavior: string;
  usualBehavior: string;
  measureLabel: string;
  scaleMin: number;
  scaleMax: number;
  scaleLowLabel: string;
  scaleHighLabel: string;
  durationDays: number;
  washout: boolean;
  seed: number;
  schedule: ScheduleDay[];
  logs: Record<number, DayLog>;
  reflectionNote?: string;
  createdAt: string;
  isDemo?: boolean;
}

export type VerdictLabel =
  | 'Too early'
  | 'Not sure yet'
  | 'Probably helps'
  | 'Probably hurts'
  | 'No clear effect';

export interface HistogramBin {
  start: number;
  end: number;
  center: number;
  count: number;
  heightPct: number;
  isHit: boolean;
}

export interface AnalysisResult {
  nA: number;
  nB: number;
  restOrMissed: number;
  totalDays: number;
  totalLogged: number;
  meanA: number | null;
  meanB: number | null;
  diff: number | null;
  pValue: number | null;
  ciLow: number | null;
  ciHigh: number | null;
  probPositive: number | null;
  probNegative: number | null;
  verdict: VerdictLabel;
  surePercent: number | null;
  sentence: string;
  whatWouldSettleIt: string;
  suggestedExtraDays: number;
  wideInterval: boolean;
  powerNote: string | null;
  histogram: HistogramBin[];
  shufflesCount: number;
  bootstrapCount: number;
}
