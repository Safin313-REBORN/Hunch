import { Link } from 'react-router-dom';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { Logo } from '../components/Logo';

export function HowWeKnowPage() {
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
          <Link to="/experiments" className="btn sm">
            My experiments
          </Link>
          <Link to="/wizard" className="btn sm p">
            Start an experiment
          </Link>
        </div>
      </header>

      <main className="wrap" style={{ paddingTop: 48, paddingBottom: 80, maxWidth: 880 }}>
        <Breadcrumbs current="How we know" />
        <p className="lab" style={{ margin: '0 0 10px', color: 'var(--cob)' }}>
          Method, assumptions &amp; limits
        </p>
        <h1 className="h" style={{ fontSize: 'clamp(36px,4.5vw,56px)', marginBottom: 18 }}>
          How Hunch knows (and when it doesn&apos;t)
        </h1>
        <p style={{ fontSize: 20, color: 'var(--stone)', margin: '0 0 36px' }}>
          Everything in Hunch runs locally in your browser using classical
          randomization inference and bootstrap resampling. No black-box AI, no
          hidden weights.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          <section className="card">
            <h2 className="h" style={{ fontSize: 26, marginBottom: 10 }}>
              1. Fair random schedule
            </h2>
            <p style={{ margin: 0 }}>
              Your days are split evenly between <b>Usual (A)</b> and{' '}
              <b>Test (B)</b> (within &plusmn;1 day), using a seeded
              randomizer so no more than 3 identical days appear in a row. If
              you turn on <b>washout rest days</b>, Hunch places a dashed rest
              day between blocks so yesterday&apos;s habit wears off before the
              next block starts. Rest days are excluded from analysis.
            </p>
          </section>

          <section className="card">
            <h2 className="h" style={{ fontSize: 26, marginBottom: 10 }}>
              2. Permutation test (10,000 shuffles)
            </h2>
            <p style={{ margin: 0 }}>
              First we compute the observed difference in averages:{' '}
              <span className="mono">diff = mean(Test) &minus; mean(Usual)</span>.
              Then we ask: <i>if the habit actually had zero effect, how often
              would random chance alone produce a gap this big?</i> We shuffle
              the A/B labels across your logged ratings 10,000 times and count
              the share of shuffles where{' '}
              <span className="mono">|shuffled diff| &ge; |observed diff|</span>.
              That fraction is the two-sided <b>p-value</b>.
            </p>
          </section>

          <section className="card">
            <h2 className="h" style={{ fontSize: 26, marginBottom: 10 }}>
              3. Plausible range &amp; &ldquo;% sure&rdquo; (5,000 bootstraps)
            </h2>
            <p style={{ margin: 0 }}>
              To estimate uncertainty without assuming a bell curve, Hunch
              resamples your Test days with replacement and your Usual days with
              replacement 5,000 times. The 2.5th to 97.5th percentiles give the{' '}
              <b>95% plausible range</b>, and the share of resamples above zero
              is reported as <b>&ldquo;% sure&rdquo;</b>.
            </p>
          </section>

          <section className="card">
            <h2 className="h" style={{ fontSize: 26, marginBottom: 10 }}>
              4. Minimum data &amp; &ldquo;What would settle it&rdquo;
            </h2>
            <p style={{ margin: 0 }}>
              You need at least <b>4 logged days in each group</b> before Hunch
              will show a verdict (otherwise it says <b>Too early</b>). To
              estimate how many extra days would settle an unclear result, Hunch
              uses a standard two-sample power heuristic from your current
              within-group variance:{' '}
              <span className="mono">
                n &approx; 2 &times; (1.96 + 0.84)&sup2; &times; s&sup2; / &Delta;&sup2;
              </span>
              .
            </p>
          </section>

          <section className="card" style={{ background: 'var(--mint)' }}>
            <h2 className="h" style={{ fontSize: 26, marginBottom: 10 }}>
              5. Honest limits
            </h2>
            <ul style={{ margin: 0, paddingLeft: 20 }}>
              <li>
                <b>You know which day it is:</b> personal habit trials aren&apos;t
                blinded, so expectation can nudge your rating.
              </li>
              <li>
                <b>Day-to-day carryover:</b> sleep or stress from one day can
                spill into the next; washout days help reduce this.
              </li>
              <li>
                <b>Small samples:</b> 14 days can spot medium-to-large shifts,
                not tiny 0.1-point differences.
              </li>
              <li>
                <b>Not medical advice:</b> results describe your own logged data
                only.
              </li>
            </ul>
          </section>

          <section className="card">
            <h2 className="h" style={{ fontSize: 26, marginBottom: 14 }}>
              6. Frequently asked questions
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <details>
                <summary style={{ fontWeight: 600, cursor: 'pointer' }}>
                  What if I miss a day or two?
                </summary>
                <p style={{ margin: '8px 0 0', color: 'var(--stone)' }}>
                  Missed days are excluded from averages and the permutation test.
                  You can also tap any progress dot on the Check-in page to log
                  or edit a past day.
                </p>
              </details>
              <details>
                <summary style={{ fontWeight: 600, cursor: 'pointer' }}>
                  Why does Hunch say &ldquo;Too early&rdquo; at first?
                </summary>
                <p style={{ margin: '8px 0 0', color: 'var(--stone)' }}>
                  Hunch requires at least 4 logged days in each group before
                  computing a verdict so a single lucky or unlucky day cannot
                  mislead you.
                </p>
              </details>
              <details>
                <summary style={{ fontWeight: 600, cursor: 'pointer' }}>
                  Is any AI or cloud server used?
                </summary>
                <p style={{ margin: '8px 0 0', color: 'var(--stone)' }}>
                  No. Everything — including the schedule generator, permutation
                  test, bootstrap interval, and Hunch Helper — runs locally in
                  your browser.
                </p>
              </details>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
