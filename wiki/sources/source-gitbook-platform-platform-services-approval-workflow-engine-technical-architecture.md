---
title: 'Approval Workflow Engine: Technical Architecture'
type: source
slug: >-
  source-gitbook-platform-platform-services-approval-workflow-engine-technical-architecture
sources:
  - >-
    gitbook/platform/platform-services/approval-workflow-engine/technical-architecture.md
related:
  - concept-approval-workflow
tags:
  - approval-workflow
  - architecture
  - design-decisions
  - webhooks
  - scalability
created: 2026-05-07T00:00:00.000Z
updated: 2026-05-07T00:00:00.000Z
confidence: high
source_hash: 7c6916b077500985ffa23c5007850a3eadf9545730179f99f838dcd3fca7a438
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/approval-workflow-engine/technical-architecture
---
## Origin

GitBook page at `platform/platform-services/approval-workflow-engine/technical-architecture.md`, part of the OpenG2P platform-services documentation.

## Summary

This document records the design rationale behind the Approval Workflow Engine (AWE): why it is a standalone service rather than per-module logic, why it owns policies while callers remain policy-agnostic, why Camunda/Flowable were rejected, and why PostgreSQL-as-queue was chosen over Redis or Kafka. It also specifies the engine's state machine (decision-count-based stage evaluation across four mode variants), the approver-resolution caching contract, delivery guarantees for both the HTTP API and webhooks (at-least-once with `event_id` deduplication), and the scalability model (stateless FastAPI replicas sharing a single Postgres instance, scaled via HPA). One AWE deployment per caller module is a deliberate choice for blast-radius isolation and independent scaling.

## Key claims

- AWE is deployed once per caller module (Registry, PBMS, etc.), not as a shared multi-tenant service — this gives clean blast-radius isolation and independent horizontal scaling with no `module` column in the schema.
- Callers pass only `policy_key` and `context`; AWE resolves stages, approvers, and skip conditions. Callers never branch on "is this subject to approval?" — a zero-stage or all-skipped policy is handled identically to a multi-stage one.
- Camunda and Flowable were explicitly evaluated and rejected as too heavyweight (JVM runtime, BPMN modeler, second persistence layer) for the narrow "sequential human sign-off" use case. The team reserves the right to revisit if cross-service orchestration or long-running SLAs with compensation enter the roadmap.
- Push webhooks were chosen over pull polling to avoid read fan-out (rendering 50 change requests would require 50 AWE calls under a pull model). Callers maintain a local `approval_status` mirror updated by the webhook handler.
- Webhook delivery uses PostgreSQL `SELECT … FOR UPDATE SKIP LOCKED` as a queue — chosen because volume is low (thousands per day, not per second) and Postgres already provides multi-replica dispatch safety and at-least-once retry without a second datastore.
- Stage evaluation is decision-count-based, not task-status-based. Four modes: `all` (unanimous approve), `any-n` (N approvals), `quorum` (variant of any-n), `percentage` (ceil(P/100 × total)).
- A stage can be skipped via a `skip_if` expression; if no approvers resolve and `on_empty=skip`, the stage is skipped; `on_empty=block` rejects the request.
- Approver resolution is cached per-request by `(rule_id, context_hash)` to avoid redundant Keycloak admin-API calls within one request's lifecycle. No cross-request cache in v1 — Keycloak is always the authoritative source.
- `POST /requests` is idempotent via an `Idempotency-Key` header — retries replay the stored response.
- Webhook delivery is at-least-once; callers must dedup on `event_id`. Ordering across retries is not guaranteed; callers use `occurred_at` on the webhook body to sequence events for a given `request_id`.
- Every state transition appends to `approval_event` (append-only). `approval_decision` is also append-only. Webhook outcomes (status, last HTTP code, error, attempt count) are visible in `webhook_delivery`.

## Terminology introduced

- **AWE** — Approval Workflow Engine; the dedicated approval service in the OpenG2P platform.
- **policy_key** — the identifier callers pass to AWE to select which approval policy applies.
- **stage mode** — the decision-counting rule for a stage: `all`, `any-n`, `quorum`, `percentage`.
- **skip_if** — an expression on a policy stage that, when truthy, causes AWE to skip that stage automatically.
- **on_empty** — per-stage configuration controlling behaviour when approver resolution yields no approvers: `skip` (skip the stage) or `block` (reject the request).
- **webhook_delivery** — the PostgreSQL table used as a durable queue for outbound webhook attempts.
- **approval_event** — append-only table recording every AWE state transition.
- **approval_decision** — append-only table recording each approver's decision.
- **Idempotency-Key** — HTTP header on `POST /requests` enabling safe retries.
- **SKIP LOCKED** — PostgreSQL advisory clause used by AWE's dispatcher to claim webhook rows without contention across replicas.
- **context_hash** — hash of the resolution context used as the cache key for approver-resolution results within a request lifecycle.

## Cross-references

- Registry (uses AWE for change-request sign-off)
- PBMS (uses AWE for disbursement sign-off)
- Keycloak (external IdP queried by AWE's approver-resolution rules)
- Audit Manager (recommended for long-term forensic retention of AWE admin-policy change logs)
- Istio (load balancer fronting AWE pods in the scalability diagram)
- Kubernetes HPA (horizontal pod autoscaler; AWE default range 2–8 replicas)

## Notes for synthesis

- The "one deployment per caller module" decision is the most architecturally load-bearing choice and should be prominently captured in any AWE entity page — it directly shapes how approver UIs, inbox counts, and ops incidents are scoped.
- The "no cross-request approver-resolution cache in v1" is an intentional known limitation, not an oversight — synthesis should flag it as a scalability watch point rather than a gap.
- The document is internally consistent and high-detail; confidence is high throughout.
