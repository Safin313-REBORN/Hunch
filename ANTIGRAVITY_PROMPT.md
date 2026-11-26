# Antigravity prompt — Hunch (IdeaLab Hacks 2026)

Deadline: submissions close Nov 30, 2026 (Eastern time; check the Devpost timeline). Working and deployed beats ambitious. Follow the build order.

## Role
Senior full-stack frontend engineer with a statistics background. Build "Hunch": a web app that helps anyone run a fair personal experiment (an n-of-1 trial) on a habit and gives an honest, plain-language verdict. Everything runs client-side; no accounts, no server, no AI required.

## Inputs
- `design/Main.dc.html` landing page (1440, fluid)
- `design/Wizard.dc.html` experiment wizard (1440x900)
- `design/Checkin.dc.html` daily check-in (390x844 phone)
- `design/Verdict.dc.html` verdict and report (1440x1000)
Ignore the custom tags (`x-dc`, `helmet`, `support.js`, `{{ }}`). Port markup and CSS exactly: colours, fonts, outlines, radii, animations (day-flip, bar grow, histogram rise, stamp). Replace all sample numbers with real computed values.

## Stack
Vite + React + TypeScript, React Router, Zustand or Context, localStorage persistence, Vitest, Playwright (1-2 smoke tests). No backend. Fonts: Bricolage Grotesque, Instrument Sans, DM Mono (Google Fonts, display swap). Deploy to Vercel/Netlify/GitHub Pages.

## Design tokens
chalk #F1F2EC, paper #FAFAF6, ink #0E1B1A, cobalt #2A44F0, coral #FF6B4A (fill only), mint #BDE8D0, line #CBD0C4, stone #4B5754. 2px ink outlines, pill buttons, 18px card radius, hard offset shadow on hover/selected, no gradients or blur, no emoji, no stock icon packs. Coral and mint are fills only, never text on chalk.

## Engine (`src/engine`, pure functions, fully unit-tested)
1. **Schedule**: given N days (7/14/21), build a balanced random assignment of A (usual) and B (test) with equal counts (+/-1), no more than 3 identical days in a row, and 1 optional rest day (excluded from analysis) after a switch if "washout" is on. Seedable RNG (mulberry32) so tests are deterministic; store the seed.
2. **Log**: one numeric rating per day (1-5 default, or any number), optional note. Missing days are allowed.
3. **Analysis** (only on days with data):
   - Difference in means B-A.
   - Permutation test: 10,000 shuffles of labels (fixed seed), two-sided p-value and the "shuffled differences" histogram bins for the chart.
   - Bayesian-style summary: bootstrap 95% interval for the difference; "probability the effect is positive" from the bootstrap distribution (state clearly in the UI how it is computed).
   - Minimum data rule: need at least 4 logged days in each group, otherwise verdict is "Too early".
4. **Verdict mapping** (plain language, never overclaim): Too early / Not sure yet / Probably helps / Probably hurts / No clear effect. Include effect size, interval, a sentence with the real numbers, and "what would settle it" (estimate extra days from current variance; simple heuristic, documented).
5. **Power note**: if the interval crosses zero widely, say so and suggest extending.

## Screens and behaviour
- Landing: real CTA into the wizard; "Ten hunches" chips prefill the wizard; "See a finished result" opens a demo experiment with realistic seeded data.
- Wizard (4 steps, saved draft): question, change + usual behaviour, measure (label, scale), duration, then a schedule preview that re-rolls with a "Shuffle again" button (animated day flip). Live preview panel updates as you type.
- Check-in (mobile first): today's assignment ("Today is a usual day / test day / rest day"), rating buttons with 64px targets, optional note, save, progress dots. Edit past days. Browser notification reminder optional (off by default).
- Verdict/report: all numbers real. Extend by 7 days (appends new randomized days keeping balance). Share report: generate a printable page and a "Copy summary" text; export CSV and JSON of the data.
- "How we know" page: method, assumptions, limits, formulas in plain words.
- Empty/error states, delete experiment, multiple experiments list.

## Honesty rules (judging story)
Never show causal certainty. Always show sample size. "Not sure" must appear as a first-class outcome. Include "Not medical advice. Results describe your own data only." Do not call anything "AI" unless it is.

## Accessibility
Real buttons/inputs/labels, visible 4px cobalt focus outline, AA contrast, 44px minimum targets, charts have text alternatives, `prefers-reduced-motion` disables animations, works at 390px with no horizontal scroll. Live region announces saves and verdict.

## Tests
Vitest: schedule balance and run-length rule; permutation test on a known dataset (identical groups -> large p; clearly separated -> small p); verdict mapping thresholds; "too early" rule; CSV export. Playwright: create experiment -> log days -> see verdict.

## Build order
1. Scaffold, tokens, routing, fonts (15 min). 2. Engine + tests (60). 3. Wizard + schedule (45). 4. Check-in + storage (30). 5. Verdict + report + export (45). 6. Landing + demo data (30). 7. Responsive, motion, a11y pass (30). 8. Deploy, README, Devpost text, demo script (45).

## Deliverables
- Live URL and public GitHub repo.
- README: problem, who it's for, how it works, the method in plain words, screenshots, run instructions, tech list, **AI tools used (list this coding assistant)**, what was built during the event, limitations, what we learned, future work.
- `DEVPOST.md` (title, description with problem/solution/tech/features/challenges/learning/future), `DEMO.md` (2:30 video script: hunch -> design -> check-in -> verdict -> "not sure is an answer"), `NOTES.md` (deviations from design).

## Acceptance
Run a full 14-day demo experiment end to end; verdict numbers match the engine tests; all four screens match the design at 1440px and 390px; keyboard-only works; all tests pass; deployed link works in a private window.
