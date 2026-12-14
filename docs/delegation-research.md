# Human-centered AI delegation research

## Scope

OpenChronos investigates reducing total human management effort while preserving agency. Cognitive accessibility remains foundational. This agenda is a proposal, not a claim of novelty, clinical efficacy, or measured improvement.

## Resource allocation hypothesis

Compare fixed-effort polling and model inference against event-driven retrieval, indexed queries, cache freshness checks, deterministic rules, lightweight inference and selective escalation. Use synthetic data and simulated costs only initially. Never skip mandatory safety, authorization, freshness or deadline checks to save resources. Missing events require reconciliation; stale evidence must be marked; low confidence must trigger escalation or abstention.

## Economic objective

Define signed net human hours H = saved hours minus review, correction, training, maintenance and interruption hours. A candidate monetary diagnostic is V = vH - C - L, where v is a scenario-specific value per human hour, C is incremental compute/infrastructure cost and L is residual expected loss not already counted in H or C. Report H separately; human time has nonmonetary value. Optimize only among policies meeting predefined safety, accuracy, authorization and deadline constraints. Report sensitivity to uncertain parameters. This is a proposed connection to capacity-allocation economics, not a validated economic model.

## Benchmark design

Use identical seeded synthetic responsibility streams across policies, with unchanged records, conflicting sources, missing events, stale cache, deadline changes, revoked authorization and repeated failures. Compare deterministic-only, fixed polling/fixed inference, and adaptive policies. Hold tool access and authorization constant. Predefine success criteria and separate development scenarios from held-out cases. Record correctness, missed deadlines, human operations, review/correction time, interruptions, recovery, latency, model calls, input/output tokens, retrieval calls and estimated cost. Report energy only with measured or explicitly modeled energy data; tokens are not energy measurements. Include overhead of routing and verification. Report failures and negative results, not only aggregate savings.

## Research comparisons

Investigate prior work in workflow engines, agent orchestration, adaptive inference, model routing, event-driven systems, value of information and human-in-the-loop evaluation before claiming originality. Preserve source provenance and uncertainty. No live accounts, paid API calls or external execution are required for the first benchmark.

## Acceptance

An adaptive policy is useful only if it improves a measured resource or human-effort metric without violating mandatory constraints or hiding a material regression. The [first offline policy result](../benchmarks/delegation/README.md) and [architecture decision](delegation-architecture.md) are now reproducible on this review branch. They use an authored adapter and do not establish real inference efficiency, human benefit, clinical effects or semantic generalization.
