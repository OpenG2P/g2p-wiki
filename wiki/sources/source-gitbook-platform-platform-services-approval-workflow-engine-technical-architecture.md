---
title: 'Approval Workflow Engine: Technical Architecture'
type: source
slug: >-
  source-gitbook-platform-platform-services-approval-workflow-engine-technical-architecture
sources:
  - >-
    gitbook/platform/platform-services/approval-workflow-engine/technical-architecture.md
related: []
tags:
  - approval-workflow-engine
  - architecture
  - webhooks
  - state-machine
  - scalability
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 7c6916b077500985ffa23c5007850a3eadf9545730179f99f838dcd3fca7a438
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/approval-workflow-engine/technical-architecture
---
## Origin

GitBook page at `platform/platform-services/approval-workflow-engine/technical-architecture.md` in the OpenG2P documentation repository.

## Summary

This document explains the non-obvious design choices behind the Approval Workflow Engine (AWE): why approvals are centralised in a dedicated service rather than per-module, why callers are policy-agnostic, why Camunda/Flowable were rejected in favour of a purpose-built Python service, and why a DB-as-queue pattern replaces Redis or Kafka for webhook delivery. The engine is deployed one instance per caller module (not multi-tenant) to achieve clean blast-radius isolation and independent scaling. Webhooks are push-based with at-least-once delivery semantics, deduplicated by callers on `event_id`. Approver resolution is cached per-request lifecycle (not across requests) to avoid Keycloak staleness.

## Key claims

- AWE centralises approval logic shared by Registry, PBMS, and future modules; each caller module only provides a `policy_key` and `context`.
- A policy with zero stages or all-skipped stages causes AWE to instantly flip a request to `approved` and fire the webhook — the caller's code path is identical whether approvals are needed or not.
- Camunda and Flowable were explicitly rejected: "pure approval needs — one artifact, N sequential stages of human sign-off — don't justify a JVM engine, a BPMN modeler, or a second persistence runtime alongside our Python stack."
- Webhook delivery uses a Postgres table (`webhook_delivery`) with `SKIP LOCKED` for multi-replica dispatch; no Redis or Kafka is required at current volumes (thousands per day, not per second).
- One AWE deployment per caller module is the accepted pattern; shared multi-tenant AWE was rejected due to schema cross-cutting concerns, blast-radius, and contention.
- The engine state machine is decision-count based, not task-status based; stage evaluation modes are `all`, `any-n`, `quorum`, and `percentage`.
- `POST /requests` is idempotent via an `Idempotency-Key` header.
- Webhook ordering is not guaranteed across delivery attempts; callers must use `occurred_at` on the webhook body to sequence events for a given `request_id`.
- Approver resolution is cached by `(rule_id, context_hash)` within a single request's lifecycle; there is no cross-request cache in v1.
- Every state transition appends to `approval_event` (append-only); webhook outcomes are in `webhook_delivery`; structured logs pair with OpenG2P's Audit Manager.
- HPA defaults to 2–8 pods; no leader election is required because DB-as-queue handles concurrent dispatch safely.

## Terminology introduced

- **AWE** — Approval Workflow Engine; the dedicated centralised approval service.
- **policy_key** — the opaque identifier callers pass to AWE to select the applicable approval policy; callers are policy-agnostic.
- **stage mode** — controls how many approver decisions are required to pass a stage; values: `all`, `any-n`, `quorum`, `percentage`.
- **`skip_if`** — per-stage expression evaluated at advance time; if truthy, the stage is skipped automatically.
- **`on_empty`** — per-stage setting controlling behaviour when a stage resolves to zero approvers; values: `skip` (auto-advance) or `block` (reject the request).
- **`event_id`** — unique identifier on webhook event bodies used by callers for deduplication.
- **`Idempotency-Key`** — HTTP header on `POST /requests` that makes request creation idempotent.
- **DB-as-queue** — pattern where `webhook_delivery` rows with `SELECT … FOR UPDATE SKIP LOCKED` replace a dedicated message broker.
- **approval_event** — append-only audit table recording every state transition.
- **webhook_delivery** — table tracking every outbound webhook attempt, its status, last HTTP status code, last error, and retry schedule.

## Cross-references

- Approval Workflow Engine (the AWE service itself, of which this is the architecture document)
- Registry (named as a caller that uses AWE for change-request sign-off)
- PBMS (named as a caller that uses AWE for disbursement sign-off)
- Keycloak (external IdP; AWE calls its admin API to resolve approver group memberships)
- Audit Manager (OpenG2P platform service; pairs with AWE's structured logs for forensic retention)
- Istio (named as the ingress/load-balancer layer in the scalability diagram)
- Postgres (the sole data store for AWE; used for both relational state and as a delivery queue)

## Notes for synthesis

- The document states v1 has no cross-request approver-resolution cache; entity/concept pages should note this as a known limitation, not an oversight.
- The per-module deployment model means approvers who work across modules see separate task inboxes — this is flagged as an accepted tradeoff, not a gap.
- The explicit Camunda/Flowable rejection with the caveat "we reserve the right to revisit if scope genuinely grows" should be captured in the concept page for the approval workflow engine as a live architectural decision, not a closed one.
- The state machine pseudocode is precise enough to inform an entity page's `## State and lifecycle` section without mirroring the full code block.
