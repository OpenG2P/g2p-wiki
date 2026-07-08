---
title: AWE v1.0.0 Release Notes
type: source
slug: >-
  source-gitbook-platform-platform-services-approval-workflow-engine-releases-v1-0-0
sources:
  - >-
    gitbook/platform/platform-services/approval-workflow-engine/releases/v1.0.0.md
related:
  - entity-awe
  - entity-openg2p-helm
  - entity-pbms
  - entity-postgres-init
  - entity-registry-platform
tags:
  - awe
  - approval-workflow-engine
  - release-notes
  - platform-services
  - registry
  - webhook
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: e483db1290f7e57382fcb936bd907c1bc7d9dd65e644b8e8230ce085f5ffb165
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/approval-workflow-engine/releases/v1.0.0
---
## Origin

GitBook release notes page at `gitbook/platform/platform-services/approval-workflow-engine/releases/v1.0.0.md`, documenting the first tagged release of the Approval Workflow Engine (AWE), dated 19 June 2026.

## Summary

AWE v1.0.0 is the inaugural tagged release of the Approval Workflow Engine, a platform-level service for governing multi-stage approvals across OpenG2P modules. Caller services submit artifacts for approval; AWE resolves stages and approvers, tracks decisions, and delivers HMAC-SHA256 signed webhook callbacks on outcome. The Registry is the first integrated caller, with AWE replacing its single-step change-request approval with configurable multi-stage workflows. The release ships three components: a Python backend (`openg2p-awe`), an nginx-served admin SPA (`openg2p-awe-ui`), and a Helm chart that bundles PostgreSQL and Keycloak provisioning subcharts. AWE v1.0.0 is compatible with `registry-platform` v1.0.0 and is bundled into Registry Helm charts from version `4.2.0-develop` onward.

## Key claims

- AWE supports versioned approval policies with a draft/edit/activate lifecycle; in-flight requests remain pinned to the policy version they started under.
- Approver resolution supports five rule types: `user`, Keycloak `role`, `group`, JSONLogic `expression`, and caller `http` resolver.
- Stage decision modes include `all`, `any-N`, `quorum:N`, and `percentage:P`, with `skip_if` and `on_empty` handling.
- Webhook callbacks are HMAC-SHA256 signed over timestamp + body and use an exponential retry schedule on non-2xx responses.
- Request creation is idempotent via an `Idempotency-Key` header on `POST /v1/awe/requests`.
- Every state transition is recorded as an immutable `approval_event` entry.
- Per-stage SLA enforcement is available via `sla_hours` with configurable `on_breach` behaviour.
- Delegation, reassignment, observers, and segregation-of-duties are supported in v1.0.0.
- Registry Helm charts at `4.2.0-develop` and later bundle AWE as a subchart; earlier lines (4.0.0, 4.1.0) use the Registry's built-in single-step approval and do not require AWE.
- AWE creates a dedicated `<release>_awe` database and two Keycloak clients (`awe-admin-portal`, `awe-admin-resolver`) when deployed.
- The Helm chart is published to `openg2p-helm` on tag push; the `develop` branch holds chart version `0.0.0-develop`.
- PBMS and other caller integrations are planned but not yet available in v1.0.0.

## Terminology introduced

- **Approval Workflow Engine (AWE)** — the platform-level service governing multi-stage approvals; distinct from the Registry's own change-request machinery.
- **approval policy** — a versioned configuration object defining stages, approver resolution rules, and decision modes for a class of approval requests.
- **approval_event** — the immutable audit record for each state transition in an approval request.
- **caller** — an OpenG2P module (e.g. Registry, PBMS) that submits artifacts to AWE for approval and receives webhook callbacks on outcome.
- **stage decision mode** — the rule determining when a stage is resolved: `all`, `any-N`, `quorum:N`, `percentage:P`.
- **skip_if / on_empty** — conditional stage-skipping controls evaluated at runtime.
- **on_breach** — configurable behaviour triggered when a stage SLA expires.

## Cross-references

- Registry (registry-platform v1.0.0) — first AWE caller; submits change requests and applies terminal webhook outcomes to `g2p_register_change_requests`.
- PBMS — planned future AWE caller; not yet integrated in v1.0.0.
- Keycloak — used for OIDC client provisioning (`awe-admin-portal`, `awe-admin-resolver`) and as a source for `role`-based approver resolution.
- PostgreSQL — AWE's data store, provisioned via the `postgres-init` subchart.
- openg2p-helm — Helm chart repository where AWE chart is published on tag push.
- OpenAPI reference at `docs/openapi.json` in the `awe` repository.

## Notes for synthesis

- The Registry integration is described as replacing single-step approval with multi-stage workflows "while leaving the rest of the change-request machinery untouched" — this boundary is significant for entity synthesis: AWE owns approval lifecycle; Registry owns `g2p_register_change_requests` writes.
- The compatibility note (chart `4.2.0-develop` and later bundle AWE; `4.0.0` and `4.1.0` do not) is a load-bearing migration boundary worth capturing in the Registry entity page.
- Load testing at scale is explicitly noted as ongoing — performance characteristics are unknown for v1.0.0; flag `confidence: medium` for any performance claims derived from this release.
- The admin UI is served at `/admin` via nginx proxy — the SPA itself has no independent backend; API calls proxy to the backend service.
