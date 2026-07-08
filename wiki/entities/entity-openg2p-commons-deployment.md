---
title: OpenG2P Commons Deployment
type: entity
slug: entity-openg2p-commons-deployment
commit_sha: 5414c00ce2c45bad955369d383b90c41e36f7bf4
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
related:
  - entity-audit-manager
  - entity-awe
  - entity-keycloak-init
  - entity-national-social-registry
  - entity-farmer-registry
tags:
  - deployment
  - helm
  - kubernetes
  - infrastructure
  - shared-services
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/openg2p-commons-deployment/blob/5414c00ce2c45bad955369d383b90c41e36f7bf4/README.md
  - >-
    https://github.com/OpenG2P/openg2p-commons-deployment/blob/5414c00ce2c45bad955369d383b90c41e36f7bf4/charts/openg2p-commons-base/Chart.yaml
  - >-
    https://github.com/OpenG2P/openg2p-commons-deployment/blob/5414c00ce2c45bad955369d383b90c41e36f7bf4/charts/openg2p-commons-base/Chart.lock
  - >-
    https://github.com/OpenG2P/openg2p-commons-deployment/blob/5414c00ce2c45bad955369d383b90c41e36f7bf4/charts/openg2p-commons-base/values.yaml
  - >-
    https://github.com/OpenG2P/openg2p-commons-deployment/blob/5414c00ce2c45bad955369d383b90c41e36f7bf4/charts/openg2p-commons-base/questions.yaml
  - >-
    https://github.com/OpenG2P/openg2p-commons-deployment/blob/5414c00ce2c45bad955369d383b90c41e36f7bf4/charts/openg2p-commons-base/install-base.sh
  - >-
    https://github.com/OpenG2P/openg2p-commons-deployment/blob/5414c00ce2c45bad955369d383b90c41e36f7bf4/charts/openg2p-commons-base/uninstall-base.sh
  - >-
    https://github.com/OpenG2P/openg2p-commons-deployment/blob/5414c00ce2c45bad955369d383b90c41e36f7bf4/charts/openg2p-commons-base/templates/client-secrets-sync/configmap.yaml
  - >-
    https://github.com/OpenG2P/openg2p-commons-deployment/blob/5414c00ce2c45bad955369d383b90c41e36f7bf4/charts/openg2p-commons-base/templates/client-secrets-sync/job.yaml
  - >-
    https://github.com/OpenG2P/openg2p-commons-deployment/blob/5414c00ce2c45bad955369d383b90c41e36f7bf4/charts/openg2p-commons-base/templates/client-secrets-sync/rbac.yaml
  - >-
    https://github.com/OpenG2P/openg2p-commons-deployment/blob/5414c00ce2c45bad955369d383b90c41e36f7bf4/charts/openg2p-commons-services/Chart.yaml
  - >-
    https://github.com/OpenG2P/openg2p-commons-deployment/blob/5414c00ce2c45bad955369d383b90c41e36f7bf4/charts/openg2p-commons-services/questions.yaml
  - >-
    https://github.com/OpenG2P/openg2p-commons-deployment/blob/5414c00ce2c45bad955369d383b90c41e36f7bf4/charts/openg2p-commons-services/install.sh
  - >-
    https://github.com/OpenG2P/openg2p-commons-deployment/blob/5414c00ce2c45bad955369d383b90c41e36f7bf4/charts/openg2p-commons-services/templates/client-secrets-sync/configmap.yaml
  - >-
    https://github.com/OpenG2P/openg2p-commons-deployment/blob/5414c00ce2c45bad955369d383b90c41e36f7bf4/charts/openg2p-commons-services/templates/client-secrets-sync/job.yaml
---
## Purpose

`openg2p-commons-deployment` is the Kubernetes deployment repository for the shared infrastructure and application services that every OpenG2P environment needs before any registry or programme module can run. It contains two Helm charts — `openg2p-commons-base` (infrastructure layer) and `openg2p-commons-services` (shared application layer) — that must be installed in that order into the same namespace. The base chart provisions databases, messaging, object storage, caching, and identity infrastructure; the services chart sits on top and adds shared application services (IAM, audit, staff portal, analytics, document signing, and more) that individual registry charts then consume rather than provision themselves.

## Public surface

This repository has no HTTP API. Its public surface is Helm-operator-facing:

- **Two installable Helm charts** published to `https://openg2p.github.io/openg2p-helm`, each with a `questions.yaml` for Rancher UI configuration and an `install.sh`/`uninstall.sh` wrapper.
- **Rancher catalog integration** via `catalog.cattle.io/` annotations. Both charts lock their release names (`commons` for base, `commons-services` for services) in the catalog annotations, and the install scripts enforce this at runtime — other names break cross-chart service references.
- **Istio Gateway + VirtualService** objects are the ingress mechanism for all exposed services; no Ingress resources are used. Every service hostname follows `<service>.<baseDomain>`.

## Data model

This is a deployment repository with no owned application schema. The base chart provisions and initialises several databases via the `postgres-init` subchart:

- **superset** — analytics dashboard database (user `superset`)
- **odkdb** — ODK Central form data (user `odkuser`)
- **mosip_keymgr** — MOSIP Key Manager key material (user `keymgruser`)
- **mosip_mockidentitysystem** — mock IdP for sandbox/dev environments (user `mockidsystemuser`)
- **esignet** — eSignet OIDC provider state (created here because the password must land in a K8s Secret, not be passed in plain text)

Each database's credentials are written to a named K8s Secret so downstream subcharts can reference them. The PostgreSQL instance is configured with `wal_level = logical` and generous `max_replication_slots`/`max_wal_senders`, indicating the cluster is expected to serve as a logical replication source (e.g., for CDC pipelines).

Two Redis instances are provisioned: one general-purpose (`redis`) and one auth-enabled (`redis-auth`). Services that need authentication-scoped caching (token validation, session state) use `redis-auth`; others use the open instance.

## Rationale

**Two-chart split (base + services):** Infrastructure dependencies (PostgreSQL, Kafka, Keycloak) must be fully ready before application services can start. Splitting into two separately installable charts lets operators install and validate the infra layer first, then layer services on top without a single monolithic chart that would require all pods to be healthy simultaneously.

**Enforced release names:** Both charts hard-code cross-chart service references using Helm release names (`commons-postgresql`, `commons-kafka`, `commons-services-iam-staff-portal-api`, etc.). The install scripts and Rancher catalog annotations refuse other names at install time. This is a deliberate trade-off of flexibility for reliability — a misconfigured release name silently breaks inter-service connectivity.

**`postgres-init` is not a Helm hook:** The values file documents this explicitly. A `pre-install` hook would run before PostgreSQL (which is in the same release) exists, and a `post-install` hook would deadlock because application pods (Keycloak, etc.) can't become Ready until their databases exist. Running `postgres-init` as a regular Job means it retries via `pg_isready` polling while PostgreSQL starts, and apps retry their own startup until databases appear.

**client-secrets-sync Jobs:** Keycloak generates OIDC client secrets only after `keycloak-init` completes its client creation. Application pods that consume those secrets (Kafka UI, MinIO, Superset) need them as K8s Secrets. The sync job bridges this gap: it polls Keycloak's admin API with retries, upserts the secrets, then rolling-restarts the affected deployments. This pattern appears in both charts (base restarts kafka-ui and minio; services restarts superset and superset-worker).

**AWE installed once as a shared service:** The Approval Workflow Engine ([[entity-awe]]) is declared in `commons-services`, not in individual registry charts. The comments state this explicitly — registries (NSR, Farmer Registry) consume the shared instance via `global.aweBaseUrl` rather than each deploying their own.

**Partner Management version pinned differently:** The partner-management subchart is pinned to `0.0.0-develop.5`, not the bare `0.0.0-develop` used by other subcharts. The chart comment explains this must be manually bumped when partner-management publishes a new develop version — it cannot track a floating develop tag the same way.

**External PostgreSQL support:** Both charts support swapping out the embedded PostgreSQL for an external server. The install script includes a pre-flight check that validates the required K8s superuser Secret exists before `helm install` runs, because subcharts reference it during render and the install will fail silently if it is absent.

## State and lifecycle

### Environment bootstrap sequence

The enforced install order creates a dependency chain:

1. `openg2p-commons-base` installs PostgreSQL, Kafka, Redis, MinIO, mail relay, SoftHSM, Keycloak, and runs `keycloak-init` (creates realms and clients) and `postgres-init` (creates databases and users).
2. The `client-secrets-sync` Job in base polls Keycloak until OIDC secrets for kafka-ui and minio are available, writes them as K8s Secrets, then restarts those deployments.
3. `openg2p-commons-services` installs IAM service, Audit Manager, Staff Portal UI, AWE, Partner Management, Superset, ODK, eSignet, Keymanager, and runs its own `keycloak-init` (adds staff-portal, superset, ODK clients).
4. The `client-secrets-sync` Job in services polls and syncs superset OIDC secrets, then restarts superset.

The `uninstall-base.sh` script performs an irreversible teardown: it removes the Helm release, all Jobs and ServiceAccounts, **all Secrets in the namespace**, all PVCs, and the PVs that were bound to them. This is documented with explicit WARNING banners.

### Kafka sizing

The questions.yaml documents the sandbox vs production fork for Kafka:
- Sandbox: 1 controller replica, 1 broker replica, persistence optional.
- Production: 3 controller replicas (quorum), 3 broker replicas, persistence required, replication factors set to 3.

## Dependencies

**Internal (OpenG2P):**
- [[entity-keycloak-init]] — creates realms, clients, and the default admin user; runs in both charts
- [[entity-audit-manager]] — installed via commons-services; consumes the base Kafka instance
- [[entity-awe]] — installed via commons-services as the shared approval workflow engine
- IAM service (`openg2p-iam-service`) — installed via commons-services; staff-portal and registries authenticate through it
- Staff Portal UI (`openg2p-staff-portal-ui`) — installed via commons-services
- Partner Management (`partner-management`) — installed via commons-services

**External/third-party:**
- PostgreSQL 15 — primary data store for all OpenG2P services; embedded or external
- Kafka (KRaft mode, controller + broker topology) — event streaming for audit and async flows
- Redis — two instances: general-purpose session/cache, auth-scoped cache
- MinIO — S3-compatible object storage for documents
- Keycloak — OIDC identity provider for all UI and API authentication
- SoftHSM — PKCS#11 hardware security module emulation for Keymanager
- Istio — service mesh used as the sole ingress mechanism (Gateway + VirtualService)
- MOSIP Keymanager — cryptographic key lifecycle service
- Apache Superset — analytics dashboards
- ODK Central — form-based data collection
- eSignet + Mock Identity System — OIDC identity bridge (mock IdP for sandbox)

## Cross-layer flows

- Environment bootstrap (base infra → keycloak-init → postgres-init → client-secrets-sync → services layer) — no flow page exists yet
- OIDC client secret propagation (Keycloak → client-secrets-sync Job → K8s Secrets → deployment rolling restart) — no flow page exists yet

## Deployment shape

**Two Helm releases per environment**, both in the same namespace:
- `commons` (base): up to 9 statefulsets/deployments depending on which optional components are enabled. Minimum viable: PostgreSQL, Keycloak, Redis. Full: adds Kafka (2 statefulsets: controller + broker), MinIO, SoftHSM, mail relay, Kafka UI.
- `commons-services`: up to ~12 deployments depending on enabled services. Core: IAM service, Staff Portal UI. Full: adds Superset, ODK Central, eSignet, Mock Identity System, Keymanager, AWE, Partner Management, Audit Manager.

All public hostnames derive from `global.baseDomain` and are routed via Istio. No values files are duplicated here; configuration surfaces are defined in the `questions.yaml` files for both charts.

## Where to read deeper

- `raw/repos/openg2p-commons-deployment/charts/openg2p-commons-base/Chart.yaml` — full dependency list with versions for the base layer
- `raw/repos/openg2p-commons-deployment/charts/openg2p-commons-base/values.yaml` — global namespace structure, PostgreSQL external support pattern, Keycloak realm/client/user bootstrap, Redis dual-instance naming, service hostname derivation
- `raw/repos/openg2p-commons-deployment/charts/openg2p-commons-base/questions.yaml` — Rancher UI config surface for the base layer; sandbox vs production guidance for Kafka
- `raw/repos/openg2p-commons-deployment/charts/openg2p-commons-services/Chart.yaml` — full dependency list for the services layer; partner-management version-pinning note
- `raw/repos/openg2p-commons-deployment/charts/openg2p-commons-services/questions.yaml` — Rancher UI config surface for services; AWE shared-instance rationale
- `raw/repos/openg2p-commons-deployment/charts/openg2p-commons-base/install-base.sh` — enforced release name, pre-flight resource-name-length check, external PostgreSQL secret pre-flight, readiness polling logic
- `raw/repos/openg2p-commons-deployment/charts/openg2p-commons-base/templates/client-secrets-sync/configmap.yaml` — client-secrets-sync shell script; retry/polling logic and deployment restart pattern
