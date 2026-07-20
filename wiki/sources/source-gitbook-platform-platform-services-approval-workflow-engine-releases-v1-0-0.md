---
title: AWE Release Notes v1.0.0
type: source
slug: >-
  source-gitbook-platform-platform-services-approval-workflow-engine-releases-v1-0-0
sources:
  - >-
    gitbook/platform/platform-services/approval-workflow-engine/releases/v1.0.0.md
related:
  - entity-awe
  - entity-registry-platform
  - entity-keycloak-init
  - entity-postgres-init
  - entity-openg2p-helm
  - entity-pbms
tags:
  - awe
  - approval-workflow
  - release-notes
  - platform-services
  - v1.0.0
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: 269c3ac62124fd832eb971dec95cde5e4c802cebc8144c3063b16e5084c968b5
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/approval-workflow-engine/releases/v1.0.0
---
## Origin

GitBook release notes page at `gitbook/platform/platform-services/approval-workflow-engine/releases/v1.0.0.md`, documenting the first tagged release of the Approval Workflow Engine (AWE), dated 19 June 2026.

## Summary

AWE v1.0.0 is the first production release of the platform-level Approval Workflow Engine, a standalone service that governs multi-stage approvals for OpenG2P modules such as Registry and PBMS. Caller services submit artifacts to AWE, which resolves stages and approvers according to versioned policies, tracks decisions, and delivers HMAC-signed webhook callbacks on completion. The Registry is the first integrated caller, replacing its prior single-step change-request approval with configurable multi-stage workflows. The release ships a Python backend (`openg2p-awe`), an nginx-served admin SPA (`openg2p-awe-ui`), and a Helm chart that provisions its own PostgreSQL database and Keycloak OIDC clients via platform subcharts. AWE v1.0.0 is explicitly tested with `registry-platform` v1.0.0; PBMS and other callers are planned but not yet integrated.

## Key claims

- AWE v1.0.0 was released on 19 June 2026 as the first tagged release.
- AWE is a platform-level service; caller services (Registry, PBMS, others) post artifacts to it and receive webhook callbacks when approval outcomes are resolved.
- Approval policies are versioned with a draft/edit/activate lifecycle; in-flight requests remain pinned to the policy version under which they were started.
- Approver resolution supports five rule types: `user`, Keycloak `role`, `group`, JSONLogic `expression`, and caller `http` resolver.
- Stage decision modes are: `all`, `any-N`, `quorum:N`, and `percentage:P`, with optional `skip_if` and `on_empty` handling per stage.
- Webhook callbacks are HMAC-SHA256 signed over timestamp + body and use an exponential retry schedule on non-2xx responses.
- Request creation is idempotent via an `Idempotency-Key` header on `POST /v1/awe/requests`.
- Every state transition is recorded as an immutable `approval_event` audit entry.
- SLA enforcement is per-stage via `sla_hours` with configurable `on_breach` behaviour.
- The release also includes delegation, reassignment, observers, and segregation-of-duties support.
- The admin UI is an nginx-served SPA at `/admin` with an API proxy to the backend.
- The Helm chart provisions a dedicated `<release>_awe` PostgreSQL database and two Keycloak clients (`awe-admin-portal`, `awe-admin-resolver`) via platform subcharts.
- Registry Helm charts at `4.2.0-develop` and later bundle AWE as an integrated subchart; earlier chart lines (4.0.0, 4.1.0) use the Registry's built-in single-step approval and do not require AWE.
- AWE does not touch the Registry's existing change-request machinery (history inserts, register upserts, document handling).
- Docker images are published to Docker Hub as `openg2p/openg2p-awe:v1.0.0` and `openg2p/openg2p-awe-ui:v1.0.0`.
- The Helm chart is published to `openg2p-helm` on tag push; the `develop` branch retains version `0.0.0-develop`.
- Load testing and performance benchmarks at scale are still ongoing as of this release.

## Terminology introduced

- **AWE (Approval Workflow Engine)** — the platform-level multi-stage approval service; distinct from any caller-side approval logic.
- **approval policy** — a versioned configuration object defining stages, approver resolution rules, and decision modes; has a draft/edit/activate lifecycle.
- **policy version pinning** — in-flight approval requests remain bound to the policy version active at request creation time, even if a newer version is activated later.
- **approver resolution rules** — the five methods AWE uses to determine who may act on a stage: `user`, `role`, `group`, `expression` (JSONLogic), `http` (caller-supplied resolver).
- **stage decision modes** — `all` (unanimous), `any-N` (at least N approvers), `quorum:N` (majority of N), `percentage:P` (P% of eligible approvers).
- **`skip_if` / `on_empty`** — per-stage conditionals controlling whether a stage is bypassed when a condition holds or when the approver set is empty.
- **HMAC-signed webhook** — callback delivery mechanism using HMAC-SHA256 over `timestamp + body` to authenticate AWE-to-caller notifications.
- **`Idempotency-Key`** — HTTP request header that deduplicates repeated `POST /v1/awe/requests` calls.
- **`approval_event`** — immutable audit log record capturing every state transition in an approval request lifecycle.
- **`sla_hours`** — per-stage SLA configuration; `on_breach` defines behaviour when the deadline is exceeded.
- **caller** — any OpenG2P service (Registry, PBMS, etc.) that integrates with AWE by submitting artifacts and receiving webhook outcomes.
- **`awe-admin-portal` / `awe-admin-resolver`** — the two Keycloak OIDC clients provisioned by the AWE Helm chart.

## Cross-references

- Registry Platform (registry-platform v1.0.0) — primary caller integration in this release; submits change requests, proxies approver task UI, and applies terminal webhook outcomes to `g2p_register_change_requests`.
- PBMS — mentioned as a planned future caller; not integrated in v1.0.0.
- Keycloak — used for OIDC authentication and as a role/group approver resolver source; Keycloak clients provisioned via `keycloak-init` subchart.
- PostgreSQL — AWE's data store; provisioned via `postgres-init` subchart with a dedicated `<release>_awe` database and role.
- openg2p-helm — Helm chart repository where the `openg2p-awe` chart is published on tag push.
- Docker Hub — image registry for `openg2p/openg2p-awe` and `openg2p/openg2p-awe-ui` images.
- Registry Helm charts at `4.2.0-develop` and later — first chart versions that bundle AWE as a subchart.

## Notes for synthesis

- The source does not detail the AWE REST API surface beyond the `POST /v1/awe/requests` idempotency call; synthesis should reference the linked `openapi.json` at `awe:v1.0.0` for endpoint enumeration.
- The `integration-with-registry.md` sibling page (referenced as a relative link) is a separate source not included here; entity synthesis for Registry and AWE should ingest that page to capture the caller contract.
- The claim that AWE leaves Registry's change-request machinery "untouched" is important for the AWE/Registry boundary — the entity page for AWE should not describe Registry's history-insert or document-handling logic.
- PBMS integration is explicitly deferred; any claim that AWE supports PBMS should be flagged as forward-looking until a future release note confirms it.
- Load-testing results are not yet available; performance characteristics of AWE at scale are unknown as of v1.0.0.
- The source conflates two repos (`openg2p-awe` backend and `openg2p-awe-ui` frontend) under a single release and single Helm chart — the entity page for AWE should reflect this bundled deployment model.
