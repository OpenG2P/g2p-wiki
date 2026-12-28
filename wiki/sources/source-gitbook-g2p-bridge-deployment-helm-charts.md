---
title: G2P Bridge Helm Chart
type: source
slug: source-gitbook-g2p-bridge-deployment-helm-charts
sources:
  - gitbook/g2p-bridge/deployment/helm-charts.md
related: []
tags:
  - g2p-bridge
  - helm
  - deployment
  - kubernetes
  - celery
  - redis
  - keycloak
  - postgresql
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: 64520e249dab812c84f8c5a936d8d6613cb5cb36a9d8afbd14e24b284c9e8c9c
source_urls:
  - 'https://docs.openg2p.org/products/g2p-bridge/deployment/helm-charts'
---
## Origin

GitBook documentation page at `gitbook/g2p-bridge/deployment/helm-charts.md` in the OpenG2P documentation repository. Describes the single consolidated Helm chart (`openg2p-bridge`) found at `https://github.com/OpenG2P/g2p-bridge/tree/develop/deployment/charts/openg2p-bridge`.

## Summary

The entire G2P Bridge subsystem installs from a single Helm chart (`openg2p-bridge`) in the `g2p-bridge` repository. The chart deploys the Partner API, Beneficiary-Portal API, Celery beat producer and workers, Redis, the PostgreSQL database/role, Keycloak client, and an optional Example Bank simulator — all from one `helm install`. The chart depends on a shared `commons` environment for PostgreSQL and Istio gateway. It supports two disbursement modes: pure digital cash (no PBMS/Registry needed) and in-kind disbursements (geo targeting, warehouse and agency allocation, requires PBMS and Registry), gated by a single `global.g2pBridgeInKindEnabled` switch. Namespace-derived hostnames, Rancher-ready `questions.yaml`, and self-healing DB migration/password-sync are built-in operational features.

## Key claims

- The chart is a single consolidated chart — no separate charts per service and no separate chart for the Example Bank; one `helm install` brings up the complete subsystem.
- The chart requires the `commons` release to already be in place, providing shared PostgreSQL and Istio gateway.
- The Example Bank simulator is bundled and toggled via `exampleBank.enabled`; it should be disabled for production.
- Pure digital cash transfer requires neither PBMS nor Registry; the sponsor/treasury account is set entirely in Helm values.
- In-kind disbursements (goods/services) are gated behind `global.g2pBridgeInKindEnabled: true` and require PBMS and Registry databases.
- Database and role names are derived from the Helm release name (dashes become underscores): release `g2p-bridge` → database `g2p_bridge`, role `g2p_bridge_user`.
- API images run `migrate && serve` — a fail-loud pattern: schema migration failure causes pod crash-loop rather than silent serving of a un-migrated DB.
- A pre-upgrade `db-password-sync` hook (`dbPasswordSync.enabled`, default `true`) re-syncs DB role passwords to their Secrets before apps start, preventing authentication failures across reinstalls.
- Partner signature verification uses the Partner Manager (PM) service (`GET /keys`, unauthenticated at runtime) as the crypto backend (`global.g2pBridgeCryptoBackend: partner-mgmt`).
- The bundled demo signing key (`.p12`) is public/test-only; production deployments must supply their own.
- Allowed JWS signature algorithms for inbound verification are controlled by `global.g2pBridgeCryptoAllowedAlgorithms` (default `RS256`); `none` and HMAC (`HS*`) are always rejected.
- Ingress hostnames auto-derive from the Kubernetes namespace (e.g., `g2p-bridge.<namespace>.openg2p.org`); `global.namespace` need only be set when the hostname segment must differ from the namespace.
- The chart ships `questions.yaml` for Rancher catalog UI form-based configuration.
- A Superset read-only role (`supersetReadOnly.enabled`) can be provisioned for monitoring dashboards; dashboard loading itself is a manual admin step.
- The bare API base path (e.g., `/api/g2p-bridge/`) returns a 404 by design; use `/docs`, `/ping`, or specific endpoints.
- Complete teardown, including removing the PostgreSQL database and role left behind by `helm uninstall`, requires a bundled uninstall script.
- The Celery beat producer and workers use the same image (`celery`); the chart selects the role at runtime.
- Images are published to Docker Hub as `openg2p/openg2p-bridge-<name>` with the same version as the chart.

## Terminology introduced

- **openg2p-bridge** — the single consolidated Helm chart for the entire G2P Bridge subsystem.
- **Example Bank** — bundled simulator for demonstrating end-to-end digital cash flow; toggled via `exampleBank.enabled`.
- **commons** — shared environment providing PostgreSQL and Istio gateway that the Bridge chart depends on; installed separately before the Bridge chart.
- **commons-postgresql** — the shared PostgreSQL instance in the namespace, used by the Bridge (not a Bridge-owned instance).
- **global.g2pBridgeInKindEnabled** — switch that separates pure digital cash mode (false, no PBMS/Registry needed) from in-kind disbursement mode (true, requires PBMS and Registry).
- **sponsorBankConfigurations.default** — single Helm values block defining the sponsor/treasury account; also seeds the Example Bank.
- **db-password-sync** (`dbPasswordSync.enabled`) — pre-upgrade hook that re-syncs DB role passwords to their Kubernetes Secrets.
- **pm-seed Job** — Kubernetes Job that onboards test partners in Partner Manager during trial installs; controlled by `global.testPartnerEnabled`.
- **partner-mgmt** — crypto backend value that directs the Bridge to verify partner signatures against keys fetched from the Partner Manager service.
- **questions.yaml** — Rancher catalog form descriptor; exposes all changeable chart values as form fields in the Rancher UI.
- **keycloak-init** — subchart that creates the `g2p-bridge` OIDC client in Keycloak and stores its secret.
- **postgres-init** — subchart that creates the Bridge database and role (and Example Bank DB when enabled) inside `commons-postgresql`.

## Cross-references

- Partner Manager (PM) service — used for signature verification key fetching (`GET /keys`); also target of `pm-seed` Job for test partner onboarding.
- PBMS (Programme/Beneficiary Management System) — required only when `g2pBridgeInKindEnabled: true`.
- Registry — required only when `g2pBridgeInKindEnabled: true`.
- SPAR — the Bridge signs its outbound resolve requests to SPAR using the `.p12` signing key; controlled by `global.g2pBridgeSparSignRequestsEnabled`.
- Keycloak — OIDC client provisioned via `keycloak-init` subchart; needed for the `pm-seed` onboarding step.
- OpenG2P Beneficiary Portal — consumes the Beneficiary-Portal API deployed by this chart.
- Superset — optional read-only monitoring dashboard integration; `supersetReadOnly.enabled` provisions the Postgres role.
- Rancher — UI-based deployment flow uses `questions.yaml` from this chart for form generation.
- Istio — Istio gateway provided by `commons` is a prerequisite; chart includes Istio helpers via the `common` subchart.

## Notes for synthesis

- The document references several sibling pages (`deployment/README.md`, `deployment/teardown.md`, `deployment/dashboards.md`, `deployment/keycloak-client.md`, `deployment/partner-signing-key.md`, `deployment/onboarding-partners.md`, `deployment/deployment-of-example-bank.md`, `versions.md`, `products/g2p-bridge/design-specifications/partner-apis.md`) that contain complementary detail; the entity page for G2P Bridge deployment should cross-reference those when available.
- The `local` crypto backend option is described as a "legacy option" with no further detail — may warrant a note in the entity page about deprecation status.
- The document does not specify the chart version or current image tags inline; it defers entirely to the separate `versions.md` page. Any entity or comparison page that needs version pinning should source from that page.
- The claim that `none` and HMAC (`HS*`) algorithms are "always rejected" (regardless of `g2pBridgeCryptoAllowedAlgorithms`) is a notable security invariant worth capturing in a concept or entity page on signature verification.
- The relationship between the `pm-seed` Job requiring a `partner_manager` Keycloak client and the Bridge's runtime unauthenticated key fetch from PM is subtle and potentially confusing — worth clarifying in the entity page that the Keycloak dependency is onboarding-time only, not runtime.

## Links in the source

- [openg2p-bridge](https://github.com/OpenG2P/g2p-bridge/tree/develop/deployment/charts/openg2p-bridge)
