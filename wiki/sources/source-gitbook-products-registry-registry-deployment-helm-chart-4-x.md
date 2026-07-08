---
title: Registry Helm Chart 4.x — Deployment Guide
type: source
slug: source-gitbook-products-registry-registry-deployment-helm-chart-4-x
sources:
  - gitbook/products/registry/registry/deployment/helm-chart-4.x.md
related:
  - entity-iam-service
  - entity-id-generator
  - entity-keycloak-init
  - entity-openg2p-deployment
  - entity-openg2p-helm
  - entity-openg2p-iam-service
  - entity-openg2p-staff-portal-ui
  - entity-postgres-init
tags:
  - registry
  - helm
  - kubernetes
  - deployment
  - gen2
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: b3ce73a6d4c9b1ce7093d7ce59bf5281e3f0e4274fa2631c1aabd518809dfe19
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/deployment/helm-chart-4.x
---
## Origin

GitBook page at `gitbook/products/registry/registry/deployment/helm-chart-4.x.md`, documenting the `openg2p-registry` Helm chart version 4.x for the Registry Gen2 architecture.

## Summary

The `openg2p-registry` Helm chart (4.x) is the canonical Kubernetes deployment package for Registry Gen2. It bundles six application components (Staff Portal API, Staff Portal UI, Partner API, Beneficiary Portal API, Celery Beat Producer, Celery Worker) plus subcharts for Redis, ID Generator, postgres-init, keycloak-init, and a meta-data seeding hook Job. The chart derives hostnames, database names, and resource names from the Helm release name using Go template expressions, making it portable across namespaces. It depends entirely on a pre-installed `commons` release for PostgreSQL, Keycloak, MinIO, IAM Service, Keymanager, and Master Data API. Release names are constrained to 18 characters maximum due to Kubernetes 63-character label limits. The document also describes a wrapper-chart strategy for maintaining multiple domain variants (farmer, NSR, family, livestock) without duplicating the base chart.

## Key claims

- Chart 4.x targets the Gen2 Registry architecture; stable version is 4.0.0 (released 21 Apr 2026), followed by 4.1.0 (08 May 2026) which adds Audit Manager integration and an uninstall script.
- The chart deploys 11 components: 6 application services plus Redis, postgres-init, ID Generator, keycloak-init, and a dbSeed hook Job.
- Beneficiary Portal API is disabled by default; all other application components are enabled.
- All hostnames follow the pattern `<prefix><release>.<namespace>.openg2p.org`, derived automatically from the Helm release name and namespace.
- Database names are derived from the release name (hyphens → underscores); ID Generator gets a separate `<release>_idgenerator` database.
- The `postgres-init` subchart uses Helm `lookup` to preserve existing DB user secrets, annotated with `helm.sh/resource-policy: keep` to survive uninstalls.
- Release names are hard-capped at 18 characters; the chart ships a built-in validator (`templates/validate.yaml`) that fails `helm install` with a clear error if exceeded.
- MinIO must be configured with the S3 API hostname (`minio-api.<basedomain>`), not the MinIO Console hostname, because the registry generates pre-signed S3 URLs that browsers follow directly.
- `global.authClientId` and `global.authClientSecret` are hardcoded to `registry-staff-portal` by default; multiple registry releases in the same namespace must override these to avoid Keycloak client collisions.
- Audit Manager integration (4.1.0+) is fire-and-forget via three env vars (`global.auditEnabled`, `global.auditManagerUrl`, `global.auditAnonymousFailures`); disabled by default (`auditEnabled: false`).
- Intra-cluster service-to-service calls in 4.1.0-develop were switched to internal Kubernetes DNS for ID Generator and Staff Portal API; MinIO remains external.
- Resource limits were added in 4.1.0-develop: celery-beat-producer 768Mi, celery worker 1.5Gi, staff portal API/UI 1Gi, partner/beneficiary portal API 768Mi — sized after an observed OOM on celery-beat-producer.
- The wrapper-chart strategy places each domain variant in its own repo with a thin chart depending on the base `openg2p-registry` chart by pinned version; all publish to the same `https://openg2p.github.io/openg2p-helm` Helm repository.
- The logging subsystem creates a Fluent Operator `Flow` resource routing JSON logs from all OpenG2P pods to the `commons-opensearch` Output; the chart does not deploy Fluentbit itself.
- Keycloak init creates 11 RBAC roles across two categories (Operations and Configuration) plus a default `admin` user with Operations Administrator and Technical Administrator roles.
- The dbSeed hook Job uses two init containers (`wait-for-db`, `wait-for-apps`) to gate execution until PostgreSQL and all enabled API services are reachable.

## Terminology introduced

- **openg2p-registry** — the base Helm chart for Registry Gen2; chart name used in the Helm repository.
- **commons release** — the prerequisite Helm release that provides shared services (PostgreSQL, Keycloak, MinIO, IAM, Keymanager, Master Data API).
- **postgres-init subchart** — a helper subchart that creates the database, user, and extensions in the shared PostgreSQL instance.
- **keycloak-init subchart** — a helper subchart that creates the Keycloak realm, OIDC client, RBAC roles, and default admin user.
- **Meta Data Seeding (dbSeed)** — a `post-install`/`post-upgrade` hook Job that seeds mandatory registry configuration and optional sample data.
- **ID Generator subchart** — provides pre-pooled unique ID generation for registrants and households; runs its own postgres-init with `nameOverride: idgen-pg-init`.
- **global.registryVariant** — a chart-level parameter that affects Docker image names, defaulting to `farmer`.
- **wrapper chart strategy** — pattern of creating a thin variant-specific Helm chart that depends on the base chart by version, one repo per variant.
- **poolMinThreshold / poolGenerationBatchSize** — ID Generator parameters controlling pre-pooled ID replenishment.
- **celery-beat-producer** — the Celery Beat scheduler component, distinct from the celery-worker; both use the same Docker image differentiated by an input parameter.

## Cross-references

- OpenG2P Registry Gen2 (base system this chart deploys)
- OpenG2P Commons Helm Chart (prerequisite `commons` release)
- Audit Manager (platform service receiving CloudEvents from Staff Portal API)
- ID Generator service
- Keycloak (OIDC / RBAC provider from commons)
- MinIO (object storage from commons)
- IAM Service (commons-services-iam-staff-portal-api)
- Keymanager (commons-services-keymanager)
- Master Data API (commons-services-master-data-api)
- Fluent Operator / Fluentbit / OpenSearch (logging infrastructure)
- RBAC Roles and Permissions design doc
- Meta Data Seeding design doc
- openg2p-registry-gen2-deployment (GitHub source repo for base chart)
- openg2p-registry-gen2-extensions (GitHub repo for variant seed SQL)
- Istio / ingress gateway (networking infrastructure prerequisite)

## Notes for synthesis

- The 18-character release-name limit is a non-obvious operational constraint with a concrete derivation (`2 * len(release) + 27 ≤ 63`); the entity deployment page should surface this.
- The MinIO S3 vs Console hostname distinction is a recurring gotcha explicitly called out in the source; worth capturing in the deployment entity.
- The wrapper-chart strategy section is a forward-looking design guide (not yet fully implemented for all variants per the "next steps" framing); synthesis should treat it as `medium` confidence for current state.
- `global.authClientId` collision in multi-release namespaces is a known limitation explicitly documented; entity page should flag it.
- Audit Manager integration was added in 4.1.0 but disabled by default — synthesizers should not assume it is active in all deployments.
- The 4.1.0-develop entry (in-progress) documents intended changes not yet released; confidence on those details is `low` until a stable 4.1.0-develop tag ships.
