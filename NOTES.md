# Design & Implementation Notes

Deviations and adaptations from the static `design/*.dc.html` mockups:

1. **Responsive Fluidity**: `Wizard.dc.html` and `Verdict.dc.html` used fixed `1440px` widths (`width:1440px;height:900px`) for static previewing. In the React app, these use `min-height: 100vh` and responsive CSS grids that collapse cleanly down to `390px` mobile viewports with zero horizontal overflow.
2. **Real Computed Numbers**: All sample numbers (`0.6 points higher`, `78% sure`, histogram bar heights, SVG interval coordinates, and group counts) are replaced by live outputs from `src/engine/analysis.ts`.
3. **Interactive Controls**:
   - Landing page's *"Ten hunches"* chips are real `<button>` elements that prefill the Wizard draft and navigate to `/wizard`.
   - Wizard's duration options (7/14/21) and step navigation are real `<button>` elements with `aria-pressed` / `aria-current` attributes.
   - Check-in's progress dots are interactive `<button>` elements allowing users to log or edit any past day.
   - Verdict's *"Extend by 7 days"* appends 7 balanced random days to the active experiment, and *"Share report"* provides print, clipboard summary copy, CSV, and JSON export.
4. **Additional Routes**: Added `/experiments` (multi-experiment list and delete with confirmation) and `/how-we-know` (plain-language methodology, formulas, and limitations).
