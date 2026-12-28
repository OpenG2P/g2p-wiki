---
title: AWE v1.0.0 Release Notes
type: source
slug: >-
  source-gitbook-platform-platform-services-approval-workflow-engine-releases-v1-0-0
sources:
  - >-
    gitbook/platform/platform-services/approval-workflow-engine/releases/v1.0.0.md
related: []
tags:
  - awe
  - approval-workflow-engine
  - release-notes
  - platform-services
  - registry
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: e1237aa51eba376a52921264c73c93c64c45debabee56a007fcf645ffdaf78cd
source_urls:
  - >-
    https://docs.openg2p.org/platform/platform-services/approval-workflow-engine/releases/v1.0.0
---
## Origin

GitBook documentation page at `gitbook/platform/platform-services/approval-workflow-engine/releases/v1.0.0.md`, part of the OpenG2P platform services documentation for the Approval Workflow Engine (AWE).

## Summary

AWE v1.0.0 is the first tagged release of the Approval Workflow Engine, a platform-level service that governs multi-stage approvals for OpenG2P modules. Released on 19 June 2026, it delivers versioned approval policies, flexible approver resolution (user, role, group, JSONLogic expression, HTTP resolver), configurable stage decision modes, HMAC-signed webhook callbacks, immutable audit timelines, SLA enforcement, and delegation/segregation-of-duties support. The Registry is the first validated caller integration, replacing its single-step change-request approval with configurable multi-stage workflows. AWE v1.0.0 is compatible with registry-platform v1.0.0 and is bundled as a subchart in Registry Helm charts from version 4.2.0-develop onward.

## Key claims

- AWE is the platform-level service responsible for multi-stage approval workflows across OpenG2P modules; callers post artifacts, AWE resolves stages and approvers, tracks decisions, and notifies callers via webhooks.
- Approval policies have a draft/edit/activate lifecycle; in-flight requests remain pinned to the policy version they started with (versioned policies).
- Approver resolution supports five rule types: `user`, Keycloak `role`, `group`, JSONLogic `expression`, and caller `http` resolver.
- Stage decision modes include `all`, `any-N`, `quorum:N`, and `percentage:P`, with conditional `skip_if` and `on_empty` handling.
- Webhook callbacks are HMAC-SHA256 signed over timestamp + body with an exponential retry schedule on non-2xx responses.
- Request creation is idempotent via an `Idempotency-Key` header on `POST /v1/awe/requests`.
- Every state transition is recorded as an `approval_event`, forming an immutable audit timeline.
- Per-stage `sla_hours` SLA enforcement is supported with configurable `on_breach` behaviour.
- Delegation, reassignment, observers, and segregation-of-duties are supported in v1.0.0.
- The admin UI (`openg2p-awe-ui`) is an nginx-served SPA with API proxy, served at `/admin`.
- The Helm chart provisions PostgreSQL (`<release>_awe` database) and Keycloak OIDC clients (`awe-admin-portal`, `awe-admin-resolver`) via subcharts.
- AWE v1.0.0 integrates with registry-platform v1.0.0; Registry acts as caller — submitting change requests, proxying approver task UI, and applying terminal webhook outcomes to `g2p_register_change_requests`.
- Registry Helm charts at 4.2.0-develop and later bundle AWE as an integrated subchart; charts at 4.0.0 and 4.1.0 use built-in single-step approval and do not require AWE.
- Load testing and performance benchmarks at scale are ongoing as of this release.
- PBMS and other caller integrations are planned but not yet tested in v1.0.0.

## Terminology introduced

- **AWE (Approval Workflow Engine)** — the platform-level service governing multi-stage approvals; distinct from the Registry's own change-request machinery.
- **Approval policy** — a versioned configuration that defines stages, approver resolution rules, and decision modes for a class of approval requests.
- **Approval event** — an immutable record of a single state transition in an approval request's lifecycle.
- **Caller** — an OpenG2P module (e.g., Registry, PBMS) that submits artifacts to AWE for approval and receives webhook callbacks.
- **Stage decision modes** — the rule governing how individual approver decisions within one stage are aggregated: `all`, `any-N`, `quorum:N`, `percentage:P`.
- **`skip_if` / `on_empty`** — per-stage conditional handling for skipping a stage or handling a stage with no resolved approvers.
- **`on_breach`** — configurable behaviour when a stage's SLA deadline is exceeded.
- **`awe-admin-portal` / `awe-admin-resolver`** — the two Keycloak OIDC clients provisioned by the AWE Helm chart.
- **`postgres-init` subchart** — the Helm subchart responsible for PostgreSQL database and role provisioning.
- **`keycloak-init` subchart** — the Helm subchart responsible for Keycloak OIDC client provisioning.

## Cross-references

- Registry (registry-platform v1.0.0) — the first validated AWE caller; change-request approval is now delegated to AWE.
- PBMS — planned future AWE caller, not yet integrated in v1.0.0.
- Keycloak — used for OIDC and role-based approver resolution.
- `g2p_register_change_requests` — Registry database table to which terminal approval outcomes are applied via webhook callback.
- openg2p-helm — Helm chart repository where `openg2p-awe` v1.0.0 is published.
- AWE OpenAPI specification — available at `https://github.com/OpenG2P/awe/blob/v1.0.0/docs/openapi.json`.

## Notes for synthesis

- AWE is a net-new platform service with no predecessor; this is a first-release document, so there is no deprecation or migration history to track.
- The Registry integration replaces a single-step approval mechanism; synthesis of entity pages for both AWE and Registry should capture this boundary clearly — AWE owns workflow orchestration, Registry owns change-request data persistence.
- The claim that PBMS integration is "planned" with no detail is a gap worth tracking.
- Helm chart versioning follows a `0.0.0-develop` convention on the develop branch; the pinned version `v1.0.0` is only on the tagged release, which is relevant for deployment documentation.
- The compatibility matrix (AWE v1.0.0 ↔ registry-platform v1.0.0; bundled from chart 4.2.0-develop) is a cross-entity fact that a comparison or entity page should surface explicitly.

## Links in the source

- [awe:v1.0.0](https://github.com/OpenG2P/awe/tree/v1.0.0)
- [helm/openg2p-awe/](https://github.com/OpenG2P/awe/tree/v1.0.0/helm/openg2p-awe)
- [openapi.json](https://github.com/OpenG2P/awe/blob/v1.0.0/docs/openapi.json)
- [registry-platform v1.0.0](https://github.com/OpenG2P/registry-platform/releases/tag/v1.0.0)
