# MVP validation checklist

Use fictional data only; do not share personal information, screenshots containing identifiable information, or health or financial records.

## Automated checks

Run the dependency-free suites on a supported Node.js version (Node 22 or newer recommended):

- `node tests/engine.test.js`
- `node tests/planner.test.js`
- `node tests/views-imports.test.js`
- `node tests/ai-demo.test.js`
- `node tests/ui-contract.test.js`

Development runtime results: 50 engine/provider test cases and one simulated DOM interaction scenario passed. The provider used mock responses and a simulated timeout signal. The DOM scenario is not a real browser test.

## Optional browser smoke test

Install Playwright locally (`npm install --no-save --package-lock=false playwright`, then `npx playwright install chromium`). Start `python3 -m http.server 8000 --bind 127.0.0.1` from the repository root in a separate terminal. Run `node tests/browser-smoke.cjs`. This test is authored but has not yet been executed in a real browser.

## Manual acceptance checks

- [ ] iPhone Safari: load fictional examples, complete and restore an item, reload, and switch time views.
- [ ] Desktop browser: test keyboard navigation, visible focus and zoom to 200%; check for clipping or inaccessible controls.
- [ ] Screen reader: test the headings, labels, buttons, status messages and text alternative for each visual view.
- [ ] Validate local storage behavior in normal and restricted browser modes.
- [ ] Compare countdown, linear and ring displays for comprehension and perceived overload.
- [ ] Record browser/version, date, result, and reproducible fictional steps for any failure.

## Feedback

Ask consenting testers which view was clearest, whether they could identify the next responsibility, and what confused them. Participation is optional; avoid collecting personal or medical details. Report actual outcomes, not assumed benefits. This is usability feedback, not clinical research.

## Release gate

Resolve critical functional or accessibility issues, record actual test outcomes and obtain maintainer approval before tagging a first public preview release. A successful static deployment is not equivalent to a validated release.

## Offline policy comparison

`node scripts/test.cjs` runs every dependency-free suite on this branch. `node tests/delegation.test.js` checks preparation boundaries and the frozen benchmark. `node benchmarks/delegation/run.cjs` prints per-step outputs, source bytes, local timings and explicit human-time assumptions. It makes no model calls. See [protocol](../benchmarks/delegation/PROTOCOL.md) for definitions and limits. Browser/assistive-technology checks remain separate.
