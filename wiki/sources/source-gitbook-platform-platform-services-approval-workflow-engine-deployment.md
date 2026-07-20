---
title: Approval Workflow Engine — Deployment Guide
type: source
slug: source-gitbook-platform-platform-services-approval-workflow-engine-deployment
sources:
  - gitbook/platform/platform-services/approval-workflow-engine/deployment.md
related: []
tags:
  - awe
  - deployment
  - helm
  - keycloak
  - docker-compose
  - approval-workflow
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: 0a555e93964fd62fc5d35592406cef7bd8a71a1ef164bf6840d8c9ec44102a5d
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/approval-workflow-engine/deployment
---
## Origin

GitBook page at `gitbook/platform/platform-services/approval-workflow-engine/deployment.md`, covering local development, Helm chart installation, Keycloak prerequisites, configuration reference, operational runbook, and security considerations for the Approval Workflow Engine (AWE).

## Summary

AWE ships as a single Helm chart (`openg2p-awe`) that deploys two workloads — the FastAPI backend (`awe`) and a nginx-served admin SPA (`awe-ui`) — behind one Istio VirtualService on a shared hostname, routing `/v1/awe/` to the backend and `/` to the UI. AWE is designed to run as **one shared instance per environment**, serving all caller modules (Registry, PBMS, etc.) simultaneously. On install, a `keycloak-init` subchart provisions two Keycloak clients in the shared `staff` realm: a public OIDC client for the SPA (`awe-admin-portal`, using PKCE) and a confidential service-account client (`awe-admin-resolver`) used by the backend to resolve `role:` and `group:` approver rules via the Keycloak admin API. Dev-mode runs with an empty `keycloak.issuer`, accepting unsigned JWTs; the Helm chart always sets a non-empty issuer so production deployments enforce JWKS signature verification. A dedicated `uninstall-awe.sh` script handles full teardown in eight steps, cleaning up resources that `helm uninstall` leaves behind by design.

## Key claims

- `docker compose up --build` starts three services: Postgres, `awe` backend, and `awe-ui` (nginx static build); dev-mode auth accepts any unsigned JWT because `keycloak.issuer` is empty in `config/default.yaml`.
- The Helm chart (`openg2p-awe`, published to the GitLab catalogue at project id `84460547`) deploys two Deployments and one Istio VirtualService; no GitHub Helm repo is used.
- AWE is intended to run as one shared instance per environment; per-module dedicated instances are an explicit alternative trade-off documented in the architecture page.
- `keycloak-init` subchart provisions `awe-admin-portal` (public OIDC client, browser PKCE flow) and `awe-admin-resolver` (confidential client credentials flow) in the shared `staff` realm.
- `awe-admin-resolver` service account requires three `realm-management` roles: `view-users`, `view-clients`, `query-groups`; on realms with Fine-Grained Admin Permissions (FGAP), per-client `view` grants must be added manually.
- `role:` approver rules support both realm roles and client roles (with optional `client:` field); AWE resolves members at request-creation time and stores resulting user IDs as task assignees.
- `awe-admin-portal` must be a public client (Client authentication Off) because SPAs cannot protect a `client_secret`; PKCE provides equivalent security.
- Policy keys are globally unique across the shared instance; callers must namespace them by module prefix (e.g., `registry.*`, `pbms.*`).
- `AWE_ADMIN` and `AWE_VIEWER` roles are global across all modules' policies; the admin role should be held by a central commons team, not individual module teams.
- Configuration lives under `awe:` in `config/default.yaml`; env-var overrides use `AWE__` prefix with `__` as the nested separator.
- Webhook retries use exponential backoff `[60, 300, 900, 3600, 21600]` seconds with a default of 6 max attempts; a delivery stuck as `exhausted` can be reset by directly updating `webhook_delivery` in Postgres.
- A stage stuck with no tasks indicates stage resolution failure; the cause is readable from `approval_event` rows (e.g., `request_rejected` with `reason=no_approvers_resolved`, or no event meaning a resolver exception).
- Webhook signing secret rotation is zero-downtime: insert a new `status=active` row in `callback_secret` for the same `caller_service`, flip the old row to `status=rotated`; AWE loads the secret per-delivery with no in-process cache.
- TLS is terminated at the Istio gateway; in-cluster traffic between gateway and pod is plain HTTP.
- The AWE Helm chart is expected to join the OpenG2P commons bundle; that packaging is pending as of this document.

## Terminology introduced

- **AWE** — Approval Workflow Engine; the service described by this source.
- **`awe-admin-portal`** — the public Keycloak OIDC client for the AWE admin SPA; uses PKCE, no stored client secret.
- **`awe-admin-resolver`** — the confidential Keycloak service-account client used by the AWE backend to call the Keycloak admin API for resolving `role:` and `group:` approver rules.
- **`AWE_ADMIN`** / **`AWE_VIEWER`** — client roles on `awe-admin-portal` granting full write or read-only access to all policies, requests, and audit log across the shared instance.
- **Dev-mode auth** — configuration state where `keycloak.issuer` is empty; AWE accepts any unsigned JWT. Explicitly unsafe for production.
- **`policy_key` namespacing** — the convention (unenforced by AWE) that each caller module prefixes its `policy_key` values to avoid collisions on the shared instance.
- **`exhausted` delivery** — a webhook delivery that has consumed all configured retry attempts without a successful acknowledgement.
- **`on_empty`** — a per-stage policy setting controlling behaviour when approver resolution returns no candidates; `on_empty=block` causes stage resolution to stall.
- **commons bundle** — the shared set of infrastructure charts (commons-postgresql, commons-keycloak, etc.) that AWE is expected to join.
- **FGAP** — Keycloak Fine-Grained Admin Permissions; requires per-client `view` grants for the resolver service account beyond the default realm-management roles.

## Cross-references

- Registry (caller module; namespaces policy keys under `registry.*`)
- PBMS (caller module; namespaces policy keys under `pbms.*`)
- Keycloak (shared `staff` realm; `keycloak-init` subchart provisions AWE clients)
- commons-keycloak (owns the `staff` realm; AWE adds clients to it but does not own the realm)
- commons-postgresql (shared Postgres server; AWE's `postgres-init` subchart creates the database within it)
- Audit Manager (recommended pair for long-term retention of AWE admin-action audit events)
- Istio (VirtualService / Gateway templates used by the chart)
- AWE technical architecture page (cross-referenced for deployment topology trade-offs between shared and per-module instances)

## Notes for synthesis

- The source explicitly documents that the AWE Helm chart is **not** yet part of the commons bundle — this is a known gap / pending work, not an oversight.
- The `awe-admin-portal` public-client design includes a detailed justification (OAuth 2.0 BCP, RFC 8252, RFC 7636); the entity page should carry this rationale rather than just asserting the configuration.
- The shared-instance model has concrete operational conventions (policy key namespacing, global admin role) that are unenforced by AWE itself — worth surfacing in the entity page's Rationale or State/Lifecycle sections.
- The FGAP caveat (realm-wide reads vs. per-client grants) is a potential operational footgun for adopters with locked-down Keycloak realms; worth flagging in the entity page.
- Dev-mode auth (empty issuer) and the production guard (non-empty issuer from Helm values) are a security-critical invariant — the entity page should emphasise it clearly.
- The uninstall script's eight-step sequence reveals which resources outlive `helm uninstall`; this is useful context for operators and worth preserving in the entity page's Deployment shape section.
