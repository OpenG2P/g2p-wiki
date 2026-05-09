---
title: Registry Helm Chart 4.x
type: source
slug: source-gitbook-products-registry-registry-deployment-helm-chart-4-x
sources:
  - gitbook/products/registry/registry/deployment/helm-chart-4.x.md
related: []
tags:
  - registry
  - helm
  - deployment
  - kubernetes
  - gen2
created: 2026-05-09T00:00:00.000Z
updated: 2026-05-09T00:00:00.000Z
confidence: high
source_hash: de3a04d11ab7cbb04e17509aca450ddc4ac14df28e6bf77f991542b21f41f593
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/deployment/helm-chart-4.x
---
## Origin

GitBook page at `gitbook/products/registry/registry/deployment/helm-chart-4.x.md`, part of the OpenG2P documentation for the Registry Gen2 deployment.

## Summary

The `openg2p-registry` Helm chart (version 4.x) is the Kubernetes deployment package for the Registry Gen2 architecture. It bundles six application components — Staff Portal API, Staff Portal UI, Partner API, Beneficiary Portal API, Celery Beat Producer, and Celery Worker — alongside subcharts for Redis, postgres-init, ID Generator, and Keycloak Init. The chart depends on a pre-existing `commons` release that provides PostgreSQL, Keycloak, MinIO, IAM, and Keymanager. Hostnames, database names, and resource names are derived automatically from the Helm release name and namespace using Go template expressions, making it portable across tenants and namespaces. The chart supports a wrapper-chart strategy for maintaining multiple domain variants (farmer, family, NSR, livestock) without duplicating the base chart, with each variant published as an independently versioned package from its own repo.

## Key claims

- Chart version 4.x is explicitly designed for the Gen2 Registry architecture; earlier chart versions target a different architecture.
- The chart requires a `commons` release providing PostgreSQL, Keycloak, MinIO, IAM Service, Keymanager, and Master Data API as prerequisites; it does not install these services itself.
- Four application images ship in 4.0.0: `farmer-registry-staff-portal-api:v1.0.2`, `farmer-registry-partner-api:v1.0.2`, `farmer-registry-celery:v1.0.2` (shared for beat and worker roles via an input parameter), and `registry-staff-portal-ui:v1.0.2`.
- The Beneficiary Portal API is deployed but disabled by default; all other application components are enabled by default.
- Database and user names are deterministically derived from the Helm release name (hyphens replaced with underscores), e.g. release `farmer-registry` → databases `farmer_registry` and `farmer_registry_idgenerator`.
- The `postgres-init` subchart uses Helm's `lookup` function so that the database user secret is preserved on upgrade and annotated with `helm.sh/resource-policy: keep` to survive uninstalls.
- The `keycloak-init` subchart creates the realm, OIDC client, RBAC roles (11 named roles across Operations and Configuration categories), and a default `admin/admin` user — operators must change this password immediately.
- Audit Manager integration (available from chart 4.1.0 with staff-portal-api 1.1.x) is opt-in via `global.auditEnabled`; emission is fire-and-forget and cannot delay user requests.
- Meta Data Seeding runs as a Helm `post-install`/`post-upgrade` hook Job with two init containers that wait for DB and API readiness before executing; sample data loading is disabled by default.
- Installing multiple registry releases in the same namespace requires overriding `global.authClientId` and `global.authClientSecret` per release, as these values are currently hardcoded to `registry-staff-portal`.
- The recommended multi-variant strategy uses thin wrapper charts in separate repos, each depending on the base chart by pinned version, all publishing to the shared `openg2p.github.io/openg2p-helm` repository.
- Chart 4.1.0 switches intra-cluster service-to-service calls for ID Generator, MinIO, and Staff Portal API to internal Kubernetes service DNS, removing the ingress hop.
- Logging is handled by a Fluent Operator `Flow` resource that ships with the chart; the chart does not deploy Fluentbit itself.

## Terminology introduced

- **openg2p-registry** — the Helm chart name for the Registry Gen2 Kubernetes package.
- **commons release** — a prerequisite Helm release (named `commons` by convention) that provides shared infrastructure services (PostgreSQL, Keycloak, MinIO, IAM, Keymanager, Master Data API) consumed by the Registry chart.
- **global.registryVariant** — a chart parameter that identifies the domain variant (e.g. `farmer`) and affects Docker image name resolution.
- **global.registryHostname** — the base hostname from which all service hostnames are derived using Go template patterns.
- **postgres-init** — a subchart responsible for creating the registry database, user, and extensions in the shared PostgreSQL instance; uses Helm `lookup` to preserve existing secrets.
- **keycloak-init** — a subchart that creates the Keycloak realm, OIDC client, RBAC roles, and initial admin user.
- **Meta Data Seeding** — a Helm hook Job that loads mandatory configuration data (and optionally sample data) into the registry database after deployment.
- **dbSeed.loadSampleData** — toggle parameter (default `false`) controlling whether demo data is loaded alongside mandatory seed data.
- **wrapper chart strategy** — the recommended pattern for Registry domain variants: a thin Helm chart in its own repo that depends on the base `openg2p-registry` chart by pinned version.
- **Celery Beat Producer / Celery Worker** — two distinct deployment roles sharing the same Docker image, differentiated by an input parameter at container start.
- **ID Generator** — a subchart providing a pool-based unique ID generation service for registrants and households, with configurable pool size and check interval.
- **auditEnabled / auditManagerUrl / auditAnonymousFailures** — three chart parameters controlling Audit Manager integration, available from chart 4.1.0.

## Cross-references

- OpenG2P Commons Helm Chart (shared infrastructure prerequisites)
- OpenG2P Audit Manager (integration target for authenticated API call auditing)
- Registry Staff Portal API (one of the core application components)
- Registry Partner API (external/partner integration component)
- Fluent Operator (cluster-level log collection infrastructure)
- ID Generator (subchart providing pool-based unique ID generation)
- Keycloak (OIDC/RBAC provider from the commons release)
- Meta Data Seeding design page (`registry/design/meta-data-seeding.md`)
- RBAC Roles and Permissions documentation
- openg2p-registry-gen2-deployment (base chart GitHub repository)
- openg2p-registry-gen2-extensions (variant-specific seed SQL repository)

## Notes for synthesis

- The chart's `global.registryVariant` parameter and the wrapper chart strategy are the primary mechanism for multi-variant Registry deployments; entity pages for specific variants (farmer, NSR, family) should reference this as the deployment substrate.
- The "multiple releases in same namespace" collision on `authClientId`/`authClientSecret` is a known limitation documented explicitly — worth capturing in any Registry deployment playbook as a common pitfall.
- Chart 4.1.0-develop is in progress at the time of source writing (release date listed as "In progress"); the intra-cluster DNS routing change it introduces may not yet be in the stable release.
- The `benePortalApi` component appears in the component list and toggle configuration but is disabled by default; no description of its API surface or purpose is given in this source — synthesis passes should flag its purpose as under-documented.
- The audit integration section states it is "fire-and-forget" and "cannot delay or fail a user request" — this is a design claim about the middleware, not just configuration; it should be reflected in any Audit Manager entity page.
