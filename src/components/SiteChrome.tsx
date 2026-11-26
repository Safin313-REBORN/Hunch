import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

export function SkipToContent() {
  return (
    <a href="#main-content" className="skip-link no-print">
      Skip to content
    </a>
  );
}

export function ScrollProgress() {
  const [pct, setPct] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      setPct(max > 0 ? Math.min(100, Math.round((window.scrollY / max) * 100)) : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div
      className="scroll-progress no-print"
      style={{ width: `${pct}%` }}
      aria-hidden="true"
    />
  );
}

export function ThemeToggle() {
  const [dark, setDark] = useState(() => {
    return localStorage.getItem('hunch_theme') === 'dark';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    localStorage.setItem('hunch_theme', dark ? 'dark' : 'light');
  }, [dark]);

  return (
    <button
      type="button"
      className="btn sm"
      aria-pressed={dark}
      onClick={() => setDark((d) => !d)}
    >
      {dark ? 'Light mode' : 'Dark mode'}
    </button>
  );
}

export function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 320);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      className="btn sm back-to-top no-print"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
    >
      Back to top
    </button>
  );
}

export function CookieBanner() {
  const [dismissed, setDismissed] = useState(
    () => localStorage.getItem('hunch_notice_ok') === '1',
  );

  if (dismissed) return null;

  return (
    <aside className="cookie-banner no-print" aria-label="Local storage notice">
      <p style={{ margin: 0, fontSize: 15 }}>
        Hunch saves your data in <b>localStorage</b> on this device only — no
        tracking cookies.{' '}
        <Link to="/cookies" style={{ textDecoration: 'underline', fontWeight: 600 }}>
          Cookie policy
        </Link>
      </p>
      <button
        type="button"
        className="btn sm p"
        onClick={() => {
          localStorage.setItem('hunch_notice_ok', '1');
          setDismissed(true);
        }}
      >
        Got it
      </button>
    </aside>
  );
}
