---
title: Approval Workflow Engine — Deployment Guide
type: source
slug: source-gitbook-platform-platform-services-approval-workflow-engine-deployment
sources:
  - gitbook/platform/platform-services/approval-workflow-engine/deployment.md
related: []
tags:
  - approval-workflow-engine
  - deployment
  - helm
  - keycloak
  - docker-compose
  - kubernetes
  - platform-services
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: 1384f0b4af8e52402fa75275a3bbe5a3070274832b33669460b157ebe1edcf9d
source_urls:
  - >-
    https://docs.openg2p.org/platform/platform-services/approval-workflow-engine/deployment
---
## Origin

GitBook page at `platform/platform-services/approval-workflow-engine/deployment.md` in the OpenG2P documentation repository.

## Summary

This document is the operational deployment guide for the Approval Workflow Engine (AWE). It covers local development via Docker Compose (three services: Postgres, backend, admin SPA), production installation via Helm (two Deployments and one Istio VirtualService under a shared host), Keycloak client provisioning via the `keycloak-init` subchart, a full configuration reference with env-var override conventions, an operational runbook for common failure modes, and security considerations. A key architectural point is that AWE is deployed as a single shared instance per environment serving all caller modules (Registry, PBMS, etc.), with `policy_key` namespacing as a naming convention to avoid collisions.

## Key claims

- Docker Compose starts exactly three services: Postgres, the `awe` FastAPI backend, and the `awe-ui` nginx-served admin SPA; the UI is accessible at `:8080` and the API at `:8000/v1/awe/`.
- Dev-mode auth uses an empty `keycloak.issuer` in [`config/default.yaml`](https://github.com/OpenG2P/awe/blob/develop/config/default.yaml), which causes AWE to accept unsigned JWTs; the Helm chart always sets a non-empty issuer to enforce JWKS signature verification. Running with an empty issuer in production is explicitly flagged as a security risk.
- The Helm chart ships one `openg2p-awe` chart with two Deployments (`awe` backend, `awe-ui` SPA) and one Istio `VirtualService` routing `/v1/awe/` to the backend and `/` to the UI on the shared `global.aweHostname`.
- AWE is designed to run as **one shared instance per environment**, serving all caller modules; dedicated per-module instances are supported but non-default.
- On install, the `keycloak-init` subchart provisions two clients in the shared `staff` realm: `awe-admin-portal` (public OIDC client for the browser SPA, carrying `AWE_ADMIN` and `AWE_VIEWER` roles) and `awe-admin-resolver` (confidential service account for Keycloak admin API calls).
- `awe-admin-portal` must be a public client (no stored `client_secret`) using PKCE; the guide includes a `kcadm.sh` command to fix this on older `keycloak-init` versions that hardcoded `publicClient: false`.
- The `awe-admin-resolver` service account requires three `realm-management` Keycloak roles: `view-users`, `view-clients`, and `query-groups`. These are realm-wide reads covering all clients in the realm; environments with Keycloak Fine-Grained Admin Permissions (FGAP) require additional manual grants per client.
- Role-based approver rules (`rule_type: role`) can reference realm roles or client-specific roles (via `client:` field); at request creation time AWE resolves members via Keycloak and stores the resulting user IDs as candidate approvers.
- Configuration is under `awe:` in [`config/default.yaml`](https://github.com/OpenG2P/awe/blob/develop/config/default.yaml); env-var overrides use `AWE__` prefix with `__` as nested separator (e.g., `AWE__WEBHOOK__MAX_ATTEMPTS=10`).
- Webhook dispatch defaults: 6 max attempts, backoff series `[60, 300, 900, 3600, 21600]` seconds, 10-second per-attempt timeout, 20-delivery batch size, 2-second poll interval — total exhaustion time is approximately 7 hours.
- Notifications via Novu were added in AWE version 1.2.3; controlled by `global.notificationEnabled` and `global.notificationWorkflows` Helm values covering eight AWE event types.
- The teardown script (`scripts/uninstall-awe.sh`) runs 8 ordered steps including optional Keycloak client deletion behind `--delete-kc-clients`; `helm uninstall` alone leaves Postgres database, keycloak-init Secrets, and hook Jobs behind by design.
- TLS is terminated at the Istio gateway; in-cluster traffic between gateway and pod uses plain HTTP.
- Webhook signing rotation is done by inserting a new active row in `callback_secret` for the same `caller_service`; AWE loads the secret per-delivery with no in-process cache.
- `policy_key` is globally unique across the shared instance; namespacing by module (e.g., `registry.*`, `pbms.*`) is a required naming convention, not enforced by AWE.
- `AWE_ADMIN` / `AWE_VIEWER` are global — holders can see every module's policies and audit log; the guide recommends restricting these roles to a central commons team.

## Terminology introduced

- **AWE** (`awe`): the Approval Workflow Engine backend service (FastAPI + Postgres).
- **awe-ui**: the admin single-page application, nginx-served, bundled in the same Helm chart.
- **policy_key**: globally unique string identifier for an approval policy; must be module-prefixed in a shared instance to avoid collisions.
- **on_empty**: policy/stage setting controlling engine behaviour (block or auto-approve/reject) when no approvers can be resolved for a stage.
- **exhausted**: terminal `webhook_delivery` status reached when all retry attempts have been spent.
- **AWE_ADMIN**: Keycloak client role granting full read/write access (policy CRUD, request cancel, delivery retry).
- **AWE_VIEWER**: Keycloak client role granting read-only access.
- **awe-admin-portal**: the public OIDC Keycloak client used by the browser-based admin SPA.
- **awe-admin-resolver**: the confidential Keycloak service-account client used by the AWE backend to resolve role/group-based approver rules via the Keycloak admin API.
- **FGAP**: Fine-Grained Admin Permissions — a Keycloak feature that requires additional per-client `view` permission grants for the resolver service account.
- **callback_secret**: Postgres table storing the webhook signing secret per caller service; rotation is done by row insertion rather than update.
- **commons deployment model**: the pattern of deploying one shared instance of a service (AWE, Keycloak, Postgres) per environment, shared across all OpenG2P modules.

## Cross-references

- Approval Workflow Engine (platform service being deployed)
- Keycloak (shared `staff` realm, `keycloak-init` subchart, commons-keycloak chart)
- PostgreSQL (`commons-postgresql`, `postgres-init` subchart)
- Istio (VirtualService, gateway, TLS termination)
- Novu (staff notification provider, `commons-novu`)
- Registry (caller module, example `registry-staff-portal` client)
- PBMS (caller module)
- Audit Manager (referenced for long-term audit log retention)
- Technical Architecture page (deployment topology, shared vs dedicated instance trade-offs)

## Notes for synthesis

- The shared-instance deployment model and `policy_key` namespacing convention are operationally important but not enforced by code — the entity page should surface this as an operator responsibility.
- The public-client rationale for `awe-admin-portal` is unusually detailed; it may be worth capturing as a security design decision in an entity or concept page.
- FGAP support is flagged as a gap: the chart does not handle it, and operators must manually grant permissions. This is a known limitation.
- The AWE Helm chart is noted as expected to join the commons bundle but that packaging work is pending — this is a gap/in-progress status that could become stale.
- Novu notifications are versioned at 1.2.3; older deployments will not have this feature, which matters for upgrade guidance.
- The uninstall script detail (8 steps, multiple flags) suggests teardown is non-trivial; worth flagging in operational documentation.

## Links in the source

- [helm values](https://github.com/OpenG2P/awe/blob/develop/helm/openg2p-awe/values.yaml)
