import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Logo } from '../components/Logo';
import { analyzeExperiment } from '../engine/analysis';
import { buildSummaryText, exportToCSV, exportToJSON } from '../engine/export';
import { useHunchStore } from '../store/useHunchStore';
import './VerdictPage.css';

function downloadFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function VerdictPage() {
  const { id } = useParams<{ id: string }>();
  const {
    experiments,
    activeExperimentId,
    setActiveExperiment,
    extendExperiment,
    updateReflection,
  } = useHunchStore();

  const experiment =
    experiments.find((e) => e.id === id) ??
    experiments.find((e) => e.id === activeExperimentId) ??
    experiments[0];

  const [announcement, setAnnouncement] = useState('');
  const [reflection, setReflection] = useState(experiment?.reflectionNote ?? '');

  useEffect(() => {
    if (experiment && experiment.id !== activeExperimentId) {
      setActiveExperiment(experiment.id);
    }
    setReflection(experiment?.reflectionNote ?? '');
  }, [experiment, activeExperimentId, setActiveExperiment]);

  if (!experiment) {
    return (
      <div className="vrd-app">
        <header className="vrd-top">
          <Logo />
          <Link to="/wizard" className="btn p">
            Start an experiment
          </Link>
        </header>
        <div className="wrap" style={{ paddingTop: 48 }}>
          <div className="card">
            <h1 className="h" style={{ fontSize: 34, marginBottom: 12 }}>
              No experiment selected
            </h1>
            <p style={{ margin: '0 0 20px', color: 'var(--stone)' }}>
              Start a new experiment or open a demo result to see how Hunch
              analyzes your data.
            </p>
            <Link to="/wizard" className="btn p">
              Test a hunch
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const analysis = analyzeExperiment(experiment);

  const handleCopySummary = async () => {
    const text = buildSummaryText(experiment, analysis);
    try {
      await navigator.clipboard.writeText(text);
      setAnnouncement('Copied summary to clipboard.');
    } catch {
      setAnnouncement('Could not access clipboard; use Print or Export instead.');
    }
  };

  const handleExtend = () => {
    extendExperiment(experiment.id, 7);
    setAnnouncement('Extended experiment by 7 balanced random days.');
  };

  // Compute SVG coordinates for the plausible range plot
  const renderEffectSvg = () => {
    if (analysis.diff === null || analysis.ciLow === null || analysis.ciHigh === null) {
      return null;
    }
    const minVal = Math.min(analysis.ciLow, -0.5, analysis.diff - 0.5);
    const maxVal = Math.max(analysis.ciHigh, 0.5, analysis.diff + 0.5);
    const span = Math.max(0.5, maxVal - minVal);
    const toX = (v: number) => 28 + ((v - minVal) / span) * 304;

    const zeroX = toX(0);
    const lowX = toX(analysis.ciLow);
    const highX = toX(analysis.ciHigh);
    const diffX = toX(analysis.diff);

    return (
      <svg
        viewBox="0 0 360 120"
        style={{ width: '100%', height: 120 }}
        role="img"
        aria-label={`Effect range from ${analysis.ciLow.toFixed(1)} to ${analysis.ciHigh.toFixed(1)}, best guess ${analysis.diff >= 0 ? '+' : ''}${analysis.diff.toFixed(1)}`}
      >
        <path d="M20 70H340" stroke="#CBD0C4" strokeWidth="3" />
        <rect
          x={Math.min(lowX, highX)}
          y={56}
          width={Math.max(12, Math.abs(highX - lowX))}
          height={28}
          rx={14}
          fill="#BDE8D0"
          stroke="#0E1B1A"
          strokeWidth="2"
        />
        <path
          d={`M${zeroX} 20V110`}
          stroke="#0E1B1A"
          strokeWidth="2"
          strokeDasharray="5 5"
        />
        <text
          x={zeroX}
          y="14"
          textAnchor="middle"
          fontFamily="DM Mono"
          fontSize="12"
          fill="#0E1B1A"
        >
          no effect
        </text>
        <circle
          cx={diffX}
          cy={70}
          r={11}
          fill="#2A44F0"
          stroke="#0E1B1A"
          strokeWidth="2"
        />
      </svg>
    );
  };

  const activeTotal = experiment.schedule.filter((d) => d.assignment !== 'W').length;
  const statusLabel =
    analysis.totalLogged >= activeTotal
      ? 'Experiment complete'
      : 'Experiment in progress';

  return (
    <div className="vrd-app">
      <header className="vrd-top no-print">
        <Logo />
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <Link to={`/checkin/${experiment.id}`} className="btn sm">
            Check in
          </Link>
          <Link to="/experiments" className="btn sm">
            All experiments
          </Link>
          <Link to="/wizard" className="btn sm">
            Run another
          </Link>
          <button type="button" className="btn sm p" onClick={() => window.print()}>
            Print report
          </button>
        </div>
      </header>

      <main className="vrd-main">
        <section>
          <p className="lab rise" style={{ margin: '0 0 12px', color: 'var(--stone)' }}>
            {statusLabel} · {analysis.totalDays} days · {analysis.totalLogged} check-ins
          </p>
          <h1 className="h rise d1 vrd-h1">{experiment.question}</h1>

          <div className="card rise d2" style={{ marginTop: 26 }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 14,
                flexWrap: 'wrap',
              }}
            >
              <span className="h" style={{ fontSize: 'clamp(30px, 3.4vw, 44px)' }}>
                {analysis.verdict}
              </span>
              {analysis.surePercent !== null ? (
                <span className="stamp lab">{analysis.surePercent}% sure</span>
              ) : (
                <span className="stamp lab">Need 4+ each</span>
              )}
            </div>

            <p style={{ margin: '12px 0 20px', fontSize: 20, maxWidth: 720 }}>
              {analysis.sentence}
            </p>

            {analysis.surePercent !== null && (
              <>
                <div
                  className="bar"
                  role="img"
                  aria-label={`${analysis.surePercent} percent probability from bootstrap resampling`}
                >
                  <div
                    className="fill"
                    style={{ width: `${analysis.surePercent}%` }}
                  />
                </div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginTop: 6,
                  }}
                >
                  <span className="lab" style={{ color: 'var(--stone)' }}>
                    Not sure
                  </span>
                  <span className="lab" style={{ color: 'var(--stone)' }}>
                    Very likely real
                  </span>
                </div>
                <p style={{ margin: '10px 0 0', fontSize: 14, color: 'var(--stone)' }}>
                  How &ldquo;% sure&rdquo; is computed: the share of{' '}
                  {analysis.bootstrapCount.toLocaleString()} bootstrap resamples
                  where {analysis.diff !== null && analysis.diff < 0 ? 'usual' : 'test'}{' '}
                  days scored higher.
                </p>
              </>
            )}

            {analysis.powerNote && (
              <p
                style={{
                  margin: '14px 0 0',
                  padding: '12px 14px',
                  borderRadius: 12,
                  border: '2px solid var(--ink)',
                  background: 'var(--chalk)',
                  fontSize: 15,
                }}
              >
                <b>Power note:</b> {analysis.powerNote}
              </p>
            )}
          </div>

          {analysis.verdict !== 'Too early' && (
            <div className="vrd-charts">
              <div className="card">
                <p className="lab" style={{ margin: '0 0 10px', color: 'var(--stone)' }}>
                  If chance alone · {analysis.shufflesCount.toLocaleString()} shuffles
                </p>
                <div
                  className="hist"
                  role="img"
                  aria-label={`Histogram of ${analysis.shufflesCount} shuffled differences; two-sided p-value is ${analysis.pValue?.toFixed(3)}`}
                >
                  {analysis.histogram.map((bin, idx) => (
                    <i
                      key={idx}
                      className={bin.isHit ? 'hit' : ''}
                      style={{
                        height: `${bin.heightPct}%`,
                        animationDelay: `${0.2 + idx * 0.04}s`,
                      }}
                    />
                  ))}
                </div>
                <p style={{ margin: '10px 0 0', fontSize: 15, color: 'var(--stone)' }}>
                  Orange: shuffles at least as extreme as your result (p ={' '}
                  <span className="mono">{analysis.pValue?.toFixed(3)}</span>).
                </p>
              </div>

              <div className="card">
                <p className="lab" style={{ margin: '0 0 6px', color: 'var(--stone)' }}>
                  Plausible size of the effect
                </p>
                {renderEffectSvg()}
                <p style={{ margin: 0, fontSize: 15, color: 'var(--stone)' }}>
                  Best guess{' '}
                  <span className="mono">
                    {analysis.diff !== null && analysis.diff >= 0 ? '+' : ''}
                    {analysis.diff?.toFixed(2)}
                  </span>
                  . 95% range{' '}
                  <span className="mono">
                    {analysis.ciLow?.toFixed(2)} to {analysis.ciHigh?.toFixed(2)}
                  </span>
                  .
                </p>
              </div>
            </div>
          )}
        </section>

        <aside style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          <div className="card rise d1">
            <h2 className="h" style={{ fontSize: 26, marginBottom: 10 }}>
              The numbers
            </h2>
            <div className="vrd-row">
              <span>Test days</span>
              <span className="mono">
                {analysis.nB} days
                {analysis.meanB !== null ? ` · avg ${analysis.meanB.toFixed(1)}` : ''}
              </span>
            </div>
            <div className="vrd-row">
              <span>Usual days</span>
              <span className="mono">
                {analysis.nA} days
                {analysis.meanA !== null ? ` · avg ${analysis.meanA.toFixed(1)}` : ''}
              </span>
            </div>
            <div className="vrd-row">
              <span>Difference</span>
              <span className="mono">
                {analysis.diff !== null
                  ? `${analysis.diff >= 0 ? '+' : ''}${analysis.diff.toFixed(2)}`
                  : '—'}
              </span>
            </div>
            <div className="vrd-row">
              <span>Rest or missed</span>
              <span className="mono">
                {analysis.restOrMissed}{' '}
                {analysis.restOrMissed === 1 ? 'day' : 'days'}
              </span>
            </div>
          </div>

          <div className="card rise d2" style={{ background: 'var(--mint)' }}>
            <h2 className="h" style={{ fontSize: 26, marginBottom: 10 }}>
              What would settle it
            </h2>
            <p style={{ margin: 0 }}>{analysis.whatWouldSettleIt}</p>
            <div style={{ marginTop: 16 }} className="no-print">
              <button type="button" className="btn p" onClick={handleExtend}>
                Extend by 7 days
              </button>
            </div>
          </div>

          <div className="card rise d2">
            <label
              htmlFor="vrd-refl"
              className="h"
              style={{ fontSize: 24, display: 'block', marginBottom: 10 }}
            >
              What I learned
            </label>
            <textarea
              id="vrd-refl"
              rows={3}
              value={reflection}
              placeholder="Write a quick note about what you noticed..."
              onChange={(e) => {
                setReflection(e.target.value);
                updateReflection(experiment.id, e.target.value);
              }}
              style={{
                width: '100%',
                font: '400 16px Instrument Sans, sans-serif',
                padding: '10px 12px',
                border: '2px solid var(--ink)',
                borderRadius: 12,
                background: 'var(--chalk)',
                color: 'var(--ink)',
                resize: 'vertical',
              }}
            />
          </div>

          <div className="card no-print" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <p className="lab" style={{ margin: 0, color: 'var(--stone)' }}>
              Share &amp; export
            </p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button type="button" className="btn sm" onClick={handleCopySummary}>
                Copy summary
              </button>
              <button
                type="button"
                className="btn sm"
                onClick={() =>
                  downloadFile(
                    `${experiment.id}.csv`,
                    exportToCSV(experiment),
                    'text/csv;charset=utf-8',
                  )
                }
              >
                Export CSV
              </button>
              <button
                type="button"
                className="btn sm"
                onClick={() =>
                  downloadFile(
                    `${experiment.id}.json`,
                    exportToJSON(experiment),
                    'application/json',
                  )
                }
              >
                Export JSON
              </button>
            </div>
            <Link
              to="/how-we-know"
              style={{ fontSize: 15, fontWeight: 600, color: 'var(--cob)', marginTop: 4 }}
            >
              How we know: method &amp; limits →
            </Link>
          </div>

          <p style={{ margin: 0, fontSize: 14, color: 'var(--stone)' }}>
            Results describe your own data only. Not medical advice.
          </p>
          <div aria-live="polite" className="sr-only">
            {announcement || `Verdict: ${analysis.verdict}`}
          </div>
        </aside>
      </main>
    </div>
  );
}
