---
title: Helm Chart 4.x — OpenG2P Registry Deployment
type: source
slug: source-gitbook-products-registry-registry-deployment-helm-chart-4-x
sources:
  - gitbook/products/registry/registry/deployment/helm-chart-4.x.md
related:
  - concept-registry-gen2-architecture
  - entity-farmer-registry
  - entity-openg2p-registry-gen2-deployment
tags:
  - registry
  - helm
  - kubernetes
  - deployment
  - gen2
  - celery
  - keycloak
  - idgenerator
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 5a0a2548c82e109696e6c10a17b2c088f36c609df282525f75981c7a9d91e598
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/deployment/helm-chart-4.x
---
## Origin

GitBook page at `gitbook/products/registry/registry/deployment/helm-chart-4.x.md`, documenting the `openg2p-registry` Helm chart version 4.x for Gen2 Registry architecture.

## Summary

The `openg2p-registry` Helm chart (version 4.x) is the Kubernetes deployment package for the OpenG2P Registry Gen2 architecture. Chart 4.0.0 (released 21 Apr 2026) deploys six application components — Staff Portal API, Staff Portal UI, Partner API, Celery Beat Producer, Celery Worker, and an optionally disabled Beneficiary Portal API — plus subcharts for Redis, postgres-init, ID Generator, Keycloak Init, and a metadata seeding hook Job. The chart depends on a pre-existing `commons` release that provides shared PostgreSQL, Keycloak, MinIO, IAM, and Keymanager services. Hostnames, database names, and Kubernetes resource names are all derived from the Helm release name and namespace using Go template expressions in `values.yaml`. Chart 4.1.0 (planned) will add optional integration with the OpenG2P Audit Manager via an `AuditMiddleware` in `staff-portal-api`.

## Key claims

- Chart version 4.x is designed specifically for the Gen2 Registry architecture; the chart name is `openg2p-registry`.
- Chart 4.0.0 (stable, released 21 Apr 2026) ships component images: `farmer-registry-staff-portal-api:v1.0.2`, `farmer-registry-partner-api:v1.0.2`, `farmer-registry-celery:v1.0.2`, `registry-staff-portal-ui:v1.0.2`.
- The chart requires Commons Base 2.0.0, Commons Services 2.0.0, IAM Service 1.0.0, ID Generator 1.0.0, and Master Data 0.0.0-develop as compatibility dependencies.
- The Beneficiary Portal API component is disabled by default; all other application components are enabled by default.
- Database and user names are derived from the release name (hyphens replaced with underscores); e.g., release `farmer-registry` creates databases `farmer_registry` and `farmer_registry_idgenerator`.
- The `postgres-init` subchart uses Helm's `lookup` function to avoid overwriting existing DB secrets; secrets are annotated `helm.sh/resource-policy: keep` to survive uninstalls.
- The `keycloak-init` subchart creates the Keycloak realm, OIDC client (`registry-staff-portal`), eleven RBAC roles across Operations and Configuration categories, and a default `admin/admin` user.
- Chart 4.1.0 (planned) adds Audit Manager integration: three `global.audit*` values (`auditEnabled`, `auditManagerUrl`, `auditAnonymousFailures`) wire the `AuditMiddleware` into `staff-portal-api`; emission is fire-and-forget and disabled by default.
- The metadata seeding hook Job runs as a `post-install`/`post-upgrade` hook with two init containers (`wait-for-db`, `wait-for-apps`) before executing seed SQL; sample data loading is off by default (`dbSeed.loadSampleData: false`).
- The recommended multi-variant strategy uses thin wrapper charts in separate repos, each declaring a versioned dependency on the base `openg2p-registry` chart; variant overrides (image names, ID types, seed image) nest under `openg2p-registry:` in the wrapper's `values.yaml`.
- When installing multiple registry releases in the same namespace, `global.authClientId`, `global.authClientSecret`, and the `keycloak-init` client ID must be overridden to unique values per release to avoid collisions.
- Logging uses Fluent Operator `Flow` resources routing JSON logs from application containers to a namespace-scoped OpenSearch Output (`commons-opensearch`); init containers are excluded via an explicit container name allowlist.
- The ID Generator maintains a pre-generated pool; default configuration: `poolMinThreshold: 1000`, `poolGenerationBatchSize: 5000`, `poolCheckIntervalSeconds: 30`, ID types `farmer_id` (length 12) and `household_id` (length 10).

## Terminology introduced

- **openg2p-registry** — the Helm chart name for the Gen2 Registry deployment package.
- **commons release** — a prerequisite Helm release that provides shared services (PostgreSQL, Keycloak, MinIO, IAM, Keymanager, Master Data API) consumed by the Registry chart.
- **postgres-init** — a subchart responsible for creating the database, user, and extensions in the shared PostgreSQL instance.
- **keycloak-init** — a subchart (hook Job) that provisions the Keycloak realm, OIDC client, RBAC roles, and default admin user.
- **Meta Data Seeding** — a `post-install`/`post-upgrade` hook Job that seeds mandatory configuration and optional sample data into the registry database.
- **AuditMiddleware** — a middleware component in `staff-portal-api` (introduced in chart 4.1.0 / image v1.1.x) that emits CloudEvents to the Audit Manager for every authenticated API call and rejected anonymous attempt.
- **wrapper chart strategy** — the recommended pattern for maintaining multiple domain variants of the Registry by creating thin Helm charts in separate repos that declare a versioned dependency on the base `openg2p-registry` chart.
- **global.registryVariant** — a Helm value that sets the registry domain variant (e.g., `farmer`) and affects Docker image name resolution.
- **idgen-pg-init** — the `nameOverride` used by the ID Generator's own `postgres-init` instance to avoid Kubernetes resource name collisions with the parent chart's `postgres-init`.

## Cross-references

- OpenG2P Registry (Gen2 architecture) — the product this chart deploys
- OpenG2P Commons Helm Chart — provides shared PostgreSQL, Keycloak, MinIO, IAM, Keymanager, and Master Data API
- OpenG2P Audit Manager — target service for CloudEvent audit emission (chart 4.1.0+)
- Audit Manager Integration with Registry — design document for the AuditMiddleware and CloudEvent schema
- ID Generator service — subchart providing unique ID generation for registrants and households
- openg2p-registry-gen2-deployment — GitHub repository holding the base chart source
- openg2p-registry-gen2-extensions — GitHub repository holding per-variant metadata seed SQL
- openg2p-helm — GitHub repository (gh-pages) serving as the published Helm repository
- Fluent Operator — infrastructure component used for log collection and routing to OpenSearch
- RBAC Roles and Permissions — design document detailing the eleven roles created by keycloak-init
- Meta Data Seeding design — referenced document for seed job details and extension repository structure

## Notes for synthesis

- Chart 4.1.0 is marked "Planned" with no release date; the Audit Manager integration it introduces should not be treated as generally available until a stable release is confirmed.
- The document states `global.registryVariant` defaults to `farmer` and "affects Docker image names" but does not fully specify the image-name derivation template — entity pages for the Registry should note this gap.
- The `LOGIN_PROVIDER_ID` default value of `4` in Staff Portal UI is flagged as environment-specific and potentially incorrect; this is a known misconfiguration risk.
- The wrapper chart strategy section is explicitly a "handover note" and does not yet have corresponding published wrapper repos (NSR, family, livestock) confirmed as existing — synthesis should verify repo existence before treating them as entities.
- The source references a `questions.yaml` Rancher UI form but notes that ID type configuration cannot be expressed as simple form fields, directing users to Edit YAML — this is a UX limitation worth noting in any deployment entity page.
- The document describes secret lifecycle risks (password mismatch after reinstall, authClientSecret collisions in multi-release namespaces) that represent operational gotchas not captured elsewhere; these belong in a deployment entity or playbook page.
