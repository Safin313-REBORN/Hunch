import { Link } from 'react-router-dom';
import { Logo } from '../components/Logo';

export function NotFoundPage() {
  return (
    <div style={{ minHeight: '100vh', background: 'var(--chalk)' }}>
      <header
        className="wrap"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingTop: 20,
          paddingBottom: 20,
          borderBottom: '2px solid var(--ink)',
        }}
      >
        <Logo />
        <Link to="/wizard" className="btn sm p">
          Start an experiment
        </Link>
      </header>
      <main className="wrap" style={{ paddingTop: 64, paddingBottom: 80 }}>
        <div className="card" style={{ maxWidth: 620 }}>
          <p className="lab" style={{ margin: '0 0 8px', color: 'var(--cob)' }}>
            404 · Page not found
          </p>
          <h1 className="h" style={{ fontSize: 'clamp(32px,4vw,48px)', marginBottom: 12 }}>
            We couldn&apos;t find that page.
          </h1>
          <p style={{ margin: '0 0 24px', color: 'var(--stone)' }}>
            The link may be outdated or mistyped. You can head back to the home
            page or open your experiments.
          </p>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <Link to="/" className="btn p">
              Back to home
            </Link>
            <Link to="/experiments" className="btn">
              My experiments
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
