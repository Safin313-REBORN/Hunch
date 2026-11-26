# Hunch — Devpost Submission

## Title
**Hunch — Fair personal experiments with honest verdicts**

## Tagline
Turn a habit hunch into a randomized n-of-1 trial in your browser and get an honest, plain-language verdict — including when the answer is "not sure yet."

## Inspiration (Problem)
Every week we try new routines — cutting off coffee at noon, keeping our phone out of reach in the morning, walking after lunch — and decide whether they "work" based on memory and gut feel. Mood swings, weekday patterns, and confirmation bias easily fool us. Most habit trackers either just count streaks or overclaim causality with "AI insights."

## What It Does (Solution)
Hunch brings clinical n-of-1 trial design to everyday habits, running 100% client-side with zero accounts or servers:
- **Fair Schedule Generator**: Splits 7, 14, or 21 days evenly between Usual (A) and Test (B) using a seeded PRNG (`mulberry32`), capping identical streaks at 3 days and optionally inserting washout rest days between switches.
- **10-Second Evening Check-in**: Mobile-first daily logger with 64px tap targets, optional notes, and clickable progress dots to edit past days.
- **Honest Statistical Engine**: Runs a 10,000-shuffle permutation test and 5,000-resample bootstrap in milliseconds, enforcing a minimum of 4 logged days per group before showing a verdict (*Too early*, *Not sure yet*, *Probably helps*, *Probably hurts*, *No clear effect*).
- **Power & Extension**: Explains wide intervals, estimates how many more days would settle the question, and extends the schedule by 7 balanced days in one click.
- **Transparent & Portable**: Links every verdict to a *How we know* page, and exports printable reports, plain-text summaries, CSV, and JSON.

## How We Built It (Tech Stack)
- Vite + React + TypeScript
- React Router + Zustand (`localStorage` persistence)
- Pure TypeScript statistical engine (`src/engine`)
- Vitest (17 unit tests) + Playwright (E2E & 390px mobile responsiveness tests)
- Hand-crafted editorial design system (Bricolage Grotesque, Instrument Sans, DM Mono)

## Challenges We Ran Into
Designing a washout-aware schedule generator that simultaneously guarantees A/B balance within ±1, caps consecutive identical days at 3, and places a rest day at every transition across 7, 14, and 21-day durations required switching from naive random sampling to balanced block partitioning.

## Accomplishments That We're Proud Of
- Making *"Not sure yet"* a first-class, visually celebrated outcome rather than hiding uncertainty.
- Running 10,000 permutation shuffles and 5,000 bootstrap resamples instantaneously on-device with zero backend.
- Achieving full keyboard accessibility, `prefers-reduced-motion` support, and zero horizontal overflow at 390px mobile width.

## What We Learned
Good experimental design (randomization + washout + minimum sample rules) matters more than fancy charts. When users see the 10,000-shuffle null distribution, they immediately grasp why a 0.2-point difference over 6 days isn't proof.

## What's Next for Hunch
- `.ics` calendar export for daily check-in reminders
- Optional paired-week randomization for strong weekday effects
- Shareable read-only report links encoded in the URL hash (still zero-server)
