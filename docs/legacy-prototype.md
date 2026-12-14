# Historical time visualization prototype

**Make time and responsibilities understandable.**

[Try the early prototype](https://arizmendichronos.github.io/openchronos/) | [Roadmap](ROADMAP.md) | [Contributing](CONTRIBUTING.md) | [Validation checklist](docs/validation.md) | [Changelog](CHANGELOG.md)

## The problem

Managing everyday responsibilities increasingly means navigating disconnected calendars, reminders, email, documents, bills and productivity tools. For people experiencing executive-function difficulties or time blindness, the effort required to gather, interpret, prioritize and act on this information can contribute to executive overload. The tools intended to help can themselves become another responsibility.

## Our mission

OpenChronos is an open-source cognitive accessibility initiative exploring how technology can reduce that burden and support executive functioning. Rather than expecting people to adapt to conventional productivity systems, the project aims to make information and time more understandable through adaptive, low-overload interfaces.

## Long-term vision

Develop a unified, privacy-first system that brings information from multiple authorized sources into a common representation. An optional AI reasoning layer would help summarize obligations, identify deadlines and potential conflicts, break tasks into manageable steps, and suggest priorities grounded in the underlying information.

Users should be able to review sources, correct errors, control permissions and approve consequential actions. AI is intended to support human decision-making, not replace it.

The project also aims to develop reusable open-source components for time visualization, normalized responsibility data, accessible interfaces and AI-assisted planning, allowing other developers to build upon the work. Potential future platforms include web, iOS and watchOS, subject to platform constraints.

## Current prototype

- Add a responsibility with a due date.
- See the nearest pending deadline as a countdown and visual urgency bar.
- Expand the list of pending tasks when needed.
- Complete and restore responsibilities.
- Store entries locally in the browser when storage is available.
- Group deadlines into overdue, today, next 7 days, 8–30 days and later.
- Load fictional calendar, reminder and document records into one view with source labels.
- Choose a local focus plan containing one, two or three responsibilities, with a deadline-based explanation.
- Explore the next 30 days as a linear or circular timeline, with an equivalent day selector and text list.
- Preview and confirm bounded fictional JSON imports from calendar, reminder, document and bill sources; conflicting records are rejected.
- Experiment with AI planning by manually copying a fictional-data prompt and reviewing a validated JSON response. No automatic transmission or external actions occur.

## Try it

Open the [hosted prototype](https://arizmendichronos.github.io/openchronos/) or download the repository and open `index.html` in a modern browser. No build step or external service is required. For more reliable local storage during development, serve the directory using `python3 -m http.server 8000` and open http://localhost:8000.

Use fictional examples only. Browser storage is not encrypted and may be cleared. Live calendar, email, financial, document and automated AI integrations are planned, not implemented. The optional manual AI experiment includes only the generated fictional examples.

## Reusable engine and tests

`src/engine.js` provides validated date-only calculations, time horizons, source-aware responsibility normalization, exact-source deduplication and conflict detection. The application uses this engine. It deliberately does not silently merge records from distinct sources.

Run the regression suite with `node tests/engine.test.js` (no package installation required). All 15 engine test cases passed when executed against the engine functions in a JavaScript runtime during development. `src/planner.js` adds a local deadline-based focus plan and a manual example-only AI exchange with reference validation. Run `node tests/planner.test.js` to reproduce its 14 test cases, which passed in a JavaScript runtime during development. The tests validate response structure and source linkage, not the factual quality of AI-generated suggestions. Browser and assistive-technology tests remain pending.

## Visualization, import and server-side experiments

- `src/views.js` supplies reusable 30-day timeline and circular coordinates.
- `src/imports.js` accepts version 1 fictional JSON bundles. A bundle requires `version: 1`, `fictional: true`, and `records` (1–100 entries with `kind`, `sourceId`, `title`, `dueDate` and optional `status`). Supported kinds: calendar, reminder, document, bill. The interface requires preview and confirmation. Imported records are excluded from AI exchange.
- `server/ai-demo.js` is an optional server-side Responses API adapter for a fixed synthetic dataset. It is not hosted, is not called by GitHub Pages, and does not accept user records. See [AI architecture and security](docs/ai-architecture.md).

Run `node tests/views-imports.test.js` and `node tests/ai-demo.test.js` in addition to the existing two suites. All 50 test cases passed in a JavaScript test runtime using the published modules, with mock network responses and a mocked timeout signal for the backend suite. No live AI request, network timeout test or browser accessibility audit has been performed.

## Mobile and release validation

The interface now uses progressive disclosure, larger touch targets, visible focus styles and safeguards for unreadable browser storage. Run `node tests/ui-contract.test.js` for a simulated DOM interaction scenario. The scenario passed in the development runtime alongside the 50 core test cases. A separate Playwright mobile Chromium test has been authored but not yet run. See [validation checklist](docs/validation.md) for reproducible instructions and the [unreleased changelog](CHANGELOG.md).

## Historical development status

Early experimental prototype; not a stable release, clinically validated intervention or claim of accessibility compliance. Functional testing, accessibility evaluation and genuine usability feedback are next priorities. See the [roadmap](ROADMAP.md) and [first development issue](https://github.com/ArizmendiChronoS/openchronos/issues/1).

## Open-source participation

Contributions and constructive feedback are welcome. Use synthetic examples and never publish personal information, credentials or sensitive records in issues or pull requests. See [CONTRIBUTING.md](CONTRIBUTING.md) and [AGENTS.md](AGENTS.md).

## License

Apache-2.0. See [LICENSE](LICENSE).
