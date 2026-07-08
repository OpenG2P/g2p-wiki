---
title: Approval Workflow Engine — Technical Architecture
type: source
slug: >-
  source-gitbook-platform-platform-services-approval-workflow-engine-technical-architecture
sources:
  - >-
    gitbook/platform/platform-services/approval-workflow-engine/technical-architecture.md
related:
  - entity-awe
  - entity-openg2p-deployment
  - entity-pbms
tags:
  - approval-workflow
  - awe
  - architecture
  - design-rationale
  - platform-services
  - webhooks
  - scalability
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: b2706f7f7f4ccc2322939fdc33e6e26d7d1201a78ce12c734b2fe937bfbfa89e
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/approval-workflow-engine/technical-architecture
---
## Origin

GitBook page at `gitbook/platform/platform-services/approval-workflow-engine/technical-architecture.md`, part of the OpenG2P platform-services documentation.

## Summary

This source documents the non-obvious design decisions behind the Approval Workflow Engine (AWE), a dedicated shared service that centralises sequential human sign-off flows for all OpenG2P modules. It explains why a dedicated service was preferred over per-module approval logic, why callers are kept policy-agnostic (passing only a `policy_key` and `context`), why Camunda/Flowable were rejected as too heavyweight, why push webhooks beat pull polling, and why a Postgres DB-as-queue suffices over Kafka or Redis at current volumes. It also covers deployment topology trade-offs (shared vs dedicated per-module instance), the engine's state machine for advancing stages, approver-resolution caching scope, and delivery guarantees (synchronous HTTP, at-least-once webhooks).

## Key claims

- AWE centralises the generic approval concerns — stages, approver resolution, audit trail, SLA, retry — that would otherwise be reimplemented inside each caller module.
- Callers are entirely policy-agnostic: they supply `policy_key` and `context`; AWE resolves stage count, approver identities, and skip conditions. Zero-stage or all-skipped policies cause AWE to immediately flip the request to `approved` and fire the webhook, so the caller code path is identical regardless of whether approvals are required.
- Camunda and Flowable were explicitly rejected: sequential human sign-off does not justify a JVM engine, a BPMN modeler, or a second persistence runtime alongside the Python stack.
- Push webhooks were chosen over pull polling to avoid fan-out (N AWE calls to render N rows) and freshness/latency trade-offs; callers maintain a local `approval_status` mirror updated via webhook.
- Webhook dispatch uses a `webhook_delivery` Postgres table with `SELECT … FOR UPDATE SKIP LOCKED`; no Kafka or Redis is needed at current volumes (thousands of deliveries per day, not per second).
- The schema is deliberately single-tenant (no `module` column); module separation is achieved by `policy_key` namespacing (e.g. `registry.*`, `pbms.*`).
- Default deployment is one shared AWE instance per environment; a dedicated per-module instance is recommended when modules have separate governance owners, for admin isolation and blast-radius containment.
- Every replica runs the full set of responsibilities (HTTP, webhook dispatcher, SLA monitor); no leader election is needed — SKIP LOCKED prevents duplicate webhook delivery across replicas.
- Approver resolution is cached per-request by `(rule_id, context_hash)` within a single request's lifecycle; there is no cross-request cache in v1, deliberately, to keep Keycloak as the authoritative source of truth.
- Webhook delivery is at-least-once; callers must deduplicate on `event_id`. Ordering across retries is not guaranteed; callers use `occurred_at` to sequence events for a given `request_id`.
- `POST /requests` is idempotent via the `Idempotency-Key` HTTP header.
- Every state transition is appended to `approval_event`; `approval_decision` is also append-only. Neither table is mutated.

## Terminology introduced

- **AWE (Approval Workflow Engine)** — the centralised OpenG2P service for sequential human sign-off across modules.
- **`policy_key`** — caller-supplied identifier that AWE uses to look up stage definitions and approver resolution rules; namespaced by module (e.g. `registry.*`).
- **`context`** — caller-supplied payload used by AWE to evaluate stage `skip_if` conditions and resolve approvers.
- **stage mode** — per-stage voting rule controlling when a stage is considered approved or rejected: `all`, `any-n`, `quorum`, or `percentage`.
- **`on_empty`** — stage policy attribute controlling behaviour when no approvers resolve: `skip` (advance) or `block` (reject the request).
- **DB-as-queue** — the pattern of using a Postgres table (`webhook_delivery`) with `FOR UPDATE SKIP LOCKED` as a horizontally-safe work queue for outbound webhook dispatch.
- **`webhook_delivery`** — the Postgres table that serves as the outbound webhook queue, tracking `status`, `next_attempt_at`, `attempt`, `last_status_code`, and `last_error`.
- **`Idempotency-Key`** — HTTP request header on `POST /requests` that makes request creation idempotent; retries replay the stored response.
- **`event_id`** — field on the webhook body that callers use to deduplicate at-least-once deliveries.
- **`occurred_at`** — monotone timestamp on the webhook body for sequencing events per `request_id`.
- **`approval_event`** — append-only Postgres table recording every state transition in a request's lifecycle.
- **`approval_decision`** — append-only Postgres table recording individual approver decisions.

## Cross-references

- OpenG2P Registry — referenced as a caller module needing change-request sign-off.
- PBMS (Payments and Benefits Management System) — referenced as a caller module needing disbursement sign-off.
- Keycloak — used as the authoritative source for approver group resolution via the Keycloak admin API.
- Audit Manager — referenced for long-term forensic retention of admin policy changes; linked from the observability section.
- AWE admin UI — surfaces webhook delivery status (Webhook Deliveries page).

## Notes for synthesis

- The AWE entity page should foreground the policy-agnostic caller model as the primary architectural rationale — it is what makes the zero-stage fast path work and prevents caller-side branching drift.
- The Camunda/Flowable rejection is worth capturing in the entity's `## Rationale` section; it scopes AWE's intended problem space clearly and signals what would trigger a revisit.
- The four deployment topology patterns (shared, dedicated, shared-with-isolation, hybrid) should be summarised in the entity's `## Deployment shape` section; the source document is the authoritative reference for the trade-off matrix.
- Absence of cross-request approver-resolution caching is a deliberate v1 decision; the entity page should flag it as a known evolution point (short-TTL cache at the resolver boundary if Keycloak admin-API load grows).
- The state machine pseudocode in the source is detailed; the entity page need only characterise the decision-count evaluation model (`all` / `any-n` / `quorum` / `percentage`) and point at this source rather than reproducing the pseudocode.
- The `occurred_at`-based ordering guarantee (monotone per request, not across retries) is a subtle caller contract worth surfacing in the entity page's delivery guarantees summary.
