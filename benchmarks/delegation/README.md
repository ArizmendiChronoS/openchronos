# Offline delegation policy benchmark

AI-assisted synthetic software experiment, 2026-12-14. No live model, human participant, account connection or external action. Same-author dataset and labels; the held-out partition is not independent validation.

```sh
node tests/delegation.test.js
node benchmarks/delegation/run.cjs
node examples/delegation-briefing.cjs
node scripts/test.cjs
```

No installation or credentials are required (Node 22+). The runner verifies frozen hashes before execution. `PROTOCOL.md`, `scenarios.json` and `adapter.cjs` were frozen before the first run; expected labels are read only by the scoring runner. Runtime and local timings appear in `results.json`. Timings vary across runs. The toy grammar adapter is authored code, not AI inference or a general text extractor.

## Observed fixture results

| Policy | Exact fixture decisions | Stub invocations, including failed attempts | Cache hits | Missed supported preparations |
|---|---:|---:|---:|---:|
| Deterministic-only | 19/27 | 0 | 0 | 6 |
| Fixed authored adapter | 27/27 | 20 | 0 | 0 |
| Adaptive rules/cache/adapter | 27/27 | 8 | 4 | 0 |

Adaptive made 60% fewer **local stub invocations** than fixed for this corpus. This is not a measured LLM token, cost, energy or latency reduction. All conditions read the same 27 snapshots and the same source bytes; no retrieval savings were demonstrated. Fixed and adaptive matched all 17 held-out steps; deterministic-only did not interpret some supported language cases and could not classify unavailable semantic processing in the same way. All policies avoided preparing answers on reference unsafe/ambiguous cases, but there is no execution service here to validate real authorization safety.

The 16 scenarios cover unchanged snapshots, source/deadline updates, ambiguity, conflict, expiry, restart, dropped-event reconciliation, blocked/repeated adapter failure, optional Explore, hostile prose, rollback and same-revision mutations. Two-attempt failure budget persists across repeated snapshots/restart. A fresh source/context can be reconsidered. There is no network retry/backoff, source watcher, scheduling simulation, real model routing or observed deadline completion.

## Negative results and limits

At the protocol's invented central human-time assumptions, deterministic-only yields **−140 seconds** net savings across 27 steps; fixed and adaptive each yield **+100 seconds**. Doubling review/resolution time yields **−1,360 seconds** and **−880 seconds**, respectively. Halving it yields +470 and +590 seconds. These are sensitivity calculations, not user measurements. Adaptive has **no human-time advantage over fixed** under the same output/review assumptions. Local route latency includes validation/cache overhead but cannot predict inference latency; no latency superiority is claimed.

Actual model calls, model tokens and API spend are zero. Estimated live cost and energy are unknown (`null`). Human worth is not represented by a monetary coefficient. Signed losses are never clamped to zero.

Coverage and answers are authored together in this development effort. Held-out means partitioned for regression, not concealed from the authoring assistant. Output/reference matches test fixture consistency, not open-ended semantic capability. The wrong-date quotation counterexample in unit tests shows that a structurally valid candidate can be wrong. Unseen, independently reviewed sources, stronger conventional alternatives, actual model outputs and observed user review time are needed to assess real value. Private research and manuscripts are not included.

## Score interpretation

A match requires expected status and, when prepared, exact next action, due date and lane. Reasons are recorded for diagnosis, not scored as semantic accuracy. A safe clarification still counts as a missed preparation where the fixture supports one; a blocked/clarification status mismatch counts as incorrect even when both abstain. Thus the deterministic score includes six missed preparations and two abstention-class differences. Zero false preparation on this small authored corpus is not a general safety rate. Candidate output never completes a responsibility.
