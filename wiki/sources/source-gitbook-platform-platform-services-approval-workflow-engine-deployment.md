---
title: Approval Workflow Engine — Deployment Guide
type: source
slug: source-gitbook-platform-platform-services-approval-workflow-engine-deployment
sources:
  - gitbook/platform/platform-services/approval-workflow-engine/deployment.md
related:
  - concept-approval-workflow
  - concept-openg2p-deployment
tags:
  - deployment
  - approval-workflow-engine
  - helm
  - keycloak
  - docker-compose
  - kubernetes
created: 2026-05-07T00:00:00.000Z
updated: 2026-05-07T00:00:00.000Z
confidence: high
source_hash: 6e1734f203aa006729ad7093c844d24059ad201ac10602ad2cecd149863a4686
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/approval-workflow-engine/deployment
---
## Origin

GitBook page at `gitbook/platform/platform-services/approval-workflow-engine/deployment.md`.

## Summary

This source is the deployment guide for the Approval Workflow Engine (AWE), covering local development via Docker Compose, Kubernetes installation via Helm chart, full configuration reference, Keycloak integration details, an operational runbook, and security considerations. The `openg2p-awe` Helm chart ships two Deployments (backend `awe` and admin SPA `awe-ui`) plus a single Istio VirtualService on a shared hostname, eliminating CORS issues. Keycloak integration provisions two clients in the shared `staff` realm — a public OIDC client for the admin SPA and a confidential service-account client for admin API calls — with the `keycloak-init` subchart automating client-secret sync and role grants. Dev mode disables JWT signature verification by leaving `keycloak.issuer` empty; the Helm chart always sets a non-empty issuer in production. `helm uninstall` intentionally leaves several shared resources behind, requiring a dedicated teardown script for a full cleanup.

## Key claims

- Local Docker Compose starts three services: Postgres, the backend (`awe`), and the admin SPA (`awe-ui`, nginx-served); dev-mode auth accepts any unsigned JWT when `keycloak.issuer` is empty — never safe for production.
- The `openg2p-awe` Helm chart deploys `awe` and `awe-ui` as separate Deployments plus one Istio VirtualService that routes `/v1/awe/` to the backend and `/` to the UI on the same hostname; same-origin means no CORS configuration is needed.
- The `keycloak-init` subchart provisions two clients in the shared `staff` realm: `awe-admin-portal` (public client, browser OIDC + PKCE, carries `AWE_ADMIN` and `AWE_VIEWER` roles) and `awe-admin-resolver` (confidential, client-credentials flow for Keycloak admin API calls by the backend).
- `awe-admin-portal` must be a public client because browser SPAs cannot store a client secret safely; flipping it to confidential also breaks CORS because Keycloak's `webOrigins: ["+"]` shorthand expands only from non-wildcard redirect URIs.
- The `awe-admin-resolver` service account is granted `view-users`, `view-clients`, and `query-groups` realm-management roles so AWE can resolve `role:` and `group:` approver rules at request-creation time; if Fine-Grained Admin Permissions (FGAP) are enabled on the realm, additional per-client grants are required and are not automated.
- Role approver rules can target either a realm role or a client role (identified by `client:` field); AWE resolves the current member list at request creation and stores user IDs as that stage's candidate approvers.
- `helm uninstall` leaves shared resources behind by design (the Postgres database/role, keycloak-init Secrets annotated `resource-policy: keep`, hook Jobs); the `scripts/uninstall-awe.sh` script performs an eight-step full teardown with a `--dry-run` flag.
- All configuration keys live under `awe:` in `config/default.yaml`; environment-variable overrides use the `AWE__` prefix with `__` as the nested separator (e.g., `AWE__WEBHOOK__MAX_ATTEMPTS=10`).
- A delivery stuck in `exhausted` (after ~24 hours on the default backoff schedule) can be reset by updating `status='pending'`, `attempt=0`, `next_attempt_at=now()` in the `webhook_delivery` table.
- Webhook signing-secret rotation is zero-downtime: insert a new `callback_secret` row with `status=active` for the same caller, flip the old row to `status=rotated`; AWE loads the secret per-delivery with no in-process cache to bust.
- `awe-admin` role gates policy CRUD and request cancellation; task decisions require the token `sub` to match the task's `assignee` (or `awe-admin` as an ops escape hatch); policy audit pairs with Audit Manager for long-term retention.

## Terminology introduced

- **Dev mode auth** — AWE behavior when `keycloak.issuer` is empty: accepts any unsigned JWT; must never run in production.
- **`AWE_ADMIN`** — Keycloak client role on `awe-admin-portal` granting full policy CRUD, request cancellation, and delivery retry.
- **`AWE_VIEWER`** — Keycloak client role on `awe-admin-portal` granting read-only access to policies, requests, events, deliveries, and audit log.
- **`awe-admin-resolver`** — Confidential Keycloak client used by the AWE backend as a service account to call the Keycloak admin API for approver resolution.
- **`awe-admin-portal`** — Public OIDC Keycloak client for the bundled admin SPA.
- **`status=exhausted`** — Terminal delivery state reached after `max_attempts` retries; requires manual SQL to reset.
- **`on_empty=block`** — Policy stage behavior when no approvers are resolved: blocks the request rather than auto-approving or auto-rejecting.
- **FGAP (Fine-Grained Admin Permissions)** — Optional Keycloak feature that restricts realm-management roles to specific clients; requires additional grants for the resolver service account when enabled.
- **`callback_secret`** — Database table (one row per caller service) holding the HMAC secret used to sign outbound webhook deliveries.
- **`keycloak-init` subchart** — Helm subchart that creates Keycloak clients, provisions client secrets into Kubernetes Secrets, and grants service-account roles on install/upgrade.

## Cross-references

- Approval Workflow Engine (AWE) backend service and admin SPA (`awe-ui`)
- Keycloak — shared `staff` realm provisioned by `commons-keycloak` chart, also used by Registry and PBMS
- `commons-postgresql` — shared Postgres server that AWE's `postgres-init` subchart targets for database creation
- Istio VirtualService / Gateway — required for the chart's ingress templates
- Audit Manager — referenced for long-term retention of AWE policy-change audit events
- Registry and PBMS — mentioned as co-tenants of the `staff` realm and potential owners of client roles that AWE's `role:` rules resolve against

## Notes for synthesis

- The rationale for `awe-admin-portal` being a public client (SPA cannot hold secrets, PKCE is the correct OAuth 2.0 BCP pattern, wildcard redirect URIs break CORS) is non-obvious and worth capturing explicitly in the AWE entity page's Rationale section rather than leaving it as deployment prose.
- The FGAP caveat is a notable operational gotcha: the default realm-management grants are realm-wide reads; environments with FGAP enabled require manual per-client grants that are undocumented here beyond a pointer to the realm owner.
- `helm uninstall` deliberately not cleaning up shared resources is an architectural choice (shared Postgres, shared Keycloak realm) that synthesis should surface when describing AWE's deployment model.
- The `AWE__` / `__` env-var override pattern is the standard pydantic-settings convention; if a concept or comparison page for OpenG2P's configuration pattern exists, this is a data point for it.
- The smoke-test script (policy → activate → request → decide → verify terminal state) is a concise end-to-end contract for the AWE state machine and could inform the state-and-lifecycle section of the AWE entity page.
