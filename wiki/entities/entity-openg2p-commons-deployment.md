---
title: OpenG2P Commons Deployment
type: entity
slug: entity-openg2p-commons-deployment
commit_sha: b8ccf09a8d45ee99827ba2fbb20d82fb0519616f
sources:
  - raw/repos/openg2p-commons-deployment/README.md
  - raw/repos/openg2p-commons-deployment/charts/openg2p-commons-base/Chart.yaml
  - raw/repos/openg2p-commons-deployment/charts/openg2p-commons-base/Chart.lock
  - raw/repos/openg2p-commons-deployment/charts/openg2p-commons-base/values.yaml
  - >-
    raw/repos/openg2p-commons-deployment/charts/openg2p-commons-base/questions.yaml
  - >-
    raw/repos/openg2p-commons-deployment/charts/openg2p-commons-base/install-base.sh
  - >-
    raw/repos/openg2p-commons-deployment/charts/openg2p-commons-base/uninstall-base.sh
  - >-
    raw/repos/openg2p-commons-deployment/charts/openg2p-commons-base/templates/client-secrets-sync/configmap.yaml
  - >-
    raw/repos/openg2p-commons-deployment/charts/openg2p-commons-base/templates/client-secrets-sync/job.yaml
  - >-
    raw/repos/openg2p-commons-deployment/charts/openg2p-commons-base/templates/client-secrets-sync/rbac.yaml
  - >-
    raw/repos/openg2p-commons-deployment/charts/openg2p-commons-services/Chart.yaml
  - >-
    raw/repos/openg2p-commons-deployment/charts/openg2p-commons-services/questions.yaml
  - >-
    raw/repos/openg2p-commons-deployment/charts/openg2p-commons-services/install.sh
  - >-
    raw/repos/openg2p-commons-deployment/charts/openg2p-commons-services/README.md
related:
  - entity-audit-manager
  - entity-awe
  - entity-iam-service
  - entity-keycloak-init
  - entity-master-data-service
  - entity-consent-manager
tags:
  - deployment
  - helm
  - kubernetes
  - infrastructure
  - istio
  - keycloak
  - postgresql
  - kafka
  - minio
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/openg2p-commons-deployment/blob/b8ccf09a8d45ee99827ba2fbb20d82fb0519616f/README.md
  - >-
    https://github.com/OpenG2P/openg2p-commons-deployment/blob/b8ccf09a8d45ee99827ba2fbb20d82fb0519616f/charts/openg2p-commons-base/Chart.yaml
  - >-
    https://github.com/OpenG2P/openg2p-commons-deployment/blob/b8ccf09a8d45ee99827ba2fbb20d82fb0519616f/charts/openg2p-commons-base/Chart.lock
  - >-
    https://github.com/OpenG2P/openg2p-commons-deployment/blob/b8ccf09a8d45ee99827ba2fbb20d82fb0519616f/charts/openg2p-commons-base/values.yaml
  - >-
    https://github.com/OpenG2P/openg2p-commons-deployment/blob/b8ccf09a8d45ee99827ba2fbb20d82fb0519616f/charts/openg2p-commons-base/questions.yaml
  - >-
    https://github.com/OpenG2P/openg2p-commons-deployment/blob/b8ccf09a8d45ee99827ba2fbb20d82fb0519616f/charts/openg2p-commons-base/install-base.sh
  - >-
    https://github.com/OpenG2P/openg2p-commons-deployment/blob/b8ccf09a8d45ee99827ba2fbb20d82fb0519616f/charts/openg2p-commons-base/uninstall-base.sh
  - >-
    https://github.com/OpenG2P/openg2p-commons-deployment/blob/b8ccf09a8d45ee99827ba2fbb20d82fb0519616f/charts/openg2p-commons-base/templates/client-secrets-sync/configmap.yaml
  - >-
    https://github.com/OpenG2P/openg2p-commons-deployment/blob/b8ccf09a8d45ee99827ba2fbb20d82fb0519616f/charts/openg2p-commons-base/templates/client-secrets-sync/job.yaml
  - >-
    https://github.com/OpenG2P/openg2p-commons-deployment/blob/b8ccf09a8d45ee99827ba2fbb20d82fb0519616f/charts/openg2p-commons-base/templates/client-secrets-sync/rbac.yaml
  - >-
    https://github.com/OpenG2P/openg2p-commons-deployment/blob/b8ccf09a8d45ee99827ba2fbb20d82fb0519616f/charts/openg2p-commons-services/Chart.yaml
  - >-
    https://github.com/OpenG2P/openg2p-commons-deployment/blob/b8ccf09a8d45ee99827ba2fbb20d82fb0519616f/charts/openg2p-commons-services/questions.yaml
  - >-
    https://github.com/OpenG2P/openg2p-commons-deployment/blob/b8ccf09a8d45ee99827ba2fbb20d82fb0519616f/charts/openg2p-commons-services/install.sh
  - >-
    https://github.com/OpenG2P/openg2p-commons-deployment/blob/b8ccf09a8d45ee99827ba2fbb20d82fb0519616f/charts/openg2p-commons-services/README.md
---
## Purpose

`openg2p-commons-deployment` is the canonical Helm-based deployment repository for the shared infrastructure and application services that every OpenG2P environment needs before any domain-specific module (registry, benefit management, etc.) can be installed. It is split into two layered Helm charts — `openg2p-commons-base` (stateful infrastructure) and `openg2p-commons-services` (application services) — that must be installed in that order. The repository ships install and uninstall shell scripts, Rancher-compatible `questions.yaml` forms, and custom Kubernetes resource templates that wire the bundled sub-charts together.

## Public surface

This repository has no HTTP API surface. Its deployment contract is `helm upgrade --install`, exposed to operators via:

- `install-base.sh` / `uninstall-base.sh` — install or teardown the base infrastructure chart
- `install.sh` / `uninstall.sh` — install or teardown the services chart
- `questions.yaml` files — Rancher UI form definitions that map to the same `--set` parameters

Both install scripts run a pre-flight resource-name length check (Kubernetes 63-char DNS label limit) before submitting the Helm release, then poll until all deployments and statefulsets are ready (15-minute timeout each).

The `questions.yaml` files are the authoritative list of operator-tunable parameters grouped by subsystem (General, Keycloak, PostgreSQL, Kafka, Mail, MinIO, AWE, Partner Management, etc.). See `raw/repos/openg2p-commons-deployment/charts/openg2p-commons-base/questions.yaml` and the services equivalent for the full parameter surface, including inline sandbox-vs-production guidance for Kafka replica counts and persistence settings.

## Data model

This repository owns no application data model. The `openg2p-commons-base` chart provisions databases inside the shared PostgreSQL instance via `postgres-init` on behalf of services that do not create their own:

- `superset` / `superset` user → Apache Superset
- `odkdb` / `odkuser` → ODK Central
- `mosip_keymgr` / `keymgruser` → Keymanager
- `mosip_mockidentitysystem` / `mockidsystemuser` → Mock Identity System
- `esignet` / dedicated user → eSignet

Each gets a Kubernetes Secret holding its password (e.g., `superset-db-user`, `odk-db-user`). These secrets carry a `resource-policy: keep` annotation and survive `helm uninstall`; the uninstall script documents that they must be deleted manually.

## Rationale

**Two-chart split (base then services):** Base owns stateful infrastructure (PostgreSQL, Redis, Kafka, MinIO, SoftHSM, Keycloak). Services depend on base being healthy — particularly Keycloak for OIDC client registration and PostgreSQL for application databases. The split allows base infrastructure to be upgraded independently and lets operators swap in external PostgreSQL or Keycloak without redeploying application services.

**Enforced release names (`commons` and `commons-services`):** Cross-chart service DNS references are formed by prepending the release name (e.g., `commons-postgresql`, `commons-kafka`, `commons-services-iam-staff-portal-api`). A different release name breaks these references silently at runtime. Both install scripts exit with an error if the release name is wrong; Rancher's `catalog.cattle.io/release-name` annotation encodes the same constraint at the catalog level.

**`postgres-init` as a regular Job, not a Helm hook:** The PostgreSQL instance is embedded in the same Helm release. A `pre-install` hook fires before PostgreSQL's PVC and secret exist; a `post-install` hook deadlocks behind applications (e.g., Keycloak) that cannot become Ready until their databases exist. Running it as a regular resource means it retries via `pg_isready` until PostgreSQL is up, and applications retry connecting until databases appear. This is explicitly documented in `values.yaml`.

**`client-secrets-sync` Job:** Keycloak generates OIDC client secrets at creation time, but those secrets must also be available as Kubernetes Secrets for applications to consume without direct Keycloak API calls at startup. This custom Job polls the Keycloak Admin API, writes each client secret into a named K8s Secret (creating or patching), then rolling-restarts `kafka-ui` and `minio` deployments. It retries up to 20 times per client (10-second intervals) to tolerate race conditions between `keycloak-init` completing and the sync job running.

**Two Redis instances:** The chart deploys `redis` and `redis-auth` (via an alias) as separate instances — one for general caching, one for workloads requiring auth-enabled Redis. This is a configuration split, not a HA split.

**SoftHSM sourced from MOSIP helm charts:** OpenG2P uses MOSIP's Keymanager for cryptographic operations; SoftHSM is MOSIP's software HSM. Using the MOSIP-maintained chart (`mosip.github.io/mosip-helm`) keeps HSM chart versions aligned with Keymanager's expectations.

## State and lifecycle

The install lifecycle has an explicit ordering constraint enforced by the install scripts:

1. **`commons` (base)** — PostgreSQL, Redis ×2, Kafka, MinIO, SoftHSM, Keycloak come up; `postgres-init` creates shared databases; `keycloak-init` creates base-level OIDC clients (Kafka UI, MinIO console); `client-secrets-sync` writes client secrets to K8s and restarts consumers.
2. **`commons-services` (services)** — Application services start against ready databases and Keycloak clients; a second `keycloak-init` in this chart creates service-level OIDC clients (Superset, ODK, Staff Portal).

Uninstall runs in reverse: services first, then base. Deleting the base chart's PostgreSQL PVC destroys all databases irreversibly — base "owns" the data volume for both its own and the services databases. The uninstall script (step 5/6) makes this explicit and requires the operator to type the release name as a confirmation.

## Dependencies

**Infrastructure (managed by `openg2p-commons-base`):**
- PostgreSQL 15.5.38 (embedded or external)
- Redis 19.6.4 ×2 instances
- Apache Kafka 29.3.14
- MinIO 12.12.2
- SoftHSM 12.0.1 (from MOSIP helm)
- Keycloak 21.4.5 (OpenG2P-flavoured image)
- `keycloak-init` 1.1.1, `postgres-init` (version: `0.0.0-develop`)
- Custom `client-secrets-sync` Job (this repo)

**Application services (managed by `openg2p-commons-services`):**
- [[entity-iam-service]] (`openg2p-iam-service`) — staff portal IAM API
- [[entity-audit-manager]] (`openg2p-audit-manager`) — audit event consumer on Kafka
- [[entity-awe]] (`openg2p-awe`) — shared Approval Workflow Engine
- [[entity-master-data-service]] (`openg2p-master-data`) — reference data service
- [[entity-consent-manager]] (`openg2p-consent-manager`) — consent management
- [[entity-keycloak-init]] (`keycloak-init`) — services-level Keycloak client registration
- Keymanager 12.1.1 (MOSIP) — cryptographic key lifecycle
- Apache Superset 0.12.11 — data visualisation
- ODK Central v2025.2.2 — data collection
- eSignet 1.4.3 + Mock Identity System 0.9.5 — sandbox authentication mock
- Staff Portal UI (`openg2p-staff-portal-ui`) — operator web interface
- Partner Management — partner public key registry
- Artifactory 12.0.3 — artifact storage

**External (optional/swappable):** External PostgreSQL (requires pre-created K8s Secret before install); external Keycloak (via `global.keycloakBaseUrl` override).

## Cross-layer flows

- Keycloak client-secret sync (keycloak-init → client-secrets-sync Job → K8s Secrets → consumer deployments restart) — no flow page exists yet
- Kafka audit event flow (application services → Kafka → [[entity-audit-manager]]) — no flow page exists yet

## Deployment shape

Two Helm releases in one Kubernetes namespace, sequential install:

| Release name | Chart | Approximate workload count |
|---|---|---|
| `commons` | `openg2p-commons-base` | ~7 StatefulSets/Deployments + 3 one-shot Jobs |
| `commons-services` | `openg2p-commons-services` | ~12 Deployments (depending on enabled flags) |

Ingress uses Istio — each exposed service has a `Gateway` + `VirtualService` pair. No nginx ingress resources are generated. Hostname convention is `<service>.<baseDomain>` (e.g., `kafka.trial.openg2p.org`, `keycloak.trial.openg2p.org`, `minio.trial.openg2p.org`). MinIO exposes two VirtualServices: one for the console UI and one for the S3 API endpoint.

The `client-secrets-sync` Job runs under a namespace-scoped RBAC Role granting `get/create/patch` on Secrets and `get/patch` on Deployments only — no cluster-scoped permissions.

Sandbox defaults: Kafka single-replica controller and broker, persistence disabled. Production guidance is embedded as comments in `questions.yaml` (3 replicas, enabled persistence, specific `server.properties` replication-factor overrides).

## Where to read deeper

- `raw/repos/openg2p-commons-deployment/charts/openg2p-commons-base/Chart.yaml` — full base dependency list with pinned versions
- `raw/repos/openg2p-commons-deployment/charts/openg2p-commons-services/Chart.yaml` — full services dependency list with pinned versions
- `raw/repos/openg2p-commons-deployment/charts/openg2p-commons-base/values.yaml` — all configurable values: global DNS conventions, external PostgreSQL swap pattern, Keycloak realm/client definitions, two-Redis topology
- `raw/repos/openg2p-commons-deployment/charts/openg2p-commons-base/questions.yaml` — Rancher operator form with inline sandbox-vs-production Kafka guidance
- `raw/repos/openg2p-commons-deployment/charts/openg2p-commons-services/questions.yaml` — services operator form (AWE, Partner Management, Consent Manager, eSignet toggles)
- `raw/repos/openg2p-commons-deployment/charts/openg2p-commons-base/templates/client-secrets-sync/configmap.yaml` — client-secrets-sync shell logic (Keycloak Admin API polling, K8s Secret upsert, deployment restart)
- `raw/repos/openg2p-commons-deployment/charts/openg2p-commons-base/uninstall-base.sh` — 6-step teardown sequence with data-loss warnings
