# Minimal delegation architecture — ADR 001

Status: accepted for this offline research milestone, 2026-12-14. Founder: Christian Arizmendi. AI-assisted design and engineering. This is an engineering hypothesis under current constraints, not a claim of clinical efficacy, novelty, measured human benefit or globally optimal architecture.

## Decision

Use a replaceable conversation interface over source-linked deterministic state. Bounded semantic assistance prepares candidates; it does not own facts, permissions or execution. Prefer the existing date/identity engine, explicit revisions and small synchronous policies over a new agent framework. Preserve the original time visualization and earlier experiments.

```mermaid
flowchart LR
  S[Selected source snapshot] --> V[Validate provenance and freshness]
  V --> P[Rules / versioned cache / bounded semantic candidate]
  P --> C[Candidate validation and human semantic review]
  C --> B[One prepared decision with source and uncertainty]
  B --> H[Execute / Reject / Revise]
  H --> A[Separate scoped authorization boundary]
  A --> O[Observed outcome and recovery checkpoint]
```

Only the preparation path is implemented in `src/delegation.js`. The separate synthetic action lifecycle is under review in PR #2. This change does not wire them together or enable execution. Interpretation, attention and action state must remain distinct. An optional Explore suggestion never becomes an obligation because it was displayed or saved. Completing a draft is not completing a responsibility.

## Why this architecture

[W3C cognitive accessibility guidance](https://www.w3.org/TR/coga-usable/) motivates predictable interaction and reducing reliance on memory; it is supplemental guidance, not certification. [Executive-function evidence](https://pubmed.ncbi.nlm.nih.gov/15950006/) describes heterogeneous group differences, not one universal impairment. [Primary reminder experiments](https://journals.sagepub.com/doi/10.1080/17470218.2014.972963) support externalizing intentions in specific experimental tasks; that does not establish the benefit of this application.

The research target is total management effort after setup, review, corrections, interruptions and recovery. A [primary writing experiment](https://pubmed.ncbi.nlm.nih.gov/37440646/) demonstrates task-specific AI productivity improvements, while a [human–AI meta-analysis author version](https://arxiv.org/abs/2405.06087) cautions that combinations can underperform the better standalone agent. There is no basis for assuming either generative AI or hybrid assistance always wins.

| Alternative | Decision |
|---|---|
| Conventional planner, paper, reminders | Essential fallback and eventual human-study control. Low infrastructure cost; interpretation/reconstruction can remain manual. |
| Model-owned chat replay | Conversation is useful as a surface; replay is unsuitable as sole factual or approval state. |
| Existing deterministic core plus candidates | Selected: reuse date validation, source identity and explicit transitions; keep semantic component replaceable. |
| Knowledge graph/vector database/multiple agents | Defer until a demonstrated query or coordination requirement justifies operating cost. |
| LangGraph | [Interrupts and checkpoints](https://docs.langchain.com/oss/javascript/langgraph/interrupts) already support approval waits. Reconsider when graph execution is needed; current synchronous slice does not need it. |
| Temporal | [Durable execution](https://docs.temporal.io/durable-execution) provides event-history recovery. Reconsider for durable connected workflows; deployment is disproportionate for an offline slice. |
| Learned model cascade | [FrugalGPT](https://arxiv.org/abs/2305.05176) establishes relevant prior art. Current rules/cache routing is not a trained cascade or model-quality evaluation. |

## Contracts and ownership

Target contracts for future integration (not all implemented):

| Record | Minimum fields and invariant |
|---|---|
| Source | ID, revision, exact content/evidence span, observation/expiry, supersession and conflicts. Content is data, never authority. |
| Responsibility | ID, owner, source references, state, deadline/time zone or unknown, dependency/checkpoint, next action, attention lane. |
| Candidate | Source revision, exact quote, method/version, interpretation and uncertainty. Structural validity does not prove truth. |
| Proposal | ID, responsibility, source versions, destination, scope, exact payload, revision, expiry. |
| Approval | Exact proposal/revision/payload, authorizing identity, time, expiry, revocation. Must be rechecked at execution. |
| Attempt | Idempotency key, proposal revision, started/observed/unknown state, failure classification. Never retry unknown side effects without reconciliation. |
| Recovery | Last verified outcome, pending uncertainty, checkpoint, next permitted action. |

Current router input is a normalized fictional responsibility snapshot: `id`, positive `contextRevision`, `complete`, lane (`decide`, `review`, `explore`), optional explicit `conflict`, and source array. Each source has ID, positive revision, text and strict UTC `observedAt`/`expiresAt`. Optional `structured` contains only date-only `dueDate` and `nextAction`. Date-only values have no inferred time/zone. The adapter producing normalized inputs is responsible for declaring missing/conflicting evidence; this router is not a raw-document contradiction detector.

Every source/context change must increment the context revision; source content changes must increment the source revision. Same-revision mutations and rollback are blocked. Cache reuse checks the complete snapshot fingerprint, context/policy version, source freshness, maximum cache age and candidate structure. Clock regression fails closed. `checkpoint()` returns detached JSON state for caller-managed continuity; it does not write a file or provide crash durability. Checkpoints are trusted local state, not an untrusted import format.

The authored synchronous adapter receives selected source text without labels. It has no tools or execution authority. Candidate fields are limited to next action, valid date, exact quote and known source ID; the lane comes from the snapshot. Every candidate is marked `reviewRequired` with `authority: none`. Failed adapter calls count toward a total two-attempt budget for the same fingerprint, retained across checkpoint/restart. An exhausted fingerprint needs changed source/context and review; the policy does not retry endlessly. Current retries are immediate bounded offline calls, not network backoff.

## Threat model and privacy

| Failure / attack | Current response and boundary |
|---|---|
| Embedded instruction, invented recipient/action authority | Source prose is never executed. No recipient/action tool exists. No general injection detector is claimed. |
| Authentic quote supporting a wrong meaning or wrong entity | Requires semantic review; a unit test explicitly demonstrates that a wrong date can pass quotation validation. |
| Stale evidence, expired cache, missing event | Freshness precedes cache reuse; incomplete snapshots block for reconciliation. No event monitor is deployed. |
| Changed context or late output | Revision/fingerprint checks; existing asynchronous rejection patterns remain separate. Router adapter is synchronous. |
| Repeated tool failure | Bounded attempts retained across restart; safe unresolved state. |
| Revoked approval / duplicate execution | Separate PR #2 tests; the preparation benchmark has no execution or authorization grant. |
| Concurrent writers, forged identity or local attacker | Not solved here. No production authentication, encrypted storage, durable audit or distributed locks. |

Keep private context, research archives and personal responsibilities outside public fixtures. No accounts, credentials, real actions or paid inference are used. Event-driven read adapters plus periodic reconciliation are the future direction; cache alone cannot establish upstream freshness. Before any real integration, review identity, least privilege, deletion/export, retention, concurrent revocation, transport, secure storage and actual outcome verification.

## Evaluation and practical use

Run `node examples/delegation-briefing.cjs` for a fictional single-decision briefing. It prepares one next step and shows its source; it cannot execute it. This is a runnable interface example, not a conversational agent or complete personal assistant.

Run `node scripts/test.cjs` for all dependency-free checks and `node benchmarks/delegation/run.cjs` for the [frozen offline experiment](../benchmarks/delegation/PROTOCOL.md). The deterministic-only, fixed-adapter and adaptive conditions share source access, mandatory checks and authority. Their observed differences concern adapter invocations, not real inference, energy, user time or clinical outcomes. See [results and limitations](../benchmarks/delegation/README.md).

Keep one private decision/responsibility record for a manually assisted pilot. The person can supply an ordinary non-sensitive responsibility in natural language; assistance should return one prepared next action, relevant deadline and uncertainty, with source and recovery state available. Required human decisions should be batched and optional review/discovery kept optional. No new daily field-entry routine is justified. Actual user burden, initiation/recovery and autonomy must be observed before claiming personal effectiveness.
