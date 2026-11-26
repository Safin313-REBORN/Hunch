import type { AnalysisResult, Experiment } from './types';

function escapeCSV(value: string | number | undefined): string {
  if (value === undefined || value === null) return '';
  let str = String(value);
  // Neutralize CSV formula injection in spreadsheet apps
  if (typeof value === 'string' && /^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportToCSV(experiment: Experiment): string {
  const header = ['day', 'assignment', 'behavior', 'rating', 'note', 'logged_at'].join(',');
  const rows = experiment.schedule.map((d) => {
    const log = experiment.logs[d.dayNumber];
    const behavior =
      d.assignment === 'B'
        ? experiment.testBehavior
        : d.assignment === 'A'
          ? experiment.usualBehavior
          : 'Rest / washout day';
    return [
      d.dayNumber,
      d.assignment,
      escapeCSV(behavior),
      log ? log.rating : '',
      escapeCSV(log?.note),
      escapeCSV(log?.loggedAt),
    ].join(',');
  });
  return [header, ...rows].join('\n');
}

export function exportToJSON(experiment: Experiment): string {
  return JSON.stringify(experiment, null, 2);
}

export function buildSummaryText(
  experiment: Experiment,
  analysis: AnalysisResult,
): string {
  const lines = [
    `Hunch Experiment Report`,
    `Question: ${experiment.question}`,
    `Test (B): ${experiment.testBehavior}`,
    `Usual (A): ${experiment.usualBehavior}`,
    `Measure: ${experiment.measureLabel} (${experiment.scaleMin}–${experiment.scaleMax})`,
    `Progress: ${analysis.totalLogged} logged days of ${analysis.totalDays} (${analysis.nB} test, ${analysis.nA} usual, ${analysis.restOrMissed} rest/missed)`,
    ``,
    `Verdict: ${analysis.verdict}${analysis.surePercent !== null ? ` (${analysis.surePercent}% sure)` : ''}`,
    analysis.sentence,
  ];

  if (analysis.diff !== null && analysis.ciLow !== null && analysis.ciHigh !== null && analysis.pValue !== null) {
    lines.push(
      `Difference (B − A): ${analysis.diff >= 0 ? '+' : ''}${analysis.diff.toFixed(2)} (95% bootstrap interval: ${analysis.ciLow.toFixed(2)} to ${analysis.ciHigh.toFixed(2)}, two-sided permutation p = ${analysis.pValue.toFixed(3)})`,
    );
  }

  lines.push('', 'Not medical advice. Results describe your own data only.');
  return lines.join('\n');
}
