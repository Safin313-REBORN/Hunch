import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Logo } from '../components/Logo';
import { ScheduleGrid } from '../components/ScheduleGrid';
import { ThemeToggle } from '../components/SiteChrome';
import { analyzeExperiment } from '../engine/analysis';
import { createDemoExperiment, TEN_HUNCHES } from '../engine/demoData';
import { useHunchStore } from '../store/useHunchStore';
import './LandingPage.css';

export function LandingPage() {
  const navigate = useNavigate();
  const { experiments, prefillDraftFromTemplate, loadDemoExperiment } =
    useHunchStore();
  const [menuOpen, setMenuOpen] = useState(false);

  const demoExp = useMemo(() => createDemoExperiment(), []);
  const demoAnalysis = useMemo(() => analyzeExperiment(demoExp), [demoExp]);

  const handleOpenDemo = () => {
    const id = loadDemoExperiment();
    navigate(`/verdict/${id}`);
  };

  return (
    <div className="pg">
      <header className="lnd-sticky">
        <div className="wrap lnd-header">
          <Logo />
          <button
            type="button"
            className="btn sm lnd-menu-btn"
            aria-expanded={menuOpen}
            aria-controls="lnd-primary-nav"
            onClick={() => setMenuOpen((o) => !o)}
          >
            {menuOpen ? 'Close' : 'Menu'}
          </button>
          <nav
            id="lnd-primary-nav"
            className={`lnd-nav ${menuOpen ? 'open' : ''}`}
            aria-label="Primary"
          >
            <a href="#how" style={{ fontWeight: 600 }}>
              How it works
            </a>
            <a href="#honest" style={{ fontWeight: 600 }}>
              Honest by design
            </a>
            <a href="#ideas" style={{ fontWeight: 600 }}>
              Ideas to test
            </a>
            {experiments.length > 0 && (
              <Link to="/experiments" style={{ fontWeight: 600 }}>
                My experiments ({experiments.length})
              </Link>
            )}
            <ThemeToggle />
            <Link className="btn p" to="/wizard">
              Start an experiment
            </Link>
          </nav>
        </div>
      </header>

      <section className="wrap" style={{ paddingTop: 56, paddingBottom: 88 }}>
        <div className="lnd-split">
          <div style={{ flex: '1 1 500px', minWidth: 0 }}>
            <p className="lab rise" style={{ margin: '0 0 18px', color: 'var(--stone)' }}>
              Personal experiments · no sign-up · runs in your browser
            </p>
            <h1 className="h rise d1" style={{ fontSize: 'clamp(44px,6.2vw,88px)' }}>
              Don&apos;t guess what works for you. Test it.
            </h1>
            <p
              className="rise d2"
              style={{ fontSize: 22, maxWidth: 540, margin: '26px 0 34px' }}
            >
              Turn a hunch into a fair two-week experiment. Hunch randomizes
              your days, takes a ten-second check-in each evening, then tells
              you honestly what it found, including when the answer is
              &ldquo;not sure yet&rdquo;.
            </p>
            <div className="rise d3" style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
              <Link className="btn p" to="/wizard">
                Test a hunch
              </Link>
              <button type="button" className="btn" onClick={handleOpenDemo}>
                See a finished result
              </button>
            </div>
          </div>

          <div style={{ flex: '1 1 440px', minWidth: 0 }}>
            <div className="card" style={{ padding: 26 }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'baseline',
                  marginBottom: 6,
                  gap: 10,
                  flexWrap: 'wrap',
                }}
              >
                <span className="h" style={{ fontSize: 22 }}>
                  No phone for the first hour
                </span>
                <span className="lab" style={{ color: 'var(--stone)' }}>
                  Focus, 1–5
                </span>
              </div>
              <p style={{ margin: '0 0 18px', color: 'var(--stone)', fontSize: 16 }}>
                Your 14 days, shuffled fairly.
              </p>
              <ScheduleGrid
                schedule={demoExp.schedule}
                labels={{ A: 'Phone', B: 'Free', W: 'Rest' }}
                ariaLabel="Randomized 14 day schedule"
              />
              <div className="lnd-legend">
                <span>
                  <b className="lnd-swatch" style={{ background: 'var(--cor)' }} />{' '}
                  Usual day
                </span>
                <span>
                  <b className="lnd-swatch" style={{ background: 'var(--cob)' }} />{' '}
                  Test day
                </span>
                <span>Dashed: rest day</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section style={{ background: 'var(--ink)', color: 'var(--paper)' }}>
        <div className="wrap lnd-band">
          <span className="lab">Random assignment</span>
          <span className="lab">Rest days between changes</span>
          <span className="lab">Permutation test</span>
          <span className="lab">Plain-language verdict</span>
          <span className="lab">Data stays on your device</span>
        </div>
      </section>

      <section id="how" className="wrap" style={{ paddingTop: 96, paddingBottom: 96 }}>
        <h2 className="h" style={{ fontSize: 'clamp(36px,4.4vw,60px)', marginBottom: 14 }}>
          From hunch to answer in four steps.
        </h2>
        <p style={{ maxWidth: 600, margin: '0 0 44px', color: 'var(--stone)' }}>
          You do the living. Hunch does the experimental design and the maths.
        </p>
        <div className="lnd-grid4">
          <div className="card">
            <p className="lab" style={{ margin: 0, color: 'var(--cob)' }}>
              1 · Ask
            </p>
            <h3 className="h" style={{ fontSize: 26, margin: '10px 0' }}>
              Pick a question
            </h3>
            <p style={{ margin: 0 }}>
              &ldquo;Does a walk after lunch improve my afternoon energy?&rdquo;
              Choose a template or write your own.
            </p>
          </div>
          <div className="card">
            <p className="lab" style={{ margin: 0, color: 'var(--cob)' }}>
              2 · Design
            </p>
            <h3 className="h" style={{ fontSize: 26, margin: '10px 0' }}>
              Get a fair schedule
            </h3>
            <p style={{ margin: 0 }}>
              Days are assigned at random so your mood and the weekday cannot
              fool you.
            </p>
          </div>
          <div className="card">
            <p className="lab" style={{ margin: 0, color: 'var(--cob)' }}>
              3 · Log
            </p>
            <h3 className="h" style={{ fontSize: 26, margin: '10px 0' }}>
              Check in for 10 seconds
            </h3>
            <p style={{ margin: 0 }}>
              One rating each evening. Missed a day? Hunch adapts and tells you
              what it costs.
            </p>
          </div>
          <div className="card">
            <p className="lab" style={{ margin: 0, color: 'var(--cob)' }}>
              4 · Learn
            </p>
            <h3 className="h" style={{ fontSize: 26, margin: '10px 0' }}>
              Read your verdict
            </h3>
            <p style={{ margin: 0 }}>
              A clear result, the size of the effect and how sure Hunch is.
              Share it as a report.
            </p>
          </div>
        </div>
      </section>

      <section
        style={{
          background: 'var(--paper)',
          borderTop: '2px solid var(--ink)',
          borderBottom: '2px solid var(--ink)',
        }}
      >
        <div className="wrap" style={{ paddingTop: 96, paddingBottom: 96 }}>
          <div className="lnd-split">
            <div style={{ flex: '1 1 420px', minWidth: 0 }}>
              <p className="lab" style={{ color: 'var(--stone)', margin: '0 0 14px' }}>
                A finished experiment
              </p>
              <h2 className="h" style={{ fontSize: 'clamp(34px,4vw,54px)' }}>
                An honest verdict, not a hype machine.
              </h2>
              <p style={{ margin: '22px 0 0', maxWidth: 500 }}>
                Hunch shuffles your results thousands of times to see how often
                chance alone would look this good. Then it tells you in one
                sentence, and shows you the working.
              </p>
            </div>
            <div
              className="card"
              style={{ flex: '1 1 460px', minWidth: 0, background: 'var(--chalk)' }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 12,
                  flexWrap: 'wrap',
                }}
              >
                <span className="h" style={{ fontSize: 30 }}>
                  {demoAnalysis.verdict}
                </span>
                <span className="stamp lab">{demoAnalysis.surePercent}% sure</span>
              </div>
              <p style={{ margin: '10px 0 18px' }}>{demoAnalysis.sentence}</p>
              <div
                className="bar"
                role="img"
                aria-label={`${demoAnalysis.surePercent} percent probability the effect is real`}
              >
                <div
                  className="fill"
                  style={{ width: `${demoAnalysis.surePercent ?? 78}%` }}
                />
              </div>
              <p className="lab" style={{ margin: '22px 0 8px', color: 'var(--stone)' }}>
                If chance alone: {demoAnalysis.shufflesCount.toLocaleString()} shuffles
              </p>
              <div
                className="hist"
                role="img"
                aria-label="Histogram of shuffled results with your result in the right tail"
              >
                {demoAnalysis.histogram.map((b, i) => (
                  <i
                    key={i}
                    className={b.isHit ? 'hit' : ''}
                    style={{
                      height: `${b.heightPct}%`,
                      animationDelay: `${0.3 + i * 0.04}s`,
                    }}
                  />
                ))}
              </div>
              <p style={{ margin: '10px 0 0', fontSize: 15, color: 'var(--stone)' }}>
                Orange: shuffles at least as extreme as your real result (p ={' '}
                {demoAnalysis.pValue?.toFixed(3)}).
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="honest" className="wrap" style={{ paddingTop: 96, paddingBottom: 96 }}>
        <h2 className="h" style={{ fontSize: 'clamp(36px,4.4vw,60px)', marginBottom: 44 }}>
          Honest by design.
        </h2>
        <div className="lnd-grid3">
          <div className="card" style={{ boxShadow: '8px 8px 0 var(--cob)' }}>
            <h3 className="h" style={{ fontSize: 28, margin: '0 0 10px' }}>
              &ldquo;Not sure&rdquo; is an answer
            </h3>
            <p style={{ margin: 0 }}>
              If 14 days is too few, Hunch says so and tells you how many more
              days would settle it.
            </p>
          </div>
          <div className="card" style={{ boxShadow: '8px 8px 0 var(--cor)' }}>
            <h3 className="h" style={{ fontSize: 28, margin: '0 0 10px' }}>
              Show the working
            </h3>
            <p style={{ margin: 0 }}>
              Every verdict links to a{' '}
              <Link to="/how-we-know" style={{ textDecoration: 'underline', color: 'var(--cob)' }}>
                &ldquo;How we know&rdquo;
              </Link>{' '}
              page with the data, method and limits.
            </p>
          </div>
          <div className="card" style={{ boxShadow: '8px 8px 0 var(--mint)' }}>
            <h3 className="h" style={{ fontSize: 28, margin: '0 0 10px' }}>
              Yours alone
            </h3>
            <p style={{ margin: 0 }}>
              No account and no server. Your logs live on your device. Export
              them any time.
            </p>
          </div>
        </div>
      </section>

      <section
        id="ideas"
        style={{ background: 'var(--paper)', borderTop: '2px solid var(--ink)' }}
      >
        <div className="wrap" style={{ paddingTop: 88, paddingBottom: 88 }}>
          <h2 className="h" style={{ fontSize: 'clamp(34px,4vw,52px)', marginBottom: 34 }}>
            Ten hunches to start with.
          </h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            {TEN_HUNCHES.map((tpl) => (
              <button
                key={tpl.chip}
                type="button"
                className="btn sm"
                onClick={() => {
                  prefillDraftFromTemplate(tpl);
                  navigate('/wizard');
                }}
              >
                {tpl.chip}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section
        style={{
          background: 'var(--cob)',
          color: '#fff',
          borderTop: '2px solid var(--ink)',
        }}
      >
        <div
          className="wrap"
          style={{
            paddingTop: 80,
            paddingBottom: 80,
            display: 'flex',
            flexWrap: 'wrap',
            gap: 24,
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <h2 className="h" style={{ fontSize: 'clamp(34px,4.4vw,58px)', maxWidth: 700 }}>
            What&apos;s one thing you&apos;ve always wondered about yourself?
          </h2>
          <Link className="btn" to="/wizard" style={{ color: 'var(--ink)' }}>
            Start an experiment
          </Link>
        </div>
      </section>

      <footer
        className="wrap"
        style={{
          paddingTop: 28,
          paddingBottom: 28,
          display: 'flex',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
          color: 'var(--stone)',
          fontSize: 15,
        }}
      >
        <span>
          © 2026 Hunch · IdeaLab Hacks 2026 ·{' '}
          <Link to="/how-we-know" style={{ textDecoration: 'underline' }}>
            How we know
          </Link>
          {' · '}
          <Link to="/privacy" style={{ textDecoration: 'underline' }}>
            Privacy
          </Link>
          {' · '}
          <Link to="/terms" style={{ textDecoration: 'underline' }}>
            Terms
          </Link>
          {' · '}
          <Link to="/cookies" style={{ textDecoration: 'underline' }}>
            Cookies
          </Link>
          {' · '}
          <span>Last updated: Nov 26, 2026</span>
        </span>
        <span>Not medical advice. Results describe your own data only.</span>
      </footer>
    </div>
  );
}
