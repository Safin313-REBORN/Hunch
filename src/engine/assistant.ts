import { analyzeExperiment } from './analysis';
import { TEN_HUNCHES } from './demoData';
import type { AnalysisResult, Experiment } from './types';

export interface AssistantContext {
  experiment?: Experiment;
  analysis?: AnalysisResult;
}

export interface AssistantReply {
  intentId: string;
  text: string;
  suggestions: string[];
}

interface IntentRule {
  id: string;
  keywords: string[];
  phrases: string[];
  respond: (ctx: AssistantContext) => string;
}

const DEFAULT_SUGGESTIONS = [
  'Explain my verdict',
  'How is % sure computed?',
  'What is a p-value?',
  'What if I miss a day?',
];

function normalize(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9%\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const INTENT_RULES: IntentRule[] = [
  {
    id: 'greeting',
    keywords: ['hi', 'hello', 'hey', 'help', 'start'],
    phrases: ['what can you do', 'how do you work'],
    respond: ({ experiment }) =>
      experiment
        ? `Hi! I'm Hunch Helper — a local, rule-based guide (no AI, nothing leaves your browser). Right now I'm looking at "${experiment.question}". Ask me about your verdict, p-value, schedule, or what to do next.`
        : `Hi! I'm Hunch Helper — a local, rule-based guide (no AI, nothing leaves your browser). Ask me how n-of-1 experiments work, how Hunch computes verdicts, or for habit ideas to test.`,
  },
  {
    id: 'current_verdict',
    keywords: ['verdict', 'result', 'results', 'answer', 'conclusion', 'mean', 'average'],
    phrases: ['explain my verdict', 'what did it find', 'how is it going', 'my numbers'],
    respond: ({ experiment, analysis }) => {
      if (!experiment || !analysis) {
        return 'No experiment is selected yet. Start one in the Wizard or click "See a finished result" on the home page to load the 14-day demo.';
      }
      if (analysis.verdict === 'Too early') {
        return `Your experiment "${experiment.question}" is currently "Too early" (${analysis.nB} test days and ${analysis.nA} usual days logged). ${analysis.whatWouldSettleIt}`;
      }
      return `For "${experiment.question}", the verdict is "${analysis.verdict}"${
        analysis.surePercent !== null ? ` (${analysis.surePercent}% sure)` : ''
      }. ${analysis.sentence}`;
    },
  },
  {
    id: 'p_value',
    keywords: ['p-value', 'pvalue', 'shuffle', 'shuffles', 'permutation', 'chance'],
    phrases: ['what is a p-value', 'ten thousand', '10,000'],
    respond: ({ analysis }) => {
      const base =
        'Hunch runs a 10,000-shuffle permutation test: it randomly reassigns your Usual/Test labels 10,000 times and counts how often chance alone produces a gap at least as big as yours. That fraction is the two-sided p-value.';
      if (analysis && analysis.pValue !== null) {
        return `${base} In your current experiment, p = ${analysis.pValue.toFixed(3)}.`;
      }
      return base;
    },
  },
  {
    id: 'sure_percent',
    keywords: ['sure', 'bootstrap', 'interval', 'range', 'confidence', 'plausible'],
    phrases: ['how is % sure computed', 'percent sure', 'plausible range'],
    respond: ({ analysis }) => {
      const base =
        'Hunch resamples your Usual days and Test days with replacement 5,000 times. "% sure" is the share of resamples where one group beat the other, and the 2.5th–97.5th percentiles give your 95% plausible range.';
      if (analysis && analysis.surePercent !== null && analysis.ciLow !== null && analysis.ciHigh !== null) {
        return `${base} Currently: ${analysis.surePercent}% sure, with a 95% range of ${analysis.ciLow.toFixed(2)} to ${analysis.ciHigh.toFixed(2)}.`;
      }
      return base;
    },
  },
  {
    id: 'schedule',
    keywords: ['schedule', 'random', 'shuffle', 'balanced', 'streak', 'seed'],
    phrases: ['why random', 'how is the schedule'],
    respond: ({ experiment }) => {
      const base =
        'Hunch splits your days evenly between Usual (A) and Test (B) within ±1 day using a seeded PRNG (mulberry32), and never puts more than 3 identical days in a row so weekday mood swings cannot bias the result.';
      if (experiment) {
        const a = experiment.schedule.filter((d) => d.assignment === 'A').length;
        const b = experiment.schedule.filter((d) => d.assignment === 'B').length;
        const w = experiment.schedule.filter((d) => d.assignment === 'W').length;
        return `${base} Your current schedule (seed #${experiment.seed}) has ${b} test, ${a} usual, and ${w} rest days.`;
      }
      return base;
    },
  },
  {
    id: 'washout',
    keywords: ['washout', 'rest', 'dashed'],
    phrases: ['rest day', 'rest days'],
    respond: () =>
      'Rest days (shown with a dashed border) sit between switches from Usual to Test or back. They let yesterday’s habit wear off and are excluded from the statistical analysis.',
  },
  {
    id: 'too_early',
    keywords: ['early', 'minimum', 'enough', 'four'],
    phrases: ['too early', 'how many days'],
    respond: ({ analysis }) => {
      const base =
        'Hunch requires at least 4 logged days in the Usual group and 4 in the Test group before showing a verdict. Fewer than that is always labeled "Too early".';
      if (analysis && analysis.verdict === 'Too early') {
        return `${base} ${analysis.whatWouldSettleIt}`;
      }
      return base;
    },
  },
  {
    id: 'extend',
    keywords: ['extend', 'settle', 'power', 'longer', 'more'],
    phrases: ['what would settle it', 'extend by 7'],
    respond: ({ analysis }) => {
      const base =
        'When results are noisy or the plausible range crosses zero widely, Hunch uses your current variance to estimate how many extra days (7, 14, or 21) would give ~80% power. You can click "Extend by 7 days" on the Verdict page.';
      if (analysis) {
        return `${base} Current recommendation: ${analysis.whatWouldSettleIt}`;
      }
      return base;
    },
  },
  {
    id: 'missed_day',
    keywords: ['miss', 'missed', 'skip', 'skipped', 'forgot'],
    phrases: ['miss a day', 'missed a day'],
    respond: () =>
      'Missing a day is totally fine. Unlogged days are simply excluded from the averages and permutation test — Hunch never penalizes you or guesses missing numbers. You can also tap any progress dot on Check-in to log or edit a past day.',
  },
  {
    id: 'privacy_export',
    keywords: ['privacy', 'private', 'server', 'account', 'export', 'csv', 'json', 'save', 'localstorage'],
    phrases: ['where is my data', 'my data'],
    respond: () =>
      'Everything stays in your browser’s localStorage — no accounts, no server, and nothing is uploaded. From any Verdict page you can copy a plain-text summary, print a report, or download CSV and JSON.',
  },
  {
    id: 'medical_limits',
    keywords: ['medical', 'doctor', 'health', 'blind', 'placebo', 'accurate', 'limit', 'limits'],
    phrases: ['medical advice', 'is this accurate'],
    respond: () =>
      'Not medical advice. Results describe your own logged data only. Because you know which day is which, expectation can nudge ratings, and carryover from sleep or stress adds noise — which is why Hunch highlights uncertainty honestly.',
  },
  {
    id: 'suggest_hunch',
    keywords: ['idea', 'ideas', 'suggest', 'template', 'templates', 'hunch'],
    phrases: ['what should i test', 'give me an idea'],
    respond: () => {
      const picks = TEN_HUNCHES.slice(0, 3)
        .map((t) => `"${t.chip}"`)
        .join(', ');
      return `Three quick ideas to test: ${picks}. You can click any of the Ten Hunches chips on the home page to prefill the Wizard.`;
    },
  },
];

/**
 * Matches a user message against Hunch's rule-based knowledge base
 * and enriches the response with live experiment and analysis context.
 */
export function answerHunchQuestion(
  rawQuery: string,
  ctx: AssistantContext = {},
): AssistantReply {
  const query = normalize(rawQuery);
  if (!query) {
    return {
      intentId: 'empty',
      text: 'Type a question about your experiment, p-values, "% sure", or schedule.',
      suggestions: DEFAULT_SUGGESTIONS,
    };
  }

  const enriched: AssistantContext =
    ctx.experiment && !ctx.analysis
      ? { experiment: ctx.experiment, analysis: analyzeExperiment(ctx.experiment) }
      : ctx;

  const words = new Set(query.split(' '));
  let bestRule: IntentRule | null = null;
  let bestScore = 0;

  for (const rule of INTENT_RULES) {
    let score = 0;
    for (const phrase of rule.phrases) {
      if (query.includes(phrase)) score += 3;
    }
    for (const kw of rule.keywords) {
      if (words.has(kw) || (kw.length > 4 && query.includes(kw))) {
        score += 1;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestRule = rule;
    }
  }

  if (bestRule && bestScore > 0) {
    const nextSuggestions = DEFAULT_SUGGESTIONS.filter(
      (s) => !query.includes(normalize(s)),
    ).slice(0, 3);
    return {
      intentId: bestRule.id,
      text: bestRule.respond(enriched),
      suggestions:
        nextSuggestions.length > 0 ? nextSuggestions : DEFAULT_SUGGESTIONS.slice(0, 3),
    };
  }

  return {
    intentId: 'fallback',
    text: 'I’m a simple rule-based guide (not AI), so I only know about Hunch’s n-of-1 experiments, schedules, permutation tests, and your logged results. Try one of the questions below!',
    suggestions: DEFAULT_SUGGESTIONS,
  };
}
