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
  - operations
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: d67a7aa92203c85cfd4b7780e50863776bc2d06b94ae86f3fadae8e5ce8b39d7
source_urls:
  - https://docs.openg2p.org/platform/platform-services/approval-workflow-engine/deployment
---
## Origin

GitBook page at `gitbook/platform/platform-services/approval-workflow-engine/deployment.md` — the official deployment guide for the Approval Workflow Engine (AWE).

## Summary

The document covers every stage of AWE deployment: local development via Docker Compose (three services: Postgres, backend `awe`, admin SPA `awe-ui`), Helm chart installation on Kubernetes, Keycloak prerequisites and what the `keycloak-init` subchart provisions automatically, a full configuration reference keyed under `awe:` in [`config/default.yaml`](https://github.com/OpenG2P/awe/blob/develop/config/default.yaml), an operational runbook for common stuck-delivery and stuck-stage scenarios, and security considerations. AWE is designed as a single shared instance per environment serving all caller modules (Registry, PBMS, etc.), with `policy_key` namespacing by module as the coordination convention. The Helm chart deploys two Deployments (backend + admin SPA) behind a single Istio VirtualService, deriving most per-environment settings from a small set of `global.*` values.

## Key claims

- Docker Compose local dev starts Postgres, `awe` (FastAPI backend), and `awe-ui` (nginx-served admin SPA) with a single `docker compose up --build`. Dev-mode auth accepts any unsigned JWT because `keycloak.issuer` is empty in [`config/default.yaml`](https://github.com/OpenG2P/awe/blob/develop/config/default.yaml); the Helm chart sets a non-empty issuer to enforce JWKS signature verification in production.
- The `openg2p-awe` Helm chart ships two Deployments (`awe` backend and `awe-ui` SPA) plus one Istio VirtualService routing `/v1/awe/` to the backend and `/` (catch-all) to the UI on a shared hostname, eliminating CORS requirements.
- AWE is deployed once per environment as a commons service alongside `commons-postgresql` and `commons-keycloak`; per-module dedicated instances are possible but non-default.
- The `keycloak-init` subchart automatically provisions two Keycloak clients in the shared `staff` realm: `awe-admin-portal` (public OIDC client for the SPA, with `AWE_ADMIN` and `AWE_VIEWER` roles) and `awe-admin-resolver` (confidential service-account client for Keycloak admin API calls).
- `awe-admin-portal` must be a public client (no `client_secret`) because SPAs cannot protect secrets; it uses PKCE instead, per RFC 7636 and OAuth 2.0 BCP.
- The `awe-admin-resolver` service account needs three Keycloak `realm-management` roles: `view-users`, `view-clients`, and `query-groups`. In realms with Fine-Grained Admin Permissions (FGAP) enabled, additional per-client `view` grants are required.
- Approver rules of type `role:` support both realm-level roles and client-level roles (via a `client:` field that triggers a `clientId` → UUID lookup).
- All configuration keys live under `awe:` in [`config/default.yaml`](https://github.com/OpenG2P/awe/blob/develop/config/default.yaml); env-var overrides use the `AWE__` prefix with `__` as separator.
- Webhook retries use a five-element backoff list (60 s, 300 s, 900 s, 3600 s, 21600 s) for up to six total attempts before marking a delivery `exhausted`; manual recovery requires a direct Postgres UPDATE to reset `status`, `attempt`, and `next_attempt_at`.
- Webhook signing secrets are stored per-caller in `callback_secret` and rotated by inserting a new active row and marking the old one `rotated` — no in-process cache to invalidate.
- A dedicated `uninstall-awe.sh` script (eight ordered steps) is required for full teardown because `helm uninstall` leaves behind Postgres resources, Helm-hook Jobs, and `resource-policy: keep` Secrets.
- `awe-admin` is a global role granting access to every module's policies and the combined audit log; the recommendation is to hold it with a single central (commons) team.
- Policy change authorship is recorded in `approval_policy.created_by`; the document recommends pairing AWE with Audit Manager for long-term retention.

## Terminology introduced

- **AWE** — Approval Workflow Engine; the service described throughout.
- **`awe-admin-portal`** — the public Keycloak OIDC client for the AWE admin SPA.
- **`awe-admin-resolver`** — the confidential Keycloak service-account client AWE uses to resolve `role:` and `group:` approver rules via Keycloak admin API.
- **`AWE_ADMIN` / `AWE_VIEWER`** — Keycloak client roles on `awe-admin-portal` granting full read-write and read-only access respectively to AWE.
- **Dev-mode auth** — configuration state where `keycloak.issuer` is empty, causing AWE to accept any unsigned JWT; explicitly prohibited in production.
- **`on_empty`** — a policy-stage setting governing behaviour when no approvers resolve (implied by runbook reference to `on_empty=block`).
- **`callback_secret`** — the Postgres table holding per-caller webhook signing secrets.
- **`exhausted`** — terminal status for a webhook delivery that has consumed all retry attempts.
- **`keycloak-init` subchart** — Helm subchart responsible for provisioning Keycloak clients and service-account roles on install.
- **`postgres-init` subchart** — Helm subchart that creates the AWE database and user in a shared Postgres server.
- **PKCE** — Proof Key for Code Exchange (RFC 7636); the mechanism AWE's public SPA client uses instead of a client secret.
- **FGAP** — Fine-Grained Admin Permissions; a Keycloak feature that requires additional per-client grants for the resolver service account.
- **`policy_key`** — globally unique identifier for an approval policy across the shared AWE instance; modules are expected to namespace with a prefix (e.g., `registry.*`).

## Cross-references

- Approval Workflow Engine (AWE) — the service being deployed.
- Keycloak — identity provider; shared `staff` realm is a prerequisite, managed by the commons-keycloak chart.
- Registry and PBMS — caller modules expected to share the single AWE instance.
- Audit Manager — referenced for long-term retention of AWE admin-action audit events.
- Istio — service mesh providing the VirtualService / Gateway for in-cluster routing.
- commons-postgresql and commons-keycloak — shared infrastructure services AWE depends on.
- Technical Architecture page (`technical-architecture.md#deployment-topology-shared-per-environment-default`) — cross-referenced for deployment topology trade-offs.

## Notes for synthesis

- The document implies AWE has its own entity page covering architecture; this deployment page is specifically operational. Entity synthesis should confirm the `awe` entity page covers the deployment topology and Keycloak integration model described here.
- The `on_empty` stage setting is mentioned in the runbook but not formally defined in this document — the full policy schema is presumably in a separate API or data-model document.
- The claim that AWE will eventually join the OpenG2P commons bundle is flagged as pending packaging work — not yet done as of this source.
- The uninstall script path (`./scripts/uninstall-awe.sh`) is from the `awe` repo, not the Helm chart repo — synthesis of the AWE entity page should note this operational tooling lives in the source repo.
- Dev-mode auth risk is called out twice (in the Docker Compose section and in Security considerations), suggesting it has been a real operational hazard worth flagging prominently in any entity or concept page covering AWE security.

## Links in the source

- [helm values](https://github.com/OpenG2P/awe/blob/develop/helm/openg2p-awe/values.yaml)
