import { describe, expect, it } from 'vitest';
import { answerHunchQuestion } from './assistant';
import { createDemoExperiment } from './demoData';

describe('Hunch Helper (rule-based assistant)', () => {
  it('explains the active experiment verdict with real numbers', () => {
    const demo = createDemoExperiment();
    const reply = answerHunchQuestion('Explain my verdict', { experiment: demo });
    expect(reply.intentId).toBe('current_verdict');
    expect(reply.text).toContain('Probably helps');
    expect(reply.text).toContain(demo.question);
  });

  it('quotes the active p-value when asked about permutation tests', () => {
    const demo = createDemoExperiment();
    const reply = answerHunchQuestion('What is a p-value?', { experiment: demo });
    expect(reply.intentId).toBe('p_value');
    expect(reply.text).toContain('10,000-shuffle');
    expect(reply.text).toMatch(/p = 0\.\d{3}/);
  });

  it('answers missed-day and washout questions clearly', () => {
    const missed = answerHunchQuestion('What if I miss a day?');
    expect(missed.intentId).toBe('missed_day');
    expect(missed.text).toContain('excluded');

    const washout = answerHunchQuestion('Why are there rest days?');
    expect(washout.intentId).toBe('washout');
    expect(washout.text).toContain('Rest days');
  });

  it('honestly falls back for unknown topics without claiming AI', () => {
    const reply = answerHunchQuestion('Write me a poem about quantum physics');
    expect(reply.intentId).toBe('fallback');
    expect(reply.text).toContain('rule-based guide (not AI)');
  });
});
