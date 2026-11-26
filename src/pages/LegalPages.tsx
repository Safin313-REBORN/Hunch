import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { Logo } from '../components/Logo';

function LegalShell({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children: React.ReactNode;
}) {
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
        <Link to="/" className="btn sm">
          Back to home
        </Link>
      </header>
      <main className="wrap" style={{ paddingTop: 48, paddingBottom: 80, maxWidth: 820 }}>
        <Breadcrumbs current={title} />
        <p className="lab" style={{ margin: '0 0 10px', color: 'var(--cob)' }}>
          {eyebrow}
        </p>
        <h1 className="h" style={{ fontSize: 'clamp(34px,4vw,52px)', marginBottom: 24 }}>
          {title}
        </h1>
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {children}
        </div>
      </main>
    </div>
  );
}

export function PrivacyPage() {
  const [confirmClear, setConfirmClear] = useState(false);
  const [cleared, setCleared] = useState(false);

  const handleEraseAll = () => {
    localStorage.removeItem('hunch_state_v1');
    localStorage.removeItem('hunch_theme');
    localStorage.removeItem('hunch_notice_ok');
    setConfirmClear(false);
    setCleared(true);
  };

  return (
    <LegalShell eyebrow="Privacy" title="Privacy Policy">
      <p style={{ margin: 0 }}>
        <b>Short version:</b> Hunch runs 100% in your browser. We do not collect,
        upload, sell, or track any personal data.
      </p>
      <p style={{ margin: 0 }}>
        <b>Local storage only:</b> Your experiments, daily check-ins, and notes
        are saved exclusively in your browser&apos;s <code>localStorage</code>{' '}
        (under key <code>hunch_state_v1</code>). Clearing your browser data or
        deleting an experiment removes it permanently.
      </p>
      <p style={{ margin: 0 }}>
        <b>No accounts, cookies, or third-party analytics:</b> Hunch has no user
        accounts, no backend server, and no analytics trackers. External font
        stylesheets are loaded from Google Fonts (SIL Open Font License).
      </p>
      <div style={{ paddingTop: 8, borderTop: '2px solid var(--line)' }}>
        <p className="lab" style={{ margin: '0 0 8px', color: 'var(--stone)' }}>
          Data deletion
        </p>
        {cleared ? (
          <p role="status" style={{ margin: 0, fontWeight: 600, color: 'var(--cob)' }}>
            All local Hunch data has been erased from this browser.
          </p>
        ) : confirmClear ? (
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn sm"
              style={{ background: 'var(--cor)', color: 'var(--ink)' }}
              onClick={handleEraseAll}
            >
              Confirm erase all data
            </button>
            <button
              type="button"
              className="btn sm"
              onClick={() => setConfirmClear(false)}
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="btn sm"
            onClick={() => setConfirmClear(true)}
          >
            Delete all local data
          </button>
        )}
      </div>
    </LegalShell>
  );
}

export function CookiePolicyPage() {
  return (
    <LegalShell eyebrow="Cookies" title="Cookie Policy">
      <p style={{ margin: 0 }}>
        <b>No tracking cookies:</b> Hunch does not set advertising, analytics,
        or cross-site tracking cookies.
      </p>
      <p style={{ margin: 0 }}>
        <b>Browser localStorage keys:</b> Hunch stores only three local keys on
        your device: <code>hunch_state_v1</code> (your experiments and logs),{' '}
        <code>hunch_theme</code> (light/dark preference), and{' '}
        <code>hunch_notice_ok</code> (whether you dismissed the storage banner).
      </p>
    </LegalShell>
  );
}

export function TermsPage() {
  return (
    <LegalShell eyebrow="Terms" title="Terms of Use">
      <p style={{ margin: 0 }}>
        <b>Not medical advice:</b> Hunch is a personal self-experimentation tool
        for everyday habits. Results describe your own logged data only and are
        not medical, clinical, or psychological advice.
      </p>
      <p style={{ margin: 0 }}>
        <b>Provided as-is:</b> Hunch is provided without warranty of any kind.
        Because all data is stored locally on your device, you are responsible
        for exporting backups (CSV or JSON) if you want to keep your records
        long-term.
      </p>
    </LegalShell>
  );
}
