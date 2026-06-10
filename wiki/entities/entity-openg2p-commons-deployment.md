---
title: OpenG2P Commons Deployment
type: entity
slug: entity-openg2p-commons-deployment
commit_sha: b05ca43b2c6f0f7b85941e9ad846d00cf6eaf03c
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
    raw/repos/openg2p-commons-deployment/charts/openg2p-commons-services/templates/client-secrets-sync/configmap.yaml
  - >-
    raw/repos/openg2p-commons-deployment/charts/openg2p-commons-services/templates/client-secrets-sync/job.yaml
related: []
tags:
  - deployment
  - helm
  - infrastructure
  - kubernetes
  - commons
  - mosip
  - keycloak
  - istio
created: 2026-06-10T00:00:00.000Z
updated: 2026-06-10T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/openg2p-commons-deployment/blob/b05ca43b2c6f0f7b85941e9ad846d00cf6eaf03c/README.md
  - >-
    https://github.com/OpenG2P/openg2p-commons-deployment/blob/b05ca43b2c6f0f7b85941e9ad846d00cf6eaf03c/charts/openg2p-commons-base/Chart.yaml
  - >-
    https://github.com/OpenG2P/openg2p-commons-deployment/blob/b05ca43b2c6f0f7b85941e9ad846d00cf6eaf03c/charts/openg2p-commons-base/Chart.lock
  - >-
    https://github.com/OpenG2P/openg2p-commons-deployment/blob/b05ca43b2c6f0f7b85941e9ad846d00cf6eaf03c/charts/openg2p-commons-base/values.yaml
  - >-
    https://github.com/OpenG2P/openg2p-commons-deployment/blob/b05ca43b2c6f0f7b85941e9ad846d00cf6eaf03c/charts/openg2p-commons-base/questions.yaml
  - >-
    https://github.com/OpenG2P/openg2p-commons-deployment/blob/b05ca43b2c6f0f7b85941e9ad846d00cf6eaf03c/charts/openg2p-commons-base/install-base.sh
  - >-
    https://github.com/OpenG2P/openg2p-commons-deployment/blob/b05ca43b2c6f0f7b85941e9ad846d00cf6eaf03c/charts/openg2p-commons-base/uninstall-base.sh
  - >-
    https://github.com/OpenG2P/openg2p-commons-deployment/blob/b05ca43b2c6f0f7b85941e9ad846d00cf6eaf03c/charts/openg2p-commons-base/templates/client-secrets-sync/configmap.yaml
  - >-
    https://github.com/OpenG2P/openg2p-commons-deployment/blob/b05ca43b2c6f0f7b85941e9ad846d00cf6eaf03c/charts/openg2p-commons-base/templates/client-secrets-sync/job.yaml
  - >-
    https://github.com/OpenG2P/openg2p-commons-deployment/blob/b05ca43b2c6f0f7b85941e9ad846d00cf6eaf03c/charts/openg2p-commons-base/templates/client-secrets-sync/rbac.yaml
  - >-
    https://github.com/OpenG2P/openg2p-commons-deployment/blob/b05ca43b2c6f0f7b85941e9ad846d00cf6eaf03c/charts/openg2p-commons-services/Chart.yaml
  - >-
    https://github.com/OpenG2P/openg2p-commons-deployment/blob/b05ca43b2c6f0f7b85941e9ad846d00cf6eaf03c/charts/openg2p-commons-services/questions.yaml
  - >-
    https://github.com/OpenG2P/openg2p-commons-deployment/blob/b05ca43b2c6f0f7b85941e9ad846d00cf6eaf03c/charts/openg2p-commons-services/install.sh
  - >-
    https://github.com/OpenG2P/openg2p-commons-deployment/blob/b05ca43b2c6f0f7b85941e9ad846d00cf6eaf03c/charts/openg2p-commons-services/templates/client-secrets-sync/configmap.yaml
  - >-
    https://github.com/OpenG2P/openg2p-commons-deployment/blob/b05ca43b2c6f0f7b85941e9ad846d00cf6eaf03c/charts/openg2p-commons-services/templates/client-secrets-sync/job.yaml
---
## Purpose

`openg2p-commons-deployment` packages the shared infrastructure and application services foundation that every OpenG2P cluster depends on. It ships two Helm charts with a mandatory install order: `openg2p-commons-base` (release name `commons`) installs the stateful infrastructure tier — PostgreSQL, Kafka, Redis ×2, MinIO, SoftHSM, mail relay, and Keycloak — and `openg2p-commons-services` (release name `commons-services`) installs the application services above that tier: IAM service, staff portal UI, Superset, ODK Central, Keymanager, eSignet, mock identity system, master data, audit manager, and reporting. No OpenG2P module can operate without the base layer; the services chart additionally unlocks the UI, analytics, and MOSIP integration surfaces. Both charts target Rancher and support either a UI-driven install (via `questions.yaml` forms) or automated CLI install scripts.

## Public surface

These are Helm deployment artefacts, not HTTP APIs. The operator-facing configuration surface is a set of Rancher UI form groups defined in `questions.yaml` for each chart, covering: base domain, per-service hostname overrides, Keycloak settings, PostgreSQL (embedded or external), and toggle flags for all optional components. Full defaults and wiring commentary are in `values.yaml`.

Notable operational surfaces worth calling out explicitly:

- `install-base.sh` / `install.sh` — wrapper scripts with embedded pre-flight checks: Kubernetes resource name length validation (63-char DNS-1123 limit), external PostgreSQL secret existence verification, and readiness polling (15-minute timeout). Both scripts reject any release name other than their canonical value.
- `uninstall-base.sh` — a destructive full-teardown that deletes the Helm release, all Jobs and ServiceAccounts, all Secrets in the namespace, all PVCs, and all PVs that were bound to those PVCs. Requires explicit `yes` confirmation. This is irreversible.
- `client-secrets-sync` Job — a post-install pattern present in both charts. After `keycloak-init` creates OIDC clients, this Job polls Keycloak's admin API, reads each generated client secret, writes it as a K8s `Opaque` secret, and then patches affected deployments to trigger a rolling restart. See `## Rationale` for why this pattern exists.

Full configuration reference: `raw/repos/openg2p-commons-deployment/charts/openg2p-commons-base/values.yaml` and `raw/repos/openg2p-commons-deployment/charts/openg2p-commons-services/questions.yaml`.

## Data model

This repository owns no application data model. Its role is to provision and wire together the data stores that other services own. The `postgres-init` Job in the base chart pre-creates six databases at install time: `superset`, `odkdb`, `mosip_keymgr`, `mosip_mockidentitysystem`, `mosip_esignet`, and `keycloak`. Each database is created with a dedicated user and a per-database Kubernetes secret holding the generated password. These databases belong to the applications that consume them; `postgres-init` is the bootstrap mechanism because the relevant subcharts (Superset, ODK, eSignet, Keycloak) do not self-create their databases.

See the `postgres-init.databases` block in `raw/repos/openg2p-commons-deployment/charts/openg2p-commons-base/values.yaml` for the full list and secret-naming conventions.

## Rationale

**Two-chart split (base then services):** The split enforces a safe install sequence — stateful infrastructure must be healthy before application services attempt to connect. The `install.sh` script verifies the base release is present before proceeding. It also allows base infrastructure to be upgraded independently of the application layer.

**Hardcoded release names (`commons` and `commons-services`):** Cross-chart references — PostgreSQL hostname, Keycloak admin secret name, Redis/Kafka/MinIO service names, IAM service URL — are all constructed by interpolating the release name into template strings at install time. If either release name deviates, downstream services silently point at non-existent hosts. The install scripts enforce the names programmatically (hard exit), and the Rancher annotations (`catalog.cattle.io/release-name`) lock the names in the UI as well.

**`client-secrets-sync` Job pattern:** Keycloak generates OIDC client secrets at client-creation time; they are not known before or during `helm install`. A dedicated Job polls Keycloak's admin REST API with retries (up to 20 attempts per client, refreshing the access token every 5 attempts), writes each secret as a K8s `Opaque` secret via the in-cluster API, then patches the affected deployments to trigger a rolling restart. This bridges the gap between Helm's declarative model — which requires secrets to be known at render time — and Keycloak's imperative client provisioning.

**Two Redis instances:** `redis` (auth disabled) serves general-purpose caching for modules that don't require authentication. `redis-auth` (auth enabled) is required specifically by eSignet. Separating them avoids retrofitting auth onto consumers that don't need it and avoids having eSignet fail if the shared Redis is unauthenticated.

**SoftHSM from MOSIP helm charts:** The SoftHSM dependency is sourced from `https://mosip.github.io/mosip-helm`, not from OpenG2P's own helm repo. This marks the commons base as the integration point with the MOSIP identity stack — SoftHSM is a prerequisite for Keymanager, which manages cryptographic keys for MOSIP-aligned operations.

**Istio-native networking:** All externally-exposed services use Istio Gateway and VirtualService resources. There is no Kubernetes Ingress or nginx/traefik support in these charts. This is a deliberate cluster-level architectural choice visible across the entire template set.

## State and lifecycle

The install process drives the environment through a sequence of states:

1. **Base infrastructure ready** — PostgreSQL, Keycloak, Kafka, Redis ×2, MinIO, SoftHSM all running; `postgres-init` Job has created the shared databases; `keycloak-init` (base) has created OIDC clients for kafka-ui and minio; `client-secrets-sync` (base) has written those client secrets into K8s and restarted kafka-ui and minio.
2. **Services ready** — IAM service, staff portal, Superset, ODK, Keymanager, eSignet, audit manager all running; `keycloak-init` (services) has created OIDC clients for superset, odk, and staff-portal; `client-secrets-sync` (services) has written those secrets and restarted Superset.

There is no documented soft-teardown path. `uninstall-base.sh` is a total wipe — secrets, PVCs, and PVs are all deleted. No upgrade or rollback runbook is present in the source.

## Dependencies

**Internal (OpenG2P):**
- openg2p-master-data — installed by the services chart
- openg2p-iam-service — installed by the services chart; URL exposed as `global.iamServiceUrl`
- openg2p-audit-manager — installed by the services chart; consumes Kafka from the base release
- openg2p-staff-portal-ui — installed by the services chart
- keycloak-init — OpenG2P's Keycloak provisioning operator; used by both charts to create realms, clients, and default users

**External / MOSIP:**
- PostgreSQL 15.5.38 (openg2p helm fork)
- Kafka 29.3.14 + Kafka UI (openg2p helm fork)
- Redis 19.6.4 ×2 (openg2p helm fork, `openg2p/redis` image)
- MinIO 12.12.2 (openg2p helm fork)
- Keycloak 21.4.5 (openg2p helm fork)
- SoftHSM 12.0.1 (MOSIP helm)
- Keymanager 12.1.1 (MOSIP via openg2p helm)
- eSignet 1.4.3 (MOSIP via openg2p helm)
- Mock Identity System 0.9.5 (MOSIP via openg2p helm)
- Apache Superset 0.12.11 (upstream apache/superset chart)
- ODK Central v2025.2.2 (openg2p helm fork)
- Reporting 1.3.0-develop (openg2p helm)
- Artifactory 12.0.3 (openg2p helm)

## Cross-layer flows

- Environment bootstrap (ordered base-then-services install, postgres-init database provisioning, keycloak-init client creation, client-secrets-sync secret propagation) — no flow page exists yet
- OIDC login via Keycloak (browser → staff portal UI → Keycloak → IAM service → application backend) — no flow page exists yet
- Audit event emission (application service → Kafka base-release broker → audit manager consumer) — no flow page exists yet

## Deployment shape

Two Helm releases, both in the same Kubernetes namespace:

- **`commons` (base):** ~10 StatefulSets/Deployments (PostgreSQL, Kafka controller + broker, Redis ×2, MinIO, SoftHSM, Keycloak) plus three one-shot Jobs (postgres-init, keycloak-init, client-secrets-sync). Kafka scales from 1 replica (sandbox) to 3 replicas each for controller and broker (production quorum). PostgreSQL runs in single-primary mode with WAL logical replication enabled (`wal_level = logical`, `max_wal_senders = 20`).
- **`commons-services`:** 8–12 Deployments depending on which optional components are enabled. All components are individually toggleable via `enabled` flags. The `client-secrets-sync` Job pattern repeats here for the services-layer OIDC clients (Superset, ODK, staff portal).

All ingress uses the Istio service mesh; each externally-accessible service has a Gateway + VirtualService pair. No single ingress controller entry point exists in these charts. Resource requests are set conservatively with `resourcesPreset: none` and explicit small requests — intended for sandbox; production deployments should override.

## Where to read deeper

- `raw/repos/openg2p-commons-deployment/charts/openg2p-commons-base/Chart.yaml` — base chart dependency list with exact versions and condition flags
- `raw/repos/openg2p-commons-deployment/charts/openg2p-commons-base/values.yaml` — full base defaults including external PostgreSQL wiring, Keycloak realm/client bootstrap, and Redis configuration
- `raw/repos/openg2p-commons-deployment/charts/openg2p-commons-base/questions.yaml` — Rancher form groups for the base chart (canonical operator vocabulary)
- `raw/repos/openg2p-commons-deployment/charts/openg2p-commons-services/Chart.yaml` — services chart dependency list
- `raw/repos/openg2p-commons-deployment/charts/openg2p-commons-services/questions.yaml` — Rancher form for services chart including all cross-chart infrastructure references
- `raw/repos/openg2p-commons-deployment/charts/openg2p-commons-base/install-base.sh` — pre-flight check logic and readiness polling implementation
- `raw/repos/openg2p-commons-deployment/charts/openg2p-commons-base/templates/client-secrets-sync/configmap.yaml` — client-secrets-sync Job script in full (Keycloak admin API polling, K8s secret upsert, deployment restart)
