# Hunch

**Don't guess what works for you. Test it.**

**Live Demo:** [https://hunch-six-sand.vercel.app](https://hunch-six-sand.vercel.app)

Hunch is a client-side web app that helps anyone run a fair personal experiment (an n-of-1 trial) on a daily habit and get an honest, plain-language verdict — including when the honest answer is *"Not sure yet"*.

> Not medical advice. Results describe your own data only.

## The Problem
People try new habits ("no phone in the first hour", "coffee cutoff at noon", "walk after lunch") and judge them by gut feel. Weekday swings, expectation bias, and cherry-picked good days make it easy to fool yourself.

## Who It's For
Anyone curious about what actually moves the needle on their own focus, sleep, energy, or mood — without accounts, cloud tracking, or statistical jargon.

## How It Works
1. **Ask**: Pick one of ten starter hunches or write your own question.
2. **Design**: Hunch builds a balanced, seeded random schedule (7, 14, or 21 days) of **Usual (A)** and **Test (B)** days, never more than 3 identical days in a row, with optional **washout rest days** between switches.
3. **Log**: Spend 10 seconds each evening tapping a rating (large 64px targets) and an optional note. Past days can be edited anytime; missing days are handled gracefully.
4. **Learn**: Once you have at least 4 logged days in each group, Hunch runs a **10,000-shuffle permutation test** and **5,000-resample bootstrap** in your browser and gives a plain-language verdict: *Too early*, *Not sure yet*, *Probably helps*, *Probably hurts*, or *No clear effect*.

## The Method in Plain Words
- **Permutation test (10,000 shuffles)**: Shuffles your A/B labels across your logged ratings to see how often chance alone would produce a difference as large as the one you observed (two-sided p-value).
- **Bootstrap 95% interval & "% sure"**: Resamples your Usual and Test days with replacement 5,000 times to estimate the plausible range of the effect and the share of resamples above zero.
- **Minimum data rule**: Fewer than 4 logged days in either group always returns *Too early*.
- **What would settle it**: Uses your current within-group variance to estimate how many extra days (7, 14, or 21) would be needed to reach ~80% power, and lets you extend the experiment with one click.

## Tech Stack
- **Frontend**: Vite, React 19, TypeScript, React Router, Zustand (`localStorage` persistence)
- **Testing**: Vitest (21 unit tests: 17 engine + 4 assistant), Playwright (3 E2E & 390px mobile layout tests)
- **Design**: Custom CSS tokens (`chalk`, `paper`, `ink`, `cobalt`, `coral`, `mint`), Bricolage Grotesque, Instrument Sans, DM Mono

## Running Locally
```bash
npm install
npm run dev
```

### Tests & Build
```bash
npm run typecheck
npm test          # Vitest unit tests
npm run build
npm run test:e2e  # Playwright E2E smoke tests
```

## AI Tools Used
- **Antigravity (Google DeepMind coding assistant)**: Used to scaffold the Vite + React + TypeScript app, implement the statistical engine, port the HTML/CSS design system, and write Vitest and Playwright tests.

## What Was Built During IdeaLab Hacks 2026
- Pure TypeScript n-of-1 experimental design and randomization-inference engine (`src/engine`)
- 4-step experiment wizard with live preview and seeded schedule re-rolling
- Mobile-first daily check-in with 64px rating buttons, editable history, and optional browser reminder
- Verdict & printable report view with permutation histogram, bootstrap range SVG, 7-day extension, and CSV/JSON/text export
- "How we know" transparency page, multi-experiment local manager, and a rule-based **Hunch Helper** Q&A widget (no AI, runs locally with live experiment context)
- Top-level `ErrorBoundary` and CSV formula-injection neutralization

## Limitations
- Self-tracked habit trials are unblinded, so expectation can influence ratings.
- Day-to-day carryover (e.g., poor sleep) can add noise; washout days help mitigate this.
- Short 14-day trials can detect medium-to-large shifts, not tiny effects.

## What We Learned & Future Work
- Treating *"Not sure yet"* as a first-class outcome makes personal tracking far more trustworthy.
- Future work: optional calendar `.ics` export for daily reminders, multi-outcome tracking, and paired-day block randomization.
