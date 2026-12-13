# Roadmap

The priority is to validate a useful cognitive accessibility experience, not maximize features or commit count.

## 0.1 — Validate the core experience

- [x] Publish a dependency-free local prototype.
- [x] Deploy a hosted prototype through GitHub Pages (deployment confirmed; independent browser testing pending).
- [ ] Test add, completion, restoration, persistence and date boundaries.
- [ ] Test keyboard navigation, screen readers and mobile layout.
- [ ] Compare countdown, linear timeline and circular time visualization.
- [ ] Document feedback and release a tested version.

## 0.2 — Reusable time and responsibility engine

- Separate calendar calculations from presentation.
- Add automated tests and accessible alternative views.
- Define a normalized responsibility model with due dates, source provenance, status and user corrections.
- Implement privacy-conscious local import/export using synthetic examples.

## 0.3 — Multi-source integration proof of concept

- Establish a source adapter interface and permission boundaries.
- Demonstrate normalization and deduplication using synthetic calendar, reminder and document data.
- Preserve source references, distinguish uncertainty and allow corrections.
- Design revocable permissions before connecting real accounts.

## 0.4 — Optional AI-assisted planning

- Evaluate AI summarization, task extraction and prioritization against synthetic test cases.
- Ground recommendations in source records and expose uncertainty.
- Obtain explicit consent before transmitting information to external AI services.
- Require user review before consequential external actions.
- Keep a usable non-AI mode.

## Future exploration

- Permission-based calendar, reminder, email and document integrations.
- Optional financial due-date integration without handling banking credentials.
- iOS and watchOS companion experiences, subject to platform limitations.
- Reusable open-source libraries for cognitive accessibility.

These are proposed milestones, not claims of implemented features or guaranteed dates. Prioritize real usability, privacy and genuine maintenance.
