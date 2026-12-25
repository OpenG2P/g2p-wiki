---
title: Approval Workflow Engine v1.0.0 Release Notes
type: source
slug: >-
  source-gitbook-platform-platform-services-approval-workflow-engine-releases-v1-0-0
sources:
  - >-
    gitbook/platform/platform-services/approval-workflow-engine/releases/v1.0.0.md
related: []
tags:
  - awe
  - approval-workflow
  - release-notes
  - platform-services
  - registry
  - webhook
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 52de4bf24b910bdc92707e9abd64a4234d0e0a96443e1fae49bb61e2db8d52f0
source_urls:
  - https://docs.openg2p.org/platform/platform-services/approval-workflow-engine/releases/v1.0.0
---
## Origin

GitBook page at `gitbook/platform/platform-services/approval-workflow-engine/releases/v1.0.0.md` — the official release notes for Approval Workflow Engine v1.0.0, published 19 June 2026.

## Summary

AWE v1.0.0 is the first tagged release of the Approval Workflow Engine, a platform-level service that handles multi-stage approvals for OpenG2P modules. Caller services submit artifacts to AWE, which resolves stages and approvers according to a versioned policy, tracks per-approver decisions, and notifies callers via HMAC-signed webhook callbacks when an outcome is reached. The Registry is the initial concrete integration: AWE replaces the Registry's single-step change-request approval with configurable multi-stage workflows while leaving the rest of the Registry's change-request machinery untouched. The release ships two Docker images (`openg2p-awe`, `openg2p-awe-ui`), a Helm chart that provisions its own PostgreSQL database and Keycloak OIDC clients, and is designed to pair with `registry-platform` v1.0.0. Registry Helm charts at `4.2.0-develop` and later bundle AWE as an integrated subchart; earlier chart lines (4.0.0, 4.1.0) use the Registry's built-in single-step approval and do not require AWE.

## Key claims

- AWE v1.0.0 released 19 June 2026 as the first tagged release.
- Approver resolution supports five rule types: `user`, Keycloak `role`, `group`, JSONLogic `expression`, and caller `http` resolver.
- Stage decision modes are `all`, `any-N`, `quorum:N`, and `percentage:P`, with `skip_if` and `on_empty` handling.
- Approval policies have a draft/edit/activate lifecycle; in-flight requests remain pinned to the policy version they started on.
- Webhook callbacks are HMAC-SHA256 signed over timestamp + body with exponential retry on non-2xx.
- Request creation is idempotent via `Idempotency-Key` header on `POST /v1/awe/requests`.
- Every state transition is recorded as an immutable `approval_event` for audit.
- Per-stage `sla_hours` with configurable `on_breach` behaviour enforces SLAs.
- Features include delegation, reassignment, observers, and segregation-of-duties support.
- Admin UI is an nginx-served SPA deployed at `/admin` with an API proxy to the backend.
- Helm chart provisions PostgreSQL via `postgres-init` subchart and Keycloak OIDC clients (`awe-admin-portal`, `awe-admin-resolver`) via `keycloak-init` subchart.
- AWE v1.0.0 is designed to integrate with `registry-platform` v1.0.0.
- Registry Helm charts ≥ `4.2.0-develop` bundle AWE as an integrated subchart; chart lines 4.0.0 and 4.1.0 do not use AWE.
- PBMS and other caller integrations are planned but not yet tested in this release.
- On the `develop` branch the Helm chart version remains `0.0.0-develop` until the next tagged release.

## Terminology introduced

- **AWE** — Approval Workflow Engine; the platform-level multi-stage approval service.
- **approval policy** — versioned configuration defining stages, approver rules, and decision modes; has draft/edit/activate lifecycle.
- **approval_event** — immutable audit record of every state transition within an approval request.
- **caller** — a service (e.g., Registry, PBMS) that submits artifacts to AWE for approval and receives webhook callbacks.
- **stage decision mode** — how votes within a stage are resolved: `all`, `any-N`, `quorum:N`, `percentage:P`.
- **skip_if / on_empty** — conditional stage-skipping rules within a policy.
- **sla_hours / on_breach** — per-stage SLA duration and behaviour when the deadline is exceeded.
- **Idempotency-Key** — HTTP header used to deduplicate retried request-creation calls.
- **postgres-init / keycloak-init** — Helm subcharts used for database and OIDC client provisioning.
- **awe-admin-portal / awe-admin-resolver** — the two Keycloak OIDC clients provisioned by the AWE Helm chart.

## Cross-references

- OpenG2P Registry (Social Registry) — first concrete caller integration; change-request approval flow is the integration target.
- PBMS — planned future caller integration; not tested in v1.0.0.
- Keycloak — used for OIDC client provisioning and as a role/group approver resolver.
- `registry-platform` v1.0.0 — the Registry release AWE v1.0.0 is designed to pair with.
- Registry Helm chart line `4.2.0-develop` — first chart version that bundles AWE as a subchart.
- openg2p-helm — Helm repository where the AWE chart is published on tag push.

## Notes for synthesis

- AWE is a new platform service with no prior wiki coverage; an entity page (`entity-awe`) should be created.
- The policy versioning model (in-flight requests pinned to their policy version) is a significant design decision worth capturing in the entity's Rationale section.
- The caller-agnostic webhook callback model means AWE's integration surface is documented from the caller side (Registry) as much as from AWE itself; cross-referencing the Registry integration page would strengthen both entity pages.
- PBMS integration is flagged as planned but undelivered — worth a research-queue entry if PBMS entity coverage is added later.
- The source does not describe the internal data model or the OpenAPI surface in detail; the OpenAPI reference is at [`docs/openapi.json`](https://github.com/OpenG2P/awe/blob/v1.0.0/docs/openapi.json) in the `awe` repository and should be ingested as a separate source for entity synthesis.

## Links in the source

- [awe:v1.0.0](https://github.com/OpenG2P/awe/-/tags/v1.0.0)
- [helm/openg2p-awe/](https://github.com/OpenG2P/awe/tree/v1.0.0/helm/openg2p-awe)
- [registry-platform v1.0.0](https://github.com/OpenG2P/registry-platform/releases/tag/v1.0.0)
