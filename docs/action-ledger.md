# Synthetic action lifecycle experiment

A small deterministic, in-memory reference implementation of the proposed action policy. Run `node tests/action-ledger.test.js`. It binds authorization to a proposal revision, rejects duplicate starts and distinguishes a recorded simulation outcome from responsibility completion. It does not send messages or execute external actions. It is not yet wired into the preview. Authorization here is a state transition, not identity authentication; there is no durable audit trail, concurrency control, cancellation of started work, or real outcome verification. Do not use for real actions. Future work should test integration, durable state and authenticated authorization before considering any real execution.

## Revocation and reproduction

`revoke(id, revision)` blocks an authorized action before simulation starts. That grant cannot be reused. Once simulation has started, revocation records `authorizationRevoked: true` while preserving the in-flight state; the observed result must still be recorded. It cannot promise cancellation or reverse a side effect. Unknown results remain unknown and cannot be retried through this ledger. There is no real execution here.

Run `node tests/action-ledger.test.js` for 18 lifecycle cases, or `node scripts/test.cjs` for every dependency-free repository suite. CI runs the same command on Node 22 and 24. Tests use fictional data and mock provider transport; no credentials or live inference are needed. The ledger remains in memory and has no authentication, time expiry, source synchronization, durable audit log or distributed lock. Calls are synchronous inside one process; a real connector must recheck revocation at its own execution boundary.
