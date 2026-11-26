import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Logo } from '../components/Logo';
import { ScheduleGrid } from '../components/ScheduleGrid';
import { generateSchedule } from '../engine/schedule';
import { useHunchStore } from '../store/useHunchStore';
import './WizardPage.css';

const STEPS = [
  { num: 1 as const, label: 'Question' },
  { num: 2 as const, label: "What you'll change" },
  { num: 3 as const, label: "How you'll measure" },
  { num: 4 as const, label: 'Your schedule' },
];

export function WizardPage() {
  const navigate = useNavigate();
  const {
    wizardDraft,
    updateDraft,
    rerollDraftSeed,
    createExperimentFromDraft,
  } = useHunchStore();

  const schedule = useMemo(
    () =>
      generateSchedule(
        wizardDraft.durationDays,
        wizardDraft.seed,
        wizardDraft.washout,
      ),
    [wizardDraft.durationDays, wizardDraft.seed, wizardDraft.washout],
  );

  const counts = useMemo(() => {
    const test = schedule.filter((d) => d.assignment === 'B').length;
    const usual = schedule.filter((d) => d.assignment === 'A').length;
    const rest = schedule.filter((d) => d.assignment === 'W').length;
    return { test, usual, rest };
  }, [schedule]);

  const step = wizardDraft.step;

  const canAdvance =
    step === 1
      ? wizardDraft.question.trim().length > 0
      : step === 2
        ? wizardDraft.testBehavior.trim().length > 0 &&
          wizardDraft.usualBehavior.trim().length > 0
        : step === 3
          ? wizardDraft.measureLabel.trim().length > 0 &&
            wizardDraft.scaleMax > wizardDraft.scaleMin
          : true;

  const handleStart = () => {
    const id = createExperimentFromDraft();
    navigate(`/checkin/${id}`);
  };

  return (
    <div className="wiz-app">
      <header className="wiz-top">
        <Logo />
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <Link to="/experiments" className="btn sm">
            My experiments
          </Link>
          <span className="lab" style={{ color: 'var(--stone)' }}>
            New experiment · step {step} of 4
          </span>
        </div>
      </header>

      <div className="wiz-body">
        <nav className="wiz-steps" aria-label="Wizard steps">
          {STEPS.map((s) => {
            const stateClass =
              s.num === step ? 'on' : s.num < step ? 'done' : '';
            return (
              <button
                key={s.num}
                type="button"
                className={`wiz-step ${stateClass}`}
                aria-current={s.num === step ? 'step' : undefined}
                onClick={() => updateDraft({ step: s.num })}
              >
                <span className="wiz-dot">{s.num}</span>
                <b>{s.label}</b>
              </button>
            );
          })}
          <div style={{ flex: 1 }} />
          <p className="wiz-draft-note">
            Your draft saves on this device as you go.
          </p>
        </nav>

        <main className="wiz-center">
          {step === 1 && (
            <div className="rise">
              <p className="lab" style={{ margin: '0 0 12px', color: 'var(--cob)' }}>
                Step 1
              </p>
              <h1 className="h wiz-h1">What hunch do you want to test?</h1>
              <p className="wiz-sub">
                Frame it as a question you can answer in a couple of weeks. You
                can always refine the wording.
              </p>
              <div className="card wiz-card">
                <div>
                  <label htmlFor="wiz-q">Your question</label>
                  <input
                    id="wiz-q"
                    className="wiz-input"
                    value={wizardDraft.question}
                    placeholder="e.g. Does a walk after lunch boost my afternoon energy?"
                    onChange={(e) => updateDraft({ question: e.target.value })}
                  />
                </div>
                <div className="wiz-actions">
                  <Link to="/" className="btn">
                    Back to home
                  </Link>
                  <button
                    type="button"
                    className="btn p"
                    disabled={!canAdvance}
                    onClick={() => updateDraft({ step: 2 })}
                  >
                    Next: what you&apos;ll change
                  </button>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="rise">
              <p className="lab" style={{ margin: '0 0 12px', color: 'var(--cob)' }}>
                Step 2
              </p>
              <h1 className="h wiz-h1">What exactly will you do differently?</h1>
              <p className="wiz-sub">
                Be specific enough that tomorrow you&apos;ll know whether you
                did it. Hunch will assign it to some days and not others.
              </p>
              <div className="card wiz-card">
                <div>
                  <label htmlFor="chg">The change (test days)</label>
                  <input
                    id="chg"
                    className="wiz-input"
                    value={wizardDraft.testBehavior}
                    placeholder="e.g. No phone for the first hour after waking"
                    onChange={(e) =>
                      updateDraft({ testBehavior: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label htmlFor="usual">What you do normally (usual days)</label>
                  <input
                    id="usual"
                    className="wiz-input"
                    value={wizardDraft.usualBehavior}
                    placeholder="e.g. Check my phone in bed"
                    onChange={(e) =>
                      updateDraft({ usualBehavior: e.target.value })
                    }
                  />
                </div>
                <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
                  <legend style={{ fontWeight: 600, marginBottom: 10 }}>
                    How long should it run?
                  </legend>
                  <div className="wiz-dur-grid">
                    {(
                      [
                        {
                          days: 7 as const,
                          title: '7 days',
                          desc: 'Quick look, often inconclusive',
                        },
                        {
                          days: 14 as const,
                          title: '14 days',
                          desc: 'Recommended for most hunches',
                        },
                        {
                          days: 21 as const,
                          title: '21 days',
                          desc: 'For small or noisy effects',
                        },
                      ] as const
                    ).map((opt) => {
                      const active = wizardDraft.durationDays === opt.days;
                      return (
                        <button
                          key={opt.days}
                          type="button"
                          className={`wiz-opt ${active ? 'on' : ''}`}
                          aria-pressed={active}
                          onClick={() => updateDraft({ durationDays: opt.days })}
                        >
                          <span className="wiz-radio" aria-hidden="true" />
                          <span>
                            <b>{opt.title}</b>
                            <br />
                            <span style={{ fontSize: 15, color: 'var(--stone)' }}>
                              {opt.desc}
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
                <div className="wiz-actions">
                  <button
                    type="button"
                    className="btn"
                    onClick={() => updateDraft({ step: 1 })}
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    className="btn p"
                    disabled={!canAdvance}
                    onClick={() => updateDraft({ step: 3 })}
                  >
                    Next: how you&apos;ll measure
                  </button>
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="rise">
              <p className="lab" style={{ margin: '0 0 12px', color: 'var(--cob)' }}>
                Step 3
              </p>
              <h1 className="h wiz-h1">How will you rate each day?</h1>
              <p className="wiz-sub">
                Pick one simple number you can score in ten seconds every
                evening.
              </p>
              <div className="card wiz-card">
                <div>
                  <label htmlFor="measure">What you&apos;re rating</label>
                  <input
                    id="measure"
                    className="wiz-input"
                    value={wizardDraft.measureLabel}
                    placeholder="e.g. Focus, Sleep quality, Afternoon energy"
                    onChange={(e) =>
                      updateDraft({ measureLabel: e.target.value })
                    }
                  />
                </div>
                <div className="wiz-two-col">
                  <div>
                    <label htmlFor="smin">Lowest score</label>
                    <input
                      id="smin"
                      type="number"
                      className="wiz-input"
                      value={wizardDraft.scaleMin}
                      onChange={(e) =>
                        updateDraft({ scaleMin: Number(e.target.value) })
                      }
                    />
                  </div>
                  <div>
                    <label htmlFor="smax">Highest score</label>
                    <input
                      id="smax"
                      type="number"
                      className="wiz-input"
                      value={wizardDraft.scaleMax}
                      onChange={(e) =>
                        updateDraft({ scaleMax: Number(e.target.value) })
                      }
                    />
                  </div>
                </div>
                <div className="wiz-two-col">
                  <div>
                    <label htmlFor="slow">Label for low ({wizardDraft.scaleMin})</label>
                    <input
                      id="slow"
                      className="wiz-input"
                      value={wizardDraft.scaleLowLabel}
                      placeholder="scattered"
                      onChange={(e) =>
                        updateDraft({ scaleLowLabel: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label htmlFor="shigh">Label for high ({wizardDraft.scaleMax})</label>
                    <input
                      id="shigh"
                      className="wiz-input"
                      value={wizardDraft.scaleHighLabel}
                      placeholder="locked in"
                      onChange={(e) =>
                        updateDraft({ scaleHighLabel: e.target.value })
                      }
                    />
                  </div>
                </div>
                {wizardDraft.scaleMax <= wizardDraft.scaleMin && (
                  <p role="alert" style={{ margin: 0, color: 'var(--cob)', fontWeight: 600 }}>
                    Highest score must be greater than lowest score.
                  </p>
                )}
                <div className="wiz-actions">
                  <button
                    type="button"
                    className="btn"
                    onClick={() => updateDraft({ step: 2 })}
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    className="btn p"
                    disabled={!canAdvance}
                    onClick={() => updateDraft({ step: 4 })}
                  >
                    Next: your schedule
                  </button>
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="rise">
              <p className="lab" style={{ margin: '0 0 12px', color: 'var(--cob)' }}>
                Step 4
              </p>
              <h1 className="h wiz-h1">Your fair {wizardDraft.durationDays}-day schedule</h1>
              <p className="wiz-sub">
                Balanced between usual and test days, never more than 3 identical
                days in a row.
              </p>
              <div className="card wiz-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                  <span className="lab" style={{ color: 'var(--stone)' }}>
                    Seed #{wizardDraft.seed} · {counts.test} test · {counts.usual} usual
                    {counts.rest > 0 ? ` · ${counts.rest} rest` : ''}
                  </span>
                  <button
                    type="button"
                    className="btn sm"
                    onClick={rerollDraftSeed}
                  >
                    Shuffle again
                  </button>
                </div>

                <ScheduleGrid
                  key={wizardDraft.seed}
                  schedule={schedule}
                  labels={{ A: 'Usual', B: 'Test', W: 'Rest' }}
                  ariaLabel={`Randomized ${wizardDraft.durationDays} day schedule`}
                />

                <label className="wiz-toggle">
                  <input
                    type="checkbox"
                    checked={wizardDraft.washout}
                    onChange={(e) => updateDraft({ washout: e.target.checked })}
                  />
                  <span>
                    <b>Include 1 rest day after switches</b>
                    <br />
                    <span style={{ fontSize: 15, color: 'var(--stone)' }}>
                      Rest days (dashed) let yesterday&apos;s habit wear off and
                      are excluded from analysis.
                    </span>
                  </span>
                </label>

                <div className="wiz-actions">
                  <button
                    type="button"
                    className="btn"
                    onClick={() => updateDraft({ step: 3 })}
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    className="btn p"
                    onClick={handleStart}
                  >
                    Start experiment
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>

        <aside className="wiz-right" aria-label="Live preview">
          <p className="lab" style={{ margin: 0, color: 'var(--stone)' }}>
            Live preview
          </p>
          <h2 className="h" style={{ fontSize: 26 }}>
            Your experiment so far
          </h2>
          <div className="wiz-preview-box">
            <p className="lab" style={{ margin: '0 0 6px', color: 'var(--stone)' }}>
              Question
            </p>
            <p style={{ margin: 0 }}>
              <b>
                {wizardDraft.question.trim() || 'Your question will appear here'}
              </b>
            </p>
          </div>
          <div>
            <p className="lab" style={{ margin: '0 0 10px', color: 'var(--stone)' }}>
              Draft schedule · {wizardDraft.durationDays} days
            </p>
            <ScheduleGrid
              key={`${wizardDraft.seed}-${wizardDraft.durationDays}-${wizardDraft.washout}`}
              schedule={schedule}
              compact
              ariaLabel="Draft schedule preview"
            />
          </div>
          <div className="wiz-mint-box">
            <b>Why random?</b>
            <p style={{ margin: '4px 0 0', fontSize: 16 }}>
              If you chose the days yourself, a good week would sneak into the
              test group. Chance can&apos;t be biased.
            </p>
          </div>
          <div style={{ flex: 1 }} />
          <p style={{ margin: 0, fontSize: 15, color: 'var(--stone)' }}>
            {counts.test} test days · {counts.usual} usual days
            {counts.rest > 0 ? ` · ${counts.rest} rest ${counts.rest === 1 ? 'day' : 'days'}` : ''}
          </p>
        </aside>
      </div>
    </div>
  );
}
