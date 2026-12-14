# OpenChronos

**Give people their time back.**

[Executive support research preview](https://arizmendichronos.github.io/openchronos/research-preview.html) | [Original time visualization experiment](https://arizmendichronos.github.io/openchronos/) | [Architecture](docs/executive-support.md) | [Research foundation](docs/research-foundation.md) | [Roadmap](ROADMAP.md) | [Contributing](CONTRIBUTING.md)

OpenChronos is an independent, open-source research and engineering initiative exploring human-centered AI delegation and automation. Its purpose is to reduce the cognitive, temporal and administrative work of managing responsibilities while preserving human authority and choice. Cognitive accessibility and external executive-function support remain foundational.

The research also investigates the computational cost of delegation: when to use deterministic operations, cached evidence, lightweight models or deeper reasoning, and when not to run at all. See the [delegation research agenda](docs/delegation-research.md).

## Try the local notebook

Capture a rough note, see one next action and save where you left off. The [local pilot](docs/local-pilot.md) runs on your Mac with a private notebook folder and zero model calls.

OpenChronos is the individual-scale experiment in **The Economics of Unlocked Capacity**. The test is whether support frees time and attention after accounting for checking, correction and upkeep. Businesses, industries, cities and economies pose related questions about their own bottlenecks, costs and outcomes. Each scale requires its own evidence.

## The idea

Instead of asking people to administer another productivity system, explore whether software can interpret information, preserve context, prepare decisions, monitor changes, support recovery, and discover useful opportunities. The person remains the decision-maker.

- **Decide:** present necessary decisions and prepare concrete actions.
- **Review:** optionally inspect correspondence and activity without making every item a new obligation.
- **Explore:** discover useful connections aligned with the person's goals, without pressure to act.
- **Execute / Reject / Revise:** clearly present proposed actions and their consequences; require appropriate authorization, verify outcomes, and preserve an audit trail.

The proposed system is AI-assisted but model-independent. Deterministic components should retain verified facts, source references, responsibility state and permissions. AI assistance should be bounded by those records, not trusted as a source of truth.

## What exists publicly

This repository includes an early, dependency-free time visualization and responsibility management prototype, reusable date and import utilities, local planning, a manual synthetic AI exchange, mock-tested server-side adapter, and regression tests. The new executive-support research preview demonstrates the intended interaction using authored fictional scenarios. It is not a live AI agent, an account integration, or an execution service.

Additional experimental work is under review for future publication. The complete internal research archive is not part of this release.

See [historical implementation notes](docs/legacy-prototype.md) and [validation checklist](docs/validation.md) for existing code and test instructions. The earlier public test results are historical; the new preview has not undergone an independent browser or accessibility audit.

## Research question

Can external support reduce the total cognitive work of handling responsibilities, including the work created by the support system itself? This is a hypothesis, not a demonstrated treatment or clinical benefit.

## Reproducible offline delegation experiment

The [architecture decision](docs/delegation-architecture.md) selects a deterministic source/state core with replaceable, bounded semantic assistance. Run `node scripts/test.cjs` for dependency-free checks, `node benchmarks/delegation/run.cjs` for the frozen synthetic policy comparison, or `node examples/delegation-briefing.cjs` for one fictional prepared decision.

The [offline benchmark](benchmarks/delegation/README.md) compares deterministic-only, fixed authored-adapter and adaptive rules/cache policies. It measures local software behavior; no live model, account action, measured user benefit or clinical outcome is established. PR #2 separately reviews the synthetic action lifecycle and revocation boundary.

## Participation and privacy

Use fictional examples only. Do not provide credentials, real personal records, sensitive financial or health information, or identifying details in public issues or in the preview. No real account access, payment processing, or external action is enabled. Contributions and constructive usability feedback are welcome.

Founder and maintainer: [ArizmendiChronoS](https://github.com/ArizmendiChronoS). Development and research synthesis have been AI-assisted. See [research foundation](docs/research-foundation.md) for limitations.

Apache-2.0. See [LICENSE](LICENSE).
