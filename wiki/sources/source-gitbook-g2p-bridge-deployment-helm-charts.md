---
title: 'G2P Bridge Deployment: Helm Chart'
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
  - infrastructure
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 49990bc958a8385376feb1e301b9c233aa39f0d247a2d18a4bdcbb7f05e1afa5
source_urls:
  - https://docs.openg2p.org/products/g2p-bridge/deployment/helm-charts
---
## Origin

GitBook page at `gitbook/g2p-bridge/deployment/helm-charts.md`, part of the G2P Bridge deployment documentation.

## Summary

The G2P Bridge subsystem installs from a single consolidated Helm chart (`openg2p-bridge`) in the `g2p-bridge` repository — one `helm install` brings up the complete working subsystem including all APIs, Celery beat/workers, Redis, database initialisation, Keycloak client, and an optional Example Bank simulator. The chart depends on a shared `commons` environment that provides PostgreSQL (via `commons-postgresql`) and an Istio gateway; it does not provision its own database server. For pure digital cash disbursements, neither the PBMS nor the Registry is required; in-kind disbursements (goods/services) are gated behind a single `global.g2pBridgeInKindEnabled` flag. Partner signature verification fetches public keys from the Partner Manager (PM) service at runtime. The chart ships a `questions.yaml` for Rancher-driven installation via a UI form, though CLI install is supported.

## Key claims

- The chart `openg2p-bridge` is the single chart for the entire G2P Bridge subsystem — there are no per-service charts and no separate Example Bank chart.
- Workloads deployed: Partner API, Beneficiary-Portal API, Celery beat producer, Celery workers, and optionally Example Bank API and its Celery processes.
- The Celery beat producer and workers use the same image (`celery`); the chart selects the role at runtime.
- Dependency subcharts: `common` (OpenG2P Helm library), `postgres-init` (creates Bridge DB/role in shared PostgreSQL), `redis` (Celery broker/backend), `keycloak-init` (provisions the `g2p-bridge` OIDC client).
- Database naming derives from the Helm release name: dashes become underscores (e.g. release `g2p-bridge` → DB `g2p_bridge`, role `g2p_bridge_user`).
- API images run `migrate && serve` — a fail-loud startup that crash-loops the pod if schema migration fails rather than serving an unmigrated database.
- A pre-upgrade `db-password-sync` hook (`dbPasswordSync.enabled`, default `true`) re-syncs DB role passwords to their Kubernetes Secrets before app startup, preventing authentication failures across reinstalls.
- Pod in `CrashLoopBackOff` on install typically indicates a database problem, not an infrastructure one.
- `global.g2pBridgeInKindEnabled: false` (default) means pure digital cash — PBMS and Registry databases are not required.
- `global.g2pBridgeInKindEnabled: true` enables geo targeting, warehouse and agency allocation, and requires PBMS and Registry databases.
- The sponsor/treasury account is configured via `global.sponsorBankConfigurations.default`; this single block seeds both the Bridge and the Example Bank.
- `exampleBank.enabled: true` by default; must be set `false` for production (where a real sponsor bank is connected instead).
- Ingress hostnames derive from the install namespace by default (e.g. `g2p-bridge.<namespace>.openg2p.org`); `global.namespace` overrides only the hostname segment.
- Crypto backend defaults to `partner-mgmt`: inbound partner signatures are verified against keys fetched from the Partner Manager `GET /keys` endpoint (unauthenticated at runtime).
- `global.g2pBridgeCryptoAllowedAlgorithms` defaults to `RS256`; `none` and HMAC (`HS*`) are always rejected regardless of this setting.
- The Bridge signs its outbound SPAR resolve requests using a `.p12` key; `global.g2pBridgeSigningKey.mode` controls the key source (`demo` / `inline` / `existing`); the bundled `demo` key is public/test-only.
- `global.testPartnerEnabled: true` runs a `pm-seed` Job to onboard test partners in PM; must be set `false` for production.
- A `supersetReadOnly.enabled` flag creates a read-only Postgres role and Secret for Superset monitoring dashboards; dashboard loading is a manual admin step.
- Teardown (including removal of the PostgreSQL database/role that `helm uninstall` leaves behind) requires a bundled uninstall script documented in `teardown.md`.
- Images were migrated from Docker Hub (`openg2p/openg2p-bridge-*`) to the project's GitLab Container Registry.

## Terminology introduced

- **openg2p-bridge** — the single consolidated Helm chart that installs the entire G2P Bridge subsystem.
- **commons** / **commons environment** — shared Helm release providing PostgreSQL (`commons-postgresql`) and Istio gateway that the Bridge chart depends on.
- **db-password-sync** (`dbPasswordSync`) — pre-upgrade Helm hook that re-syncs Bridge DB role passwords to Kubernetes Secrets before app startup.
- **pm-seed Job** — Helm Job that onboards test partners (including `PARTNER_G2P_BRIDGE`) into the Partner Manager service during trial installs.
- **Example Bank** — bundled digital bank simulator toggled by `exampleBank.enabled`; replaced by a real sponsor bank in production.
- **sponsorBankConfigurations.default** — Helm values block defining the sponsor/treasury account, used as the single source of truth for both Bridge configuration and Example Bank seeding.
- **questions.yaml** — Rancher catalog form definition exposing all changeable chart values as UI fields.
- **supersetReadOnly** — optional chart feature that provisions a read-only Postgres role and Secret for the platform Superset instance.

## Cross-references

- Partner Manager (PM) service — provides public keys for inbound partner signature verification via `GET /keys`
- Keycloak — OIDC client `g2p-bridge` provisioned by `keycloak-init` subchart; also a `partner_manager` Keycloak client required for the `pm-seed` onboarding step
- SPAR — G2P Bridge signs its resolve requests to SPAR using an outbound `.p12` key
- PBMS (Programme and Beneficiary Management System) — required only when `g2pBridgeInKindEnabled: true`
- Registry — required only when `g2pBridgeInKindEnabled: true`
- Superset — optional monitoring dashboard integration via read-only Postgres role
- Redis — Celery broker and result backend, deployed as a subchart
- Partner Signing Key documentation (`partner-signing-key.md`)
- Onboarding Partners documentation (`onboarding-partners.md`)
- G2P Bridge Partner APIs design specification (sequence diagrams for PM integration)
- Deployment guide (`deployment/README.md`)
- Versions page (`../versions.md`)
- Dashboards (Superset) page (`dashboards.md`)
- Teardown/Uninstall page (`teardown.md`)
- Example Bank and Treasury Account page (`deployment-of-example-bank.md`)
- Keycloak Client page (`keycloak-client.md`)

## Notes for synthesis

- The chart's dependency on `commons-postgresql` (shared, not owned) is a non-obvious architectural constraint — the Bridge never runs its own database server. This is worth surfacing in entity pages for G2P Bridge.
- The fail-loud `migrate && serve` startup pattern and the `db-password-sync` pre-upgrade hook are operationally significant self-healing mechanisms that entity synthesis should capture.
- The `exampleBank.enabled` flag is `true` by default, meaning a naive install includes the simulator — production operators must explicitly disable it. This is a notable deployment footgun.
- The `global.g2pBridgeInKindEnabled` flag is the single switch that splits digital cash mode (no PBMS/Registry dependency) from in-kind mode (requires both). Entity and concept synthesis should represent this as a first-class configuration axis.
- Images moved from Docker Hub to GitLab Container Registry; any existing entity page references to Docker Hub image paths would be stale.
- The source references several other deployment sub-pages (`partner-signing-key.md`, `onboarding-partners.md`, `keycloak-client.md`, `dashboards.md`, `teardown.md`, `deployment-of-example-bank.md`) that are separate ingestion targets and may not yet have corresponding source pages.

## Links in the source

- [openg2p-bridge](https://github.com/OpenG2P/g2p-bridge/tree/develop/deployment/charts/openg2p-bridge)
- [Releases](https://github.com/OpenG2P/g2p-bridge/-/releases)
