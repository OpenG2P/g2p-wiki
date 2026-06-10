---
title: Approval Workflow Engine — Deployment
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
  - operational-runbook
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 6e1734f203aa006729ad7093c844d24059ad201ac10602ad2cecd149863a4686
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/approval-workflow-engine/deployment
---
## Origin

GitBook page at `platform/platform-services/approval-workflow-engine/deployment.md` — the official deployment guide for the Approval Workflow Engine (AWE).

## Summary

The document is a comprehensive deployment guide for AWE, covering local development via Docker Compose and hot-reload setups, production Kubernetes installation via the `openg2p-awe` Helm chart, a full Keycloak integration specification (two clients, two roles, service-account permissions), a configuration reference for all backend settings, an operational runbook for common failure scenarios, and a security checklist. The Helm chart deploys two Deployments (backend and admin SPA) behind a single Istio VirtualService. Keycloak provisioning is handled entirely by a bundled `keycloak-init` subchart on install, with no manual post-install steps required for the standard `staff`-realm configuration. A dedicated uninstall script handles the eight-step teardown of shared resources that `helm uninstall` leaves behind. Dev-mode auth (empty `keycloak.issuer`) is the local default and is explicitly prohibited in production, where the Helm chart forces a non-empty issuer and JWKS verification.

## Key claims

- `docker compose up --build` starts three services — Postgres, backend (`awe`), admin SPA (`awe-ui`) — sufficient for full local smoke testing.
- In dev mode the `keycloak.issuer` is empty, causing the service to accept any unsigned JWT; the Helm chart always sets a non-empty issuer in production, making this misconfiguration unreachable by default.
- The Helm chart deploys exactly two Kubernetes Deployments (`awe` backend, `awe-ui` SPA) sharing one Istio VirtualService on `global.aweHostname`; the `/v1/awe/` prefix routes to the backend, `/` to the UI, eliminating CORS requirements.
- The `keycloak-init` subchart provisions two Keycloak clients: `awe-admin-portal` (public OIDC, browser PKCE flow, carries `AWE_ADMIN` and `AWE_VIEWER` client roles) and `awe-admin-resolver` (confidential service-account, used by the backend pod for Keycloak admin API calls).
- `awe-admin-portal` must be a public client because browser SPAs cannot keep a client secret; PKCE is the recommended substitute per RFC 7636 and OAuth 2.0 Security BCP.
- The `awe-admin-resolver` service account is granted three `realm-management` roles: `view-users`, `view-clients`, `query-groups` — these are realm-wide reads covering all clients, including Callers' clients (Registry, Social Registry, etc.).
- Approver rules of type `role:` support both realm roles and client roles; for client roles AWE does a `clientId → UUID` lookup at request-creation time and snapshots the current member list as candidate approvers.
- All backend configuration is under `awe:` in `config/default.yaml`; env-var overrides use the `AWE__` prefix with `__` as a nested separator.
- Webhook dispatch is configurable: default 6 attempts with an exponential-ish backoff of `[60, 300, 900, 3600, 21600]` seconds.
- The uninstall script runs eight ordered steps including optional Keycloak client deletion; resources left behind by `helm uninstall` include the Postgres database/role, `hook-delete-policy: before-hook-creation` Jobs, and keycloak-init Secrets annotated `helm.sh/resource-policy: keep`.
- The `awe-admin-resolver` client secret must be injected via `envVarsFrom` from a Kubernetes Secret; it must never be committed to values files.
- Webhook signature validation is the caller's responsibility: callers must reject deliveries without a valid `X-Approval-Signature` and deduplicate on `event_id` to block replays.
- TLS is terminated at the Istio gateway; in-cluster traffic between gateway and pod is plain HTTP.

## Terminology introduced

- **AWE** — Approval Workflow Engine; the service this document describes.
- **dev-mode auth** — configuration where `keycloak.issuer` is empty, causing AWE to accept any unsigned JWT; only valid for local development.
- **`awe-admin-portal`** — the public OIDC Keycloak client serving the bundled admin SPA.
- **`awe-admin-resolver`** — the confidential Keycloak service-account client used by the AWE backend to resolve `role:` and `group:` approver rules via the Keycloak admin API.
- **`AWE_ADMIN`** — client role granting full read/write access (policy CRUD, request cancel, delivery retry).
- **`AWE_VIEWER`** — client role granting read-only access (policies, requests, events, deliveries, audit log).
- **`staff` realm** — shared Keycloak realm that AWE provisions its clients into; created by `commons-keycloak`, not AWE.
- **`keycloak-init` subchart** — bundled Helm subchart that creates and configures AWE's Keycloak clients and service-account roles on chart install.
- **`postgres-init` subchart** — bundled Helm subchart that creates the AWE database and user in the shared Postgres instance.
- **`on_empty`** — policy stage setting controlling behaviour when a stage resolves to zero approvers (`block` stalls the request; other values may auto-approve or auto-reject).
- **Fine-Grained Admin Permissions (FGAP)** — optional Keycloak realm feature requiring additional per-client `view` grants for the resolver service account.
- **`exhausted`** — terminal `webhook_delivery` status reached after all retry attempts are consumed.
- **`callback_secret`** — Postgres table holding per-caller webhook signing secrets; rotated by inserting a new active row.

## Cross-references

- Approval Workflow Engine (AWE) — the service this guide deploys.
- OpenG2P Registry — a Caller that deploys its own AWE instance (`registry-awe`); `registry-staff-portal` is used as an example client-role rule target.
- Social Registry — listed as another Caller sharing the `staff` Keycloak realm.
- PBMS — listed as another system sharing the `staff` Keycloak realm.
- Audit Manager — referenced as the companion service for long-term retention of AWE policy-change audit events.
- Keycloak (commons-keycloak) — shared IdP whose `staff` realm AWE provisions into; the commons-keycloak chart creates the realm itself.
- Istio — required for the VirtualService and gateway that expose both AWE services under a single hostname.

## Notes for synthesis

- The document describes a "per-module install" pattern (one AWE deployment per Caller such as Registry, Social Registry) but the architecture reasoning for this split is not fully explained here — cross-reference with the AWE architecture page for rationale.
- The `on_empty` setting is mentioned in the runbook (`on_empty=block`) but never formally defined in the configuration reference; synthesis should flag this as a gap.
- The `awe-admin-resolver` service account has realm-wide user/group/client reads across all clients in the `staff` realm. This is noted as a potential concern when Fine-Grained Admin Permissions (FGAP) are enabled, but the document does not quantify the blast radius or suggest least-privilege alternatives.
- The uninstall script path `./scripts/uninstall-awe.sh` is referenced but the script itself is not part of this source; synthesis should not assert details about the script beyond what this page states.
- The smoke-test JWT in the document is a development-only unsigned token; it is NOT a real secret and should not be flagged as one.
