---
title: G2P Bridge Helm Chart
type: source
slug: source-gitbook-g2p-bridge-deployment-helm-charts
sources:
  - gitbook/g2p-bridge/deployment/helm-charts.md
related:
  - entity-g2p-bridge
  - entity-keycloak-init
  - entity-openg2p-deployment
  - entity-pbms
  - entity-spar
tags:
  - g2p-bridge
  - helm
  - deployment
  - kubernetes
  - celery
  - redis
  - keycloak
  - postgresql
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: ea2c4fe0ba610dc3fd0a0e58141cd01f9b81d4cc0acd2c398c2659feb2ade394
source_urls:
  - 'https://docs.openg2p.org/latest/g2p-bridge/deployment/helm-charts'
---
## Origin

GitBook page at `gitbook/g2p-bridge/deployment/helm-charts.md`, part of the G2P Bridge deployment guide.

## Summary

The entire G2P Bridge subsystem installs from a single Helm chart (`openg2p-bridge`) in the `g2p-bridge` repository — one `helm install` deploys all services including Partner API, Beneficiary-Portal API, Celery beat producer and workers, Redis, the PostgreSQL database/role, and the Keycloak client. A bundled Example Bank simulator can be toggled on for end-to-end digital cash flow demonstrations. The chart supports two disbursement modes: pure digital cash (no PBMS or Registry required) and in-kind disbursements (gated behind `global.g2pBridgeInKindEnabled`). Ingress hostnames auto-derive from the install namespace, and the chart is Rancher-ready with a `questions.yaml` form. It depends on the shared `commons-postgresql` and Istio gateway from the commons environment, which must be set up before install.

## Key claims

- A single chart (`openg2p-bridge`) deploys the complete G2P Bridge subsystem; there are no separate per-service charts.
- The chart bundles an Example Bank simulator (`exampleBank.enabled`, default `true`) that should be disabled for production.
- Digital cash disbursements require neither PBMS nor Registry; in-kind disbursements (geo targeting, warehouse/agency allocation) require both and are enabled via `global.g2pBridgeInKindEnabled: true`.
- The Bridge database and role names are derived from the Helm release name (dashes → underscores); the chart uses the shared `commons-postgresql`, not its own PostgreSQL instance.
- A pre-upgrade `db-password-sync` hook (`dbPasswordSync.enabled`, default `true`) re-syncs DB role passwords to Secrets before apps start, preventing `CrashLoopBackOff` on reinstall caused by password drift.
- API pods run `migrate && serve` — a fail-loud startup pattern: schema migration failure causes a crash-loop rather than silently serving an un-migrated database.
- Ingress hostnames auto-derive from the install namespace (e.g. `g2p-bridge.<namespace>.openg2p.org`); `global.namespace` is only needed when the hostname segment must differ from the Kubernetes namespace.
- The default crypto backend is `partner-mgmt`: inbound partner signatures are verified against keys fetched from the Partner Manager service (`GET /keys`, unauthenticated). The legacy `keymanager` backend (1.0.0) and `local` backend also exist.
- The bundled demo signing key is public/test-only and must be replaced for production.
- `global.g2pBridgeCryptoAllowedAlgorithms` (default `RS256`) controls allowed JWS algorithms; `none` and HMAC (`HS*`) are always rejected regardless of this setting.
- A `supersetReadOnly.enabled` option provisions a read-only Postgres role for Superset dashboards.
- Teardown requires a bundled uninstall script because `helm uninstall` leaves the PostgreSQL database/role behind.

## Terminology introduced

- **openg2p-bridge** — the single consolidated Helm chart for the entire G2P Bridge subsystem.
- **Example Bank** — a bundled simulator for demonstrating end-to-end digital cash flow; toggled via `exampleBank.enabled`.
- **digital cash mode** — disbursement mode requiring only sponsor/treasury account configuration, no PBMS or Registry.
- **in-kind disbursements** — disbursements of goods/services requiring PBMS and Registry; enabled via `global.g2pBridgeInKindEnabled`.
- **db-password-sync** — a pre-upgrade Helm hook that re-syncs Bridge DB role passwords to Kubernetes Secrets to prevent authentication failures on reinstall.
- **pm-seed Job** — a Kubernetes Job that onboards test partners (including `PARTNER_G2P_BRIDGE`) in Partner Manager during trial setup; disabled via `global.testPartnerEnabled: false` for production.
- **partner-mgmt backend** — the default crypto backend where the Bridge fetches partner public keys from Partner Manager's `GET /keys` endpoint to verify inbound JWS signatures.
- **commons-postgresql** — the shared PostgreSQL instance provided by the commons environment that the Bridge uses rather than running its own.
- **Rancher catalog UI / questions.yaml** — a Rancher-specific mechanism that exposes Helm values as a form in the Rancher UI; the Bridge chart ships this file.

## Cross-references

- G2P Bridge Partner API
- G2P Bridge Beneficiary-Portal API
- G2P Bridge Celery workers (beat producer and workers)
- Partner Manager (PM) service
- OpenG2P commons environment (shared PostgreSQL, Istio gateway)
- PBMS (Programme and Beneficiary Management System)
- Social Registry
- SPAR (Social Payments Account Registry)
- Keycloak (OIDC client provisioning via `keycloak-init` subchart)
- Superset (optional monitoring dashboards via read-only Postgres role)
- Example Bank (bundled simulator)

## Notes for synthesis

- The `partner-mgmt` crypto backend (default since a version after 1.0.0) replaces the legacy `keymanager` backend — synthesis should note this evolution when describing G2P Bridge's security architecture.
- The `fail-loud` migrate-then-serve startup pattern and the `db-password-sync` hook are important operational characteristics that belong in any entity page covering G2P Bridge deployment behaviour.
- The distinction between digital cash mode (self-contained) and in-kind mode (requires PBMS + Registry) is a key architectural boundary worth surfacing in a concept or comparison page.
- The auto-derived hostname convention from Kubernetes namespace is a cross-cutting deployment pattern shared with other OpenG2P charts (NSR convention mentioned for DB naming); worth noting in any comparison of OpenG2P Helm conventions.
