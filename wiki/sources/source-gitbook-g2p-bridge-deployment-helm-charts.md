---
title: G2P Bridge Deployment — Helm Chart
type: source
slug: source-gitbook-g2p-bridge-deployment-helm-charts
sources:
  - gitbook/g2p-bridge/deployment/helm-charts.md
related:
  - entity-g2p-bridge
  - entity-partner-management
  - entity-pbms
  - entity-spar
  - entity-keycloak-init
  - entity-postgres-init
tags:
  - g2p-bridge
  - helm
  - deployment
  - kubernetes
  - celery
  - example-bank
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: 3a60760324b3262a2ea09e7708e3775c4ec13f7ea34c24db2bf6a0da0f928aef
source_urls:
  - 'https://docs.openg2p.org/latest/g2p-bridge/deployment/helm-charts'
---
## Origin

GitBook page at `gitbook/g2p-bridge/deployment/helm-charts.md` — the deployment reference for the single consolidated `openg2p-bridge` Helm chart.

## Summary

The source documents the `openg2p-bridge` Helm chart, which installs the complete G2P Bridge subsystem in a single `helm install`. It deploys Partner API, Beneficiary-Portal API, Celery beat producer and workers, Redis, a PostgreSQL database and role (inside the shared `commons-postgresql`), a Keycloak OIDC client, and optionally a bundled Example Bank simulator. A single switch (`global.g2pBridgeInKindEnabled`) separates pure digital cash mode (no PBMS or Registry required) from in-kind disbursement mode (which requires both). The chart is Rancher-ready via a `questions.yaml` form, auto-derives ingress hostnames from the install namespace, and includes a pre-upgrade `db-password-sync` hook to keep database role passwords in sync with their Secrets across reinstalls. Production use requires replacing the bundled demo `.p12` signing key and disabling the trial `pm-seed` Job.

## Key claims

- A single `helm install` of `openg2p-bridge` brings up the complete G2P Bridge subsystem; there are no longer separate per-service charts.
- Pure digital cash disbursements require neither the PBMS nor the Registry database; in-kind disbursements (goods/services) are gated behind `global.g2pBridgeInKindEnabled: true`, which then requires both.
- The bundled Example Bank simulator is toggled with `exampleBank.enabled` and should be disabled for production.
- Ingress hostnames auto-derive from the Kubernetes install namespace (e.g. `g2p-bridge.<namespace>.openg2p.org`); `global.namespace` need only be set when the hostname segment must differ from the namespace.
- Database and role names are derived from the Helm release name with dashes converted to underscores (NSR naming convention); the Bridge does not create its own PostgreSQL instance but uses `commons-postgresql`.
- A pre-upgrade `dbPasswordSync.enabled` hook (default `true`) re-syncs Bridge and Example Bank DB role passwords to their Secrets before app startup, preventing migration authentication failures across reinstalls.
- A pod stuck in `CrashLoopBackOff` on install typically indicates a DB problem (schema migration fails loud), not an infrastructure issue.
- Container images moved from Docker Hub (`openg2p/openg2p-bridge-*`) to the GitLab Container Registry (`registry.gitlab.com/openg2p/g2p-bridge/g2p-bridge/<name>`) with the GitLab migration.
- Partner signature verification uses the `partner-mgmt` crypto backend, which fetches keys from Partner Manager via `GET /keys` without Keycloak at runtime; `RS256` is the default allow-listed algorithm.
- The bundled demo signing key (`.p12`, mode `demo`) is public/test-only — production deployments must supply their own key via `inline` or `existing` mode.
- `global.testPartnerEnabled: true` runs a `pm-seed` Job to onboard test partners in Partner Manager; this must be set `false` for production.
- `helm uninstall` alone does not fully clean up — the PostgreSQL database and role persist and require the bundled uninstall script.
- A `supersetReadOnly.enabled` flag can provision a read-only Postgres role and Secret for Superset dashboard integration.

## Terminology introduced

- `openg2p-bridge` — the single consolidated Helm chart for the entire G2P Bridge subsystem.
- `global.g2pBridgeInKindEnabled` — Helm value that switches between digital cash mode (false) and in-kind disbursement mode (true).
- `exampleBank.enabled` — Helm value toggling the bundled Example Bank simulator.
- `dbPasswordSync` / `db-password-sync` — pre-upgrade Helm hook that re-syncs DB role passwords to Kubernetes Secrets before the API pods start.
- `pm-seed` Job — Kubernetes Job run during trial installs that onboards test partners (including `PARTNER_G2P_BRIDGE`) in Partner Manager.
- `questions.yaml` — Rancher catalog form definition that exposes all changeable Helm values as UI fields.
- `global.g2pBridgeCryptoBackend` — selects the crypto backend for inbound partner signature verification; `partner-mgmt` (default) vs legacy `local`.
- `global.g2pBridgeSigningKey.mode` — controls the source of the outbound `.p12` signing key: `demo` (bundled test key), `inline` (value in Helm), or `existing` (pre-existing Secret).
- `global.g2pBridgeCryptoAllowedAlgorithms` — allow-list of JWS algorithms accepted for inbound partner signatures; `none` and HMAC are always rejected.

## Cross-references

- G2P Bridge — the subsystem this chart deploys.
- Partner Manager (PM) — provides key-fetch endpoint (`GET /keys`) for inbound partner signature verification; also requires a `partner_manager` Keycloak client for the `pm-seed` onboarding Job.
- PBMS — required when `g2pBridgeInKindEnabled: true`.
- Social Registry — required when `g2pBridgeInKindEnabled: true`.
- SPAR — receives outbound resolve requests signed by the Bridge using the `.p12` key.
- Keycloak — OIDC client (`g2p-bridge`) provisioned by the `keycloak-init` subchart.
- Beneficiary Portal — served by the `bene-portal-api` workload deployed by this chart.
- commons-postgresql — shared PostgreSQL instance into which the `postgres-init` subchart creates the Bridge database and role.
- Superset — optional monitoring dashboard integration via the `supersetReadOnly` flag.
- OpenG2P Helm commons library — the `common` subchart providing naming, image, and Istio helpers.
- Example Bank — bundled digital cash simulator seeded with treasury account data from `global.sponsorBankConfigurations.default`.

## Notes for synthesis

- The source references several sibling GitBook pages (Versions, Deployment README, Keycloak Client, Partner Signing Key, Onboarding Partners, Example Bank & Treasury Account, Dashboards, Teardown) that carry additional operational detail and should be ingested separately.
- The `partner-mgmt` crypto backend contacts PM without Keycloak at runtime; Keycloak is only involved during the `pm-seed` onboarding Job. This asymmetry (runtime keyless vs. onboarding-time Keycloak) may be non-obvious to operators and is worth calling out in the entity page.
- `helm uninstall` leaving behind the PostgreSQL database/role is a meaningful operational footgun — the entity page for G2P Bridge should note that teardown requires the bundled script, not just Helm.
- The "digital cash without PBMS/Registry" claim defines the minimal viable deployment footprint and is architecturally significant; the entity page should surface it explicitly.
