import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { Logo } from '../components/Logo';
import { analyzeExperiment } from '../engine/analysis';
import { useHunchStore } from '../store/useHunchStore';

export function ExperimentsPage() {
  const navigate = useNavigate();
  const { experiments, deleteExperiment, loadDemoExperiment } = useHunchStore();
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  const filtered = experiments.filter((e) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      e.question.toLowerCase().includes(q) ||
      e.testBehavior.toLowerCase().includes(q) ||
      e.measureLabel.toLowerCase().includes(q)
    );
  });
  const pendingDelete = experiments.find((e) => e.id === confirmId);

  return (
    <div style={{ minHeight: '100vh', background: 'var(--chalk)' }}>
      <header
        className="wrap"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
          paddingTop: 20,
          paddingBottom: 20,
          borderBottom: '2px solid var(--ink)',
        }}
      >
        <Logo />
        <div style={{ display: 'flex', gap: 12 }}>
          <Link to="/how-we-know" className="btn sm">
            How we know
          </Link>
          <Link to="/wizard" className="btn sm p">
            New experiment
          </Link>
        </div>
      </header>

      <main className="wrap" style={{ paddingTop: 48, paddingBottom: 80 }}>
        <Breadcrumbs current="My experiments" />
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 16,
            marginBottom: 28,
          }}
        >
          <h1 className="h" style={{ fontSize: 'clamp(34px,4vw,52px)' }}>
            Your experiments
          </h1>
          {experiments.length > 0 && (
            <div style={{ minWidth: 240, flex: '0 1 320px' }}>
              <label htmlFor="exp-search" className="sr-only">
                Search experiments
              </label>
              <input
                id="exp-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search experiments..."
                style={{
                  width: '100%',
                  font: '500 16px Instrument Sans, sans-serif',
                  padding: '10px 14px',
                  border: '2px solid var(--ink)',
                  borderRadius: 12,
                  background: 'var(--paper)',
                  color: 'var(--ink)',
                }}
              />
            </div>
          )}
        </div>

        {experiments.length === 0 ? (
          <div className="card">
            <h2 className="h" style={{ fontSize: 28, marginBottom: 10 }}>
              Nothing running yet
            </h2>
            <p style={{ margin: '0 0 22px', color: 'var(--stone)', maxWidth: 520 }}>
              Start your own 7, 14, or 21-day experiment, or load the 14-day
              demo experiment to explore a finished report.
            </p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <Link to="/wizard" className="btn p">
                Test a hunch
              </Link>
              <button
                type="button"
                className="btn"
                onClick={() => {
                  const id = loadDemoExperiment();
                  navigate(`/verdict/${id}`);
                }}
              >
                Load demo experiment
              </button>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            {filtered.map((exp) => {
              const analysis = analyzeExperiment(exp);
              return (
                <article
                  key={exp.id}
                  className="card"
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: 18,
                  }}
                >
                  <div style={{ flex: '1 1 340px', minWidth: 0 }}>
                    <p className="lab" style={{ margin: '0 0 6px', color: 'var(--stone)' }}>
                      {exp.isDemo ? 'Demo · ' : ''}
                      {analysis.totalLogged} / {analysis.totalDays} days ·{' '}
                      {analysis.verdict}
                      {analysis.surePercent !== null ? ` (${analysis.surePercent}% sure)` : ''}
                    </p>
                    <h2 className="h" style={{ fontSize: 26, marginBottom: 6 }}>
                      {exp.question}
                    </h2>
                    <p style={{ margin: 0, fontSize: 16, color: 'var(--stone)' }}>
                      Test: {exp.testBehavior} · Measure: {exp.measureLabel}
                    </p>
                  </div>

                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                    <Link to={`/checkin/${exp.id}`} className="btn sm">
                      Check in
                    </Link>
                    <Link to={`/verdict/${exp.id}`} className="btn sm p">
                      Verdict
                    </Link>
                    <button
                      type="button"
                      className="btn sm"
                      onClick={() => setConfirmId(exp.id)}
                    >
                      Delete
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {pendingDelete && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Confirm delete experiment"
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(14, 27, 26, 0.55)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 20,
              zIndex: 80,
            }}
          >
            <div className="card" style={{ maxWidth: 460, width: '100%', boxShadow: '8px 8px 0 var(--ink)' }}>
              <h2 className="h" style={{ fontSize: 26, marginBottom: 10 }}>
                Delete this experiment?
              </h2>
              <p style={{ margin: '0 0 20px', color: 'var(--stone)' }}>
                &ldquo;{pendingDelete.question}&rdquo; and all of its logged
                days will be permanently removed from this device.
              </p>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn sm"
                  onClick={() => setConfirmId(null)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn sm"
                  style={{ background: 'var(--cor)', color: 'var(--ink)' }}
                  onClick={() => {
                    deleteExperiment(pendingDelete.id);
                    setConfirmId(null);
                  }}
                >
                  Delete permanently
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
