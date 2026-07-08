---
title: Approval Workflow Engine — Deployment Guide
type: source
slug: source-gitbook-platform-platform-services-approval-workflow-engine-deployment
sources:
  - gitbook/platform/platform-services/approval-workflow-engine/deployment.md
related:
  - concept-openg2p-deployment
  - entity-awe
  - entity-keycloak-init
  - entity-openg2p-commons-deployment
  - entity-openg2p-deployment
  - entity-pbms
  - entity-postgres-init
tags:
  - approval-workflow-engine
  - deployment
  - helm
  - keycloak
  - docker-compose
  - operational-runbook
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 0639207fb9c9e4364685bbcb8d165b417fffc762a9ccaac6459aac9dec2d6cc9
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/approval-workflow-engine/deployment
---
## Origin

GitBook page at `platform/platform-services/approval-workflow-engine/deployment.md` in the OpenG2P documentation repository.

## Summary

This page is the full deployment and operations reference for the Approval Workflow Engine (AWE). It covers three delivery paths: a one-command Docker Compose stack for local development, a Helm chart for Kubernetes (deploying two Deployments plus an Istio VirtualService under a single shared hostname), and a hot-reload split-process setup for active UI development. Keycloak integration is automated via a `keycloak-init` subchart that provisions two clients (`awe-admin-portal` as a public OIDC client, `awe-admin-resolver` as a confidential service-account client) and three realm-management roles in the shared `staff` realm. The page also contains a configuration reference for all `awe:` keys, an operational runbook covering webhook, stage, and request failure modes, and security guidelines including the dev-mode auth footgun and webhook signature verification requirements.

## Key claims

- `docker compose up --build` starts three services (Postgres, `awe` backend, `awe-ui` nginx SPA) exposing the admin UI on port 8080 and the API/Swagger on port 8000.
- Dev-mode auth is active when `awe.keycloak.issuer` is empty; it accepts any unsigned JWT. The Helm chart always sets a non-empty issuer, enforcing JWKS signature verification in production.
- The Helm chart ships one `openg2p-awe` chart deploying two Deployments (`awe` backend and `awe-ui` SPA) and one Istio VirtualService routing `/v1/awe/` to the backend and `/` to the UI — same host, no CORS needed.
- AWE is designed as one shared instance per environment, serving all caller modules (Registry, PBMS, etc.); a dedicated per-module instance is an acknowledged alternative.
- The `keycloak-init` subchart provisions `awe-admin-portal` (public client, carries `AWE_ADMIN` and `AWE_VIEWER` roles) and `awe-admin-resolver` (confidential service-account client for admin API calls) in the shared `staff` realm.
- `awe-admin-portal` must be a public client (no `client_secret`) because it is a browser SPA; OAuth 2.0 PKCE is the correct flow. A confidential flag on this client would expose a secret in the browser.
- `awe-admin-resolver` requires three Keycloak `realm-management` roles: `view-users`, `view-clients`, and `query-groups`. With Fine-Grained Admin Permissions (FGAP) enabled, additional per-client grants are needed.
- Approver `role:` rules can target either a realm role or a client role on a named `clientId`; AWE resolves current role members at request-creation time and snapshots the user IDs as candidate approvers.
- `keycloak-init` (≥ `1.1.0-develop`) creates `awe-admin-portal` as public on first install; older versions hardcoded `publicClient: false` and required a manual `kcadm.sh` fix.
- `helm uninstall` leaves behind the Postgres database/role, keycloak-init Jobs, and `resource-policy: keep` Secrets; full cleanup requires the bundled `scripts/uninstall-awe.sh`.
- `policy_key` is globally unique across a shared AWE instance; callers must namespace keys by module (e.g. `registry.*`, `pbms.*`).
- `AWE_ADMIN` / `AWE_VIEWER` are instance-global; granting them to module teams gives cross-module access. Isolated admin requires a per-module instance.
- Env-var overrides use the `AWE__` prefix with `__` as the nested separator (e.g. `AWE__WEBHOOK__MAX_ATTEMPTS=10`).
- Webhook backoff schedule defaults to `[60, 300, 900, 3600, 21600]` seconds (up to ~24 h); after `max_attempts` (default 6), deliveries are marked `exhausted` and can be reset via a SQL UPDATE.
- A stuck stage (no tasks appearing) is caused by stage resolution failure; inspect `approval_event` for `request_rejected` with `reason=no_approvers_resolved` or missing events indicating a thrown exception.
- Webhook signing secrets are rotated by inserting a new `active` row in `callback_secret` for the same `caller_service` and marking the old row `rotated`; AWE loads the secret per-delivery with no in-process cache.
- TLS is terminated at the Istio gateway; in-cluster traffic between gateway and pod is plain HTTP.
- The AWE Helm chart is expected to become part of the OpenG2P commons bundle but that packaging work is pending as of this document.

## Terminology introduced

- **AWE** — abbreviation for the Approval Workflow Engine service.
- **`awe-admin-portal`** — the Keycloak OIDC public client used by the bundled admin SPA for browser-based login.
- **`awe-admin-resolver`** — the Keycloak confidential service-account client used by the AWE backend to call the Keycloak admin API for role/group approver resolution.
- **`AWE_ADMIN`** — Keycloak client role granting full read + write access to AWE (policy CRUD, request cancel, delivery retry).
- **`AWE_VIEWER`** — Keycloak client role granting read-only access to AWE (policies, requests, events, deliveries, audit log).
- **`staff` realm** — the shared Keycloak realm (created by commons-keycloak) in which AWE, Registry, and PBMS all provision their clients.
- **`keycloak-init` subchart** — a Helm subchart that provisions Keycloak clients, roles, and service-account grants on chart install.
- **`postgres-init` subchart** — a Helm subchart that creates the AWE database and user in a pre-existing shared Postgres server.
- **`exhausted`** — terminal webhook delivery status reached after all retry attempts are consumed (~24 h with default backoff).
- **`on_empty`** — a stage configuration that controls behaviour when no approvers are resolved (`block` vs. `skip`).
- **`callback_secret`** — the table storing per-caller webhook signing secrets; supports rotation via status transitions (`active` → `rotated`).
- **`X-Approval-Signature`** — HTTP header carrying the HMAC signature AWE adds to every webhook delivery for caller verification.
- **`X-Approval-Timestamp`** — HTTP header carrying the delivery timestamp; callers should reject deliveries with a stale value to prevent replays.
- **dev mode auth** — the configuration state where `awe.keycloak.issuer` is empty, causing AWE to accept any unsigned JWT without JWKS verification.
- **`openg2p-awe` chart** — the single Helm chart that deploys the full AWE stack (backend, UI, VirtualService).

## Cross-references

- Keycloak (shared `staff` realm, `commons-keycloak` chart, `keycloak-init` subchart)
- OpenG2P commons bundle / commons deployment model
- Registry (caller module, `registry-staff-portal` used as an example client-role `client:` value)
- PBMS (caller module, cited as another AWE consumer)
- Istio (VirtualService / Gateway templates used by the AWE chart)
- Audit Manager (referenced for long-term retention of policy-change audit events)
- `awe` repository on GitHub (`OpenG2P/awe`, `develop` branch)
- `config/default.yaml` (canonical configuration reference file in the `awe` repo)
- Approval Workflow Engine technical architecture page (referenced for deployment topology trade-offs)

## Notes for synthesis

- The source explicitly notes the Helm chart's inclusion in the commons bundle is **pending** — any entity page should flag this as in-progress rather than complete.
- The source states AWE is "one shared instance per environment" as the default but acknowledges a per-module dedicated instance as a valid alternative; the architecture trade-offs are documented in the technical-architecture page (not this source).
- FGAP (Fine-Grained Admin Permissions) is mentioned as a Keycloak variant that requires additional manual grants beyond what `keycloak-init` handles; entity synthesis should note this as an operator concern.
- The `module` config key (`awe.module`, default `"default"`) is described as "logical caller module this deployment serves" embedded in audit events — this implies that a shared AWE instance uses `"default"` and a per-module instance would set this to the module name, but the source does not spell out the full convention.
- The `why public client` explanation is unusually detailed and opinionated; it is worth surfacing in any entity page covering AWE's Keycloak integration as operator-guidance content.
