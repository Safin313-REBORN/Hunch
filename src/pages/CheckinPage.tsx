import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Logo } from '../components/Logo';
import { analyzeExperiment } from '../engine/analysis';
import { useHunchStore } from '../store/useHunchStore';
import './CheckinPage.css';

export function CheckinPage() {
  const { id } = useParams<{ id: string }>();
  const {
    experiments,
    activeExperimentId,
    setActiveExperiment,
    logDay,
    reminderEnabled,
    reminderTime,
    setReminder,
  } = useHunchStore();

  const experiment =
    experiments.find((e) => e.id === id) ??
    experiments.find((e) => e.id === activeExperimentId) ??
    experiments[0];

  // Default to first unlogged active day, or last day if all logged
  const firstUnlogged = experiment?.schedule.find(
    (d) => d.assignment !== 'W' && !experiment.logs[d.dayNumber],
  );
  const [selectedDay, setSelectedDay] = useState<number>(
    firstUnlogged?.dayNumber ?? 1,
  );
  const [rating, setRating] = useState<number | ''>('');
  const [note, setNote] = useState('');
  const [announcement, setAnnouncement] = useState('');

  useEffect(() => {
    if (experiment && experiment.id !== activeExperimentId) {
      setActiveExperiment(experiment.id);
    }
  }, [experiment, activeExperimentId, setActiveExperiment]);

  useEffect(() => {
    if (!experiment) return;
    const existing = experiment.logs[selectedDay];
    if (existing) {
      setRating(existing.rating);
      setNote(existing.note ?? '');
    } else {
      setRating('');
      setNote('');
    }
  }, [experiment, selectedDay]);

  if (!experiment) {
    return (
      <div className="chk-shell">
        <div className="chk-phone">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Logo compact />
            <Link to="/wizard" className="btn sm p">
              Start one
            </Link>
          </div>
          <div className="card" style={{ marginTop: 24 }}>
            <h1 className="h" style={{ fontSize: 28, marginBottom: 10 }}>
              No active experiment yet
            </h1>
            <p style={{ margin: '0 0 18px', color: 'var(--stone)' }}>
              Create a 7, 14, or 21-day experiment to start logging your daily
              check-ins.
            </p>
            <Link to="/wizard" className="btn p">
              Test a hunch
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const dayObj =
    experiment.schedule.find((d) => d.dayNumber === selectedDay) ??
    experiment.schedule[0];
  const analysis = analyzeExperiment(experiment);
  const isDiscreteSmall =
    experiment.scaleMax - experiment.scaleMin + 1 <= 7 &&
    Number.isInteger(experiment.scaleMin) &&
    Number.isInteger(experiment.scaleMax);

  const discreteValues = isDiscreteSmall
    ? Array.from(
        { length: experiment.scaleMax - experiment.scaleMin + 1 },
        (_, i) => experiment.scaleMin + i,
      )
    : [];

  const handleSave = () => {
    if (dayObj.assignment === 'W') return;
    if (rating === '' || Number.isNaN(Number(rating))) return;
    const num = Number(rating);
    logDay(experiment.id, dayObj.dayNumber, num, note);
    setAnnouncement(`Saved Day ${dayObj.dayNumber} rating ${num}.`);

    // Advance to next unlogged active day if available
    const nextUnlogged = experiment.schedule.find(
      (d) =>
        d.dayNumber > dayObj.dayNumber &&
        d.assignment !== 'W' &&
        !experiment.logs[d.dayNumber],
    );
    if (nextUnlogged) {
      setSelectedDay(nextUnlogged.dayNumber);
    }
  };

  const handleToggleReminder = async () => {
    if (!reminderEnabled) {
      if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
        try {
          await Notification.requestPermission();
        } catch {
          // Ignore if browser blocks notification prompt
        }
      }
      setReminder(true);
      setAnnouncement(`Daily reminder turned on for ${reminderTime}.`);
    } else {
      setReminder(false);
      setAnnouncement('Daily reminder turned off.');
    }
  };

  const assignmentLabel =
    dayObj.assignment === 'B'
      ? 'Today is a test day'
      : dayObj.assignment === 'A'
        ? 'Today is a usual day'
        : 'Today is a rest day';

  const assignmentInstruction =
    dayObj.assignment === 'B'
      ? experiment.testBehavior
      : dayObj.assignment === 'A'
        ? `${experiment.usualBehavior} as normal.`
        : "Take a break from the test today. Rest days let yesterday's habit wear off and are excluded from analysis.";

  return (
    <div className="chk-shell">
      <div className="chk-topbar no-print">
        <Logo compact />
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Link to="/experiments" className="btn sm">
            Experiments
          </Link>
          <Link to={`/verdict/${experiment.id}`} className="btn sm p">
            See verdict
          </Link>
        </div>
      </div>

      <main className="chk-phone">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span className="h" style={{ fontSize: 22 }}>
            {experiment.measureLabel}
          </span>
          <span className="lab" style={{ color: 'var(--stone)' }}>
            Day {dayObj.dayNumber} of {experiment.schedule.length}
          </span>
        </div>

        <div
          className="chk-dots"
          role="group"
          aria-label={`Progress: ${analysis.totalLogged} active days logged of ${experiment.schedule.length}. Select a day to log or edit.`}
        >
          {experiment.schedule.map((d) => {
            const logged = Boolean(experiment.logs[d.dayNumber]);
            const isSelected = d.dayNumber === dayObj.dayNumber;
            const cls = logged
              ? d.assignment === 'A'
                ? 'a'
                : d.assignment === 'B'
                  ? 'b'
                  : 'w'
              : d.assignment === 'W'
                ? 'w'
                : '';
            return (
              <button
                key={d.dayNumber}
                type="button"
                className={`chk-dot ${cls} ${isSelected ? 'cur' : ''}`}
                aria-label={`Day ${d.dayNumber}, ${
                  d.assignment === 'B'
                    ? 'test day'
                    : d.assignment === 'A'
                      ? 'usual day'
                      : 'rest day'
                }${logged ? `, logged ${experiment.logs[d.dayNumber].rating}` : ', not logged'}`}
                aria-current={isSelected ? 'date' : undefined}
                onClick={() => setSelectedDay(d.dayNumber)}
              />
            );
          })}
        </div>

        <div className="chk-card chk-pop" key={dayObj.dayNumber}>
          <p
            className="lab"
            style={{
              margin: '0 0 6px',
              color:
                dayObj.assignment === 'B'
                  ? 'var(--cob)'
                  : dayObj.assignment === 'A'
                    ? 'var(--ink)'
                    : 'var(--stone)',
            }}
          >
            {assignmentLabel}
          </p>
          <p style={{ margin: 0, fontSize: 19 }}>
            <b>{assignmentInstruction}</b>{' '}
            {dayObj.assignment !== 'W' &&
              "Stick to today's assignment — that's what makes the test fair."}
          </p>
        </div>

        {dayObj.assignment !== 'W' ? (
          <>
            <div>
              <h1 className="h" style={{ fontSize: 28, marginBottom: 6 }}>
                How was your {experiment.measureLabel.toLowerCase()} today?
              </h1>
              <p style={{ margin: '0 0 14px', color: 'var(--stone)' }}>
                {experiment.scaleMin} is {experiment.scaleLowLabel},{' '}
                {experiment.scaleMax} is {experiment.scaleHighLabel}.
              </p>

              {isDiscreteSmall ? (
                <div
                  className="chk-sc"
                  style={{
                    gridTemplateColumns: `repeat(${discreteValues.length}, minmax(0, 1fr))`,
                  }}
                  role="group"
                  aria-label={`${experiment.measureLabel} rating from ${experiment.scaleMin} to ${experiment.scaleMax}`}
                >
                  {discreteValues.map((val) => {
                    const selected = rating === val;
                    return (
                      <button
                        key={val}
                        type="button"
                        className={selected ? 'on' : ''}
                        aria-pressed={selected}
                        aria-label={`${val}${selected ? ', selected' : ''}`}
                        onClick={() => setRating(val)}
                      >
                        {val}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div>
                  <label htmlFor="custom-rating" className="sr-only">
                    Numeric rating
                  </label>
                  <input
                    id="custom-rating"
                    type="number"
                    min={experiment.scaleMin}
                    max={experiment.scaleMax}
                    value={rating}
                    onChange={(e) =>
                      setRating(e.target.value === '' ? '' : Number(e.target.value))
                    }
                    className="chk-note-input"
                    placeholder={`Enter a number (${experiment.scaleMin}–${experiment.scaleMax})`}
                  />
                </div>
              )}
            </div>

            <div className="chk-card">
              <label
                htmlFor="chk-note"
                style={{ fontWeight: 600, display: 'block', marginBottom: 6 }}
              >
                Anything unusual? (optional)
              </label>
              <input
                id="chk-note"
                className="chk-note-input"
                value={note}
                placeholder="e.g. Slept badly, extra coffee"
                onChange={(e) => setNote(e.target.value)}
              />
            </div>

            <button
              type="button"
              className="chk-submit"
              disabled={rating === ''}
              onClick={handleSave}
            >
              {experiment.logs[dayObj.dayNumber]
                ? `Update Day ${dayObj.dayNumber} check-in`
                : "Save today's check-in"}
            </button>
          </>
        ) : (
          <div className="chk-card">
            <p style={{ margin: '0 0 14px' }}>
              No rating needed on a rest day. Tap the next dot above or jump to
              your next active day.
            </p>
            {experiment.schedule.find(
              (d) => d.dayNumber > dayObj.dayNumber && d.assignment !== 'W',
            ) && (
              <button
                type="button"
                className="btn p"
                onClick={() => {
                  const next = experiment.schedule.find(
                    (d) => d.dayNumber > dayObj.dayNumber && d.assignment !== 'W',
                  );
                  if (next) setSelectedDay(next.dayNumber);
                }}
              >
                Go to next active day
              </button>
            )}
          </div>
        )}

        <div className="chk-reminder">
          <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={reminderEnabled}
              onChange={handleToggleReminder}
              style={{ width: 20, height: 20, accentColor: 'var(--cob)' }}
            />
            <span style={{ fontSize: 15 }}>
              Evening browser reminder ({reminderTime})
            </span>
          </label>
        </div>

        <p
          style={{
            margin: 0,
            textAlign: 'center',
            fontSize: 14,
            color: 'var(--stone)',
          }}
        >
          Saved on this device. Nothing is uploaded.
        </p>

        <div
          aria-live="polite"
          style={{
            minHeight: 24,
            textAlign: 'center',
            fontSize: 15,
            fontWeight: 600,
            color: 'var(--cob)',
          }}
        >
          {announcement}
        </div>
      </main>
    </div>
  );
}
