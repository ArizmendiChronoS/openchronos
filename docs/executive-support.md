# Proposed executive-support architecture

Status: research-stage design, not a production system.

```mermaid
flowchart TD
 A[Authorized sources] --> B[Acquisition and permissions]
 B --> C[Source-preserving context and responsibility state]
 C --> D[Bounded interpretation and reasoning]
 D --> E[Validation and proposed actions]
 E --> F[Decide / Review / Explore]
 F --> G[Human authorization: Execute / Reject / Revise]
 G --> H[Supported execution]
 H --> I[Verify outcome and record state]
 I --> C
```

## Core operations

Interpret, Remember, Connect, Prepare, Monitor, Recover and Discover. Keep a responsibility's source, deadline, dependencies and current state distinct from suggested actions. Distinguish factual uncertainty from the need for immediate intervention.

## Attention policy

Surface necessary decisions separately from optional review and opportunity discovery. Do not escalate an item merely because it is unresolved. Optional review can be skipped. Prioritize useful opportunities over promotions, unnecessary spending or engagement. Do not claim that a discount is beneficial without relevant context.

## Action policy

Prepare a concrete action, its destination, content, prerequisites and anticipated effects. The person can execute, reject or request revision. Real execution requires a supported integration, valid permission and appropriately scoped approval. Recheck state before execution, avoid duplicates, verify outcomes, and explicitly report failures or uncertainty. Completing an action is not necessarily completing its underlying responsibility. No real execution is implemented in the public preview.

## Initial research operating protocol

Use a bounded fictional information set in a conversation. Identify responsibilities and distinguish confirmed facts, conflicting evidence, uncertainties and waiting-on-others states. Present a short executive briefing with complete prepared actions, optional reviews and opportunities on request. Retain source references. Never claim access to unavailable sources or completion of unsupported actions. Compare time, cognitive effort, corrections, errors and control against a conventional workflow. The protocol may be implemented with different models or without AI where appropriate.

## Boundaries

Read-only acquisition before write-enabled connectors; least privilege, data minimization, revocable access, no secrets in public code. Keep deterministic state separate from probabilistic model suggestions. Live inference, secure storage and integrations need dedicated engineering and evaluation. The project is not a medical device or a clinically validated intervention.
