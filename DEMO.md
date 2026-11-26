# Hunch — 2:30 Demo Video Script

## 0:00 – 0:25 | The Hunch (Hook & Problem)
- **Visual**: Open on Hunch landing page (`/`). Scroll slightly to show the hero and 14-day schedule card.
- **Narration**: "Have you ever tried a new habit — like keeping your phone away for the first hour of the morning — and wondered if it actually helped, or if you just had a good week? Habit apps count streaks, not truth. Hunch turns any personal hunch into a fair, two-week n-of-1 experiment right in your browser. No sign-up, no server, no AI hype."

## 0:25 – 0:55 | Designing the Experiment (Wizard)
- **Visual**: Click **"Phone-free first hour"** chip under *Ten hunches to start with* -> lands on `/wizard` prefilled. Step through Steps 1–4, click **"Shuffle again"** on Step 4 to show the animated day-flip schedule, toggle washout rest days, and click **"Start experiment"**.
- **Narration**: "Pick a starter hunch or write your own. Choose what you'll do on test days versus usual days, pick a 1-to-5 rating, and Hunch generates a balanced random schedule — never more than three identical days in a row, with optional rest days between switches so yesterday's habit wears off. If you want a fresh roll, hit Shuffle again."

## 0:55 – 1:25 | 10-Second Daily Check-in
- **Visual**: Resize or show mobile-first Check-in screen (`/checkin/:id`). Tap a 64px rating button, type `"Slept badly"` in the note, click **"Save today's check-in"**, and tap a previous dot to show editing past days.
- **Narration**: "Each evening takes ten seconds. Hunch tells you whether today was a usual day, a test day, or a rest day. Tap your rating, add an optional note, and save. Everything stays in your browser's localStorage."

## 1:25 – 2:00 | The Verdict & Working
- **Visual**: Open the 14-day finished demo result (`/verdict/demo-phone-free`). Highlight the *"Probably helps"* verdict, *"78% sure"* stamp, the 10,000-shuffle histogram, the 95% plausible range SVG, and the **"The numbers"** sidebar.
- **Narration**: "Once you have at least four logged days in each group, Hunch runs 10,000 label shuffles and 5,000 bootstrap resamples locally. You get a plain-language verdict, the exact difference, the plausible range, and the full working — plus one-click CSV, JSON, and printable reports."

## 2:00 – 2:30 | "Not Sure" Is an Answer
- **Visual**: Point to **"What would settle it"** + **"Extend by 7 days"**, click **"How we know"** (`/how-we-know`), and end on the disclaimer *"Not medical advice. Results describe your own data only."*
- **Narration**: "Most importantly, 'Not sure yet' is a first-class answer. If your data is too noisy or too short, Hunch tells you honestly and estimates how many more days would settle it. That's Hunch — honest personal science, in your browser."
