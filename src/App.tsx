import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { HunchHelper } from './components/HunchHelper';
import {
  BackToTop,
  CookieBanner,
  ScrollProgress,
  SkipToContent,
} from './components/SiteChrome';
import { CheckinPage } from './pages/CheckinPage';
import { ExperimentsPage } from './pages/ExperimentsPage';
import { HowWeKnowPage } from './pages/HowWeKnowPage';
import { LandingPage } from './pages/LandingPage';
import { CookiePolicyPage, PrivacyPage, TermsPage } from './pages/LegalPages';
import { NotFoundPage } from './pages/NotFoundPage';
import { VerdictPage } from './pages/VerdictPage';
import { WizardPage } from './pages/WizardPage';

function RouteTitle() {
  const { pathname } = useLocation();
  useEffect(() => {
    const meta: Record<string, { title: string; desc: string }> = {
      '/': {
        title: 'Hunch — Test your own habits fairly',
        desc: 'Turn a hunch into a fair two-week personal experiment. Runs in your browser with no sign-up.',
      },
      '/wizard': {
        title: 'New Experiment — Hunch',
        desc: 'Design a balanced 7, 14, or 21-day personal habit experiment.',
      },
      '/experiments': {
        title: 'My Experiments — Hunch',
        desc: 'View, search, and manage your local n-of-1 experiments.',
      },
      '/how-we-know': {
        title: 'How We Know — Hunch',
        desc: 'Plain-language guide to Hunch randomization, permutation tests, bootstrap intervals, and limits.',
      },
      '/privacy': {
        title: 'Privacy Policy — Hunch',
        desc: 'Hunch stores all experiment data locally in your browser with zero tracking.',
      },
      '/terms': {
        title: 'Terms of Use — Hunch',
        desc: 'Terms of use and non-medical disclaimer for Hunch.',
      },
      '/cookies': {
        title: 'Cookie Policy — Hunch',
        desc: 'Hunch uses zero tracking cookies and stores data only in localStorage.',
      },
    };

    let info = meta[pathname];
    if (!info) {
      if (pathname.startsWith('/checkin')) {
        info = {
          title: 'Daily Check-in — Hunch',
          desc: 'Log your daily rating and optional note in ten seconds.',
        };
      } else if (pathname.startsWith('/verdict')) {
        info = {
          title: 'Verdict & Report — Hunch',
          desc: 'See your permutation test, plausible effect range, and exportable report.',
        };
      } else {
        info = {
          title: '404 Not Found — Hunch',
          desc: 'The requested page could not be found.',
        };
      }
    }

    document.title = info.title;
    const descEl = document.querySelector('meta[name="description"]');
    if (descEl) descEl.setAttribute('content', info.desc);
    const canonicalEl = document.querySelector('link[rel="canonical"]');
    if (canonicalEl) {
      canonicalEl.setAttribute('href', `${window.location.origin}${pathname}`);
    }
  }, [pathname]);
  return null;
}

export function App() {
  return (
    <BrowserRouter>
      <RouteTitle />
      <SkipToContent />
      <ScrollProgress />
      <div id="main-content">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/wizard" element={<WizardPage />} />
          <Route path="/checkin" element={<CheckinPage />} />
          <Route path="/checkin/:id" element={<CheckinPage />} />
          <Route path="/verdict" element={<VerdictPage />} />
          <Route path="/verdict/:id" element={<VerdictPage />} />
          <Route path="/experiments" element={<ExperimentsPage />} />
          <Route path="/how-we-know" element={<HowWeKnowPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/cookies" element={<CookiePolicyPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </div>
      <BackToTop />
      <CookieBanner />
      <HunchHelper />
    </BrowserRouter>
  );
}

export default App;
