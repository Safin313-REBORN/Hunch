import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { createDemoExperiment, type HunchTemplate } from '../engine/demoData';
import { extendSchedule, generateSchedule } from '../engine/schedule';
import type { Experiment } from '../engine/types';

export interface WizardDraft {
  step: 1 | 2 | 3 | 4;
  question: string;
  testBehavior: string;
  usualBehavior: string;
  measureLabel: string;
  scaleMin: number;
  scaleMax: number;
  scaleLowLabel: string;
  scaleHighLabel: string;
  durationDays: 7 | 14 | 21;
  washout: boolean;
  seed: number;
}

const DEFAULT_DRAFT: WizardDraft = {
  step: 1,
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
  seed: 104729,
};

interface HunchState {
  experiments: Experiment[];
  activeExperimentId: string | null;
  wizardDraft: WizardDraft;
  reminderEnabled: boolean;
  reminderTime: string;

  updateDraft: (partial: Partial<WizardDraft>) => void;
  prefillDraftFromTemplate: (tpl: HunchTemplate) => void;
  rerollDraftSeed: () => void;
  resetDraft: () => void;
  createExperimentFromDraft: () => string;
  loadDemoExperiment: () => string;
  setActiveExperiment: (id: string | null) => void;
  logDay: (experimentId: string, dayNumber: number, rating: number, note?: string) => void;
  updateReflection: (experimentId: string, note: string) => void;
  extendExperiment: (experimentId: string, extraDays?: number) => void;
  deleteExperiment: (experimentId: string) => void;
  setReminder: (enabled: boolean, time?: string) => void;
}

function makeId(): string {
  return `exp-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e4).toString(36)}`;
}

export const useHunchStore = create<HunchState>()(
  persist(
    (set, get) => ({
      experiments: [],
      activeExperimentId: null,
      wizardDraft: DEFAULT_DRAFT,
      reminderEnabled: false,
      reminderTime: '20:00',

      updateDraft: (partial) =>
        set((state) => ({
          wizardDraft: { ...state.wizardDraft, ...partial },
        })),

      prefillDraftFromTemplate: (tpl) =>
        set((state) => ({
          wizardDraft: {
            ...state.wizardDraft,
            step: 1,
            question: tpl.question,
            testBehavior: tpl.testBehavior,
            usualBehavior: tpl.usualBehavior,
            measureLabel: tpl.measureLabel,
            scaleMin: 1,
            scaleMax: 5,
            scaleLowLabel: tpl.scaleLowLabel,
            scaleHighLabel: tpl.scaleHighLabel,
            seed: Math.floor(Math.random() * 1e6) + 1,
          },
        })),

      rerollDraftSeed: () =>
        set((state) => ({
          wizardDraft: {
            ...state.wizardDraft,
            seed: ((state.wizardDraft.seed * 1664525 + 1013904223) >>> 0) % 999983 + 1,
          },
        })),

      resetDraft: () =>
        set({
          wizardDraft: {
            ...DEFAULT_DRAFT,
            seed: Math.floor(Math.random() * 1e6) + 1,
          },
        }),

      createExperimentFromDraft: () => {
        const draft = get().wizardDraft;
        const id = makeId();
        const schedule = generateSchedule(
          draft.durationDays,
          draft.seed,
          draft.washout,
        );
        const newExp: Experiment = {
          id,
          question: draft.question.trim() || 'My personal experiment',
          testBehavior: draft.testBehavior.trim() || 'Test behavior',
          usualBehavior: draft.usualBehavior.trim() || 'Usual behavior',
          measureLabel: draft.measureLabel.trim() || 'Rating',
          scaleMin: Number.isFinite(draft.scaleMin) ? draft.scaleMin : 1,
          scaleMax:
            Number.isFinite(draft.scaleMax) && draft.scaleMax > draft.scaleMin
              ? draft.scaleMax
              : draft.scaleMin + 4,
          scaleLowLabel: draft.scaleLowLabel.trim() || 'low',
          scaleHighLabel: draft.scaleHighLabel.trim() || 'high',
          durationDays: draft.durationDays,
          washout: draft.washout,
          seed: draft.seed,
          schedule,
          logs: {},
          createdAt: new Date().toISOString(),
        };

        set((state) => ({
          experiments: [newExp, ...state.experiments],
          activeExperimentId: id,
          wizardDraft: {
            ...DEFAULT_DRAFT,
            seed: Math.floor(Math.random() * 1e6) + 1,
          },
        }));
        return id;
      },

      loadDemoExperiment: () => {
        const existing = get().experiments.find((e) => e.id === 'demo-phone-free');
        if (existing) {
          set({ activeExperimentId: existing.id });
          return existing.id;
        }
        const demo = createDemoExperiment();
        set((state) => ({
          experiments: [demo, ...state.experiments],
          activeExperimentId: demo.id,
        }));
        return demo.id;
      },

      setActiveExperiment: (id) => set({ activeExperimentId: id }),

      logDay: (experimentId, dayNumber, rating, note) =>
        set((state) => ({
          experiments: state.experiments.map((exp) => {
            if (exp.id !== experimentId) return exp;
            return {
              ...exp,
              logs: {
                ...exp.logs,
                [dayNumber]: {
                  dayNumber,
                  rating,
                  note: note?.trim() ? note.trim() : undefined,
                  loggedAt: new Date().toISOString(),
                },
              },
            };
          }),
        })),

      updateReflection: (experimentId, note) =>
        set((state) => ({
          experiments: state.experiments.map((exp) =>
            exp.id === experimentId ? { ...exp, reflectionNote: note } : exp,
          ),
        })),

      extendExperiment: (experimentId, extraDays = 7) =>
        set((state) => ({
          experiments: state.experiments.map((exp) => {
            if (exp.id !== experimentId) return exp;
            const nextSeed = ((exp.seed * 48271) % 2147483647) || 777;
            const nextSchedule = extendSchedule(
              exp.schedule,
              extraDays,
              nextSeed,
              exp.washout,
            );
            return {
              ...exp,
              seed: nextSeed,
              durationDays: nextSchedule.length,
              schedule: nextSchedule,
            };
          }),
        })),

      deleteExperiment: (experimentId) =>
        set((state) => {
          const remaining = state.experiments.filter((e) => e.id !== experimentId);
          return {
            experiments: remaining,
            activeExperimentId:
              state.activeExperimentId === experimentId
                ? remaining[0]?.id ?? null
                : state.activeExperimentId,
          };
        }),

      setReminder: (enabled, time) =>
        set((state) => ({
          reminderEnabled: enabled,
          reminderTime: time ?? state.reminderTime,
        })),
    }),
    {
      name: 'hunch_state_v1',
    },
  ),
);
