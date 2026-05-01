---
title: Helm Chart 4.x — OpenG2P Registry Kubernetes Deployment
type: source
slug: source-gitbook-products-registry-registry-deployment-helm-chart-4-x
sources:
  - gitbook/products/registry/registry/deployment/helm-chart-4.x.md
related: []
tags:
  - registry
  - helm
  - kubernetes
  - deployment
  - gen2
  - celery
  - keycloak
  - idgenerator
created: 2026-05-01T00:00:00.000Z
updated: 2026-05-01T00:00:00.000Z
confidence: high
source_hash: 5a0a2548c82e109696e6c10a17b2c088f36c609df282525f75981c7a9d91e598
---
## Origin

GitBook documentation page at `gitbook/products/registry/registry/deployment/helm-chart-4.x.md`, describing the `openg2p-registry` Helm chart version 4.x for the Gen2 Registry architecture.

## Summary

The `openg2p-registry` Helm chart (version 4.x) is a comprehensive Kubernetes deployment package for the OpenG2P Registry Gen2 architecture. Chart 4.0.0 (released 21 Apr 2026) deploys a set of application components — Staff Portal API, Staff Portal UI, Partner API, Celery Beat Producer, Celery Worker — plus subcharts for Redis, postgres-init, ID Generator, Keycloak Init, and a meta-data seeding hook job. The chart depends on a pre-existing `commons` release that provides PostgreSQL, Keycloak, MinIO, IAM, Keymanager, and Master Data API. Hostnames and database names are derived automatically from the Helm release name and namespace using Go template expressions. A planned 4.1.0 release will add optional Audit Manager integration via `AuditMiddleware` in the Staff Portal API. The chart recommends a wrapper-chart strategy for maintaining multiple domain variants (farmer, family, NSR, livestock) without duplicating the base chart.

## Key claims

- Chart 4.x targets the Gen2 Registry architecture; chart 4.0.0 was released 21 Apr 2026 and is the stable version.
- Docker images in 4.0.0: `farmer-registry-staff-portal-api:v1.0.2`, `farmer-registry-partner-api:v1.0.2`, `farmer-registry-celery:v1.0.2`, `registry-staff-portal-ui:v1.0.2`.
- The chart requires a pre-installed `commons` release (Commons Base 2.0.0, Commons Services 2.0.0, IAM Service 1.0.0, ID Generator 1.0.0) for shared services.
- Hostnames for all services are derived from the pattern `<component>-<release>.<namespace>.openg2p.org`; the base is controlled by `global.registryHostname`.
- Database names are derived from the release name (hyphens replaced with underscores); `postgres-init` creates databases and users automatically and preserves existing secrets on reinstall via `helm.sh/resource-policy: keep`.
- The `keycloak-init` subchart creates a Keycloak realm, OIDC client (`registry-staff-portal`), 11 RBAC roles across Operations and Configuration categories, and a default admin user (`admin`/`admin`) — password must be changed immediately.
- The Beneficiary Portal API component is disabled by default; all other application components are enabled by default.
- ID Generator subchart manages a pre-populated pool; defaults are `farmer_id` (12 digits), `household_id` (10 digits), pool min threshold 1000, batch size 5000.
- Logging uses Fluent Operator `Flow` resources routing JSON logs to a commons-provided OpenSearch `Output`; enabled by default.
- Chart 4.1.0 (planned) adds opt-in Audit Manager integration via `global.auditEnabled`, `global.auditManagerUrl`, and `global.auditAnonymousFailures` values; disabled by default.
- Multiple registry releases in the same namespace require overriding `global.authClientId` and `global.authClientSecret` per release to avoid Keycloak client collisions.
- Recommended variant strategy: each domain variant (NSR, farmer, family) lives in its own repo as a thin wrapper chart depending on the base chart by pinned version; all publish to `https://openg2p.github.io/openg2p-helm`.
- The same Celery image is used for both the Beat Producer and the Worker roles, differentiated by an input parameter.

## Terminology introduced

- **Gen2 architecture** — the second-generation Registry design targeted by Helm chart 4.x.
- **commons release** — the shared Helm release providing PostgreSQL, Keycloak, MinIO, IAM, Keymanager, and Master Data API that Registry depends on.
- **postgres-init** — subchart responsible for creating the registry database, user, and extensions in the shared PostgreSQL instance.
- **keycloak-init** — subchart that creates the Keycloak realm, OIDC client, RBAC roles, and initial admin user.
- **Meta Data Seeding** — a Helm post-install/post-upgrade hook job that seeds mandatory configuration meta data and optional sample data into the database.
- **ID Generator** — subchart providing a pre-populated pool of unique IDs for registrants and households.
- **Celery Beat Producer** — the component running periodic task scheduling (distinct deployment of the same Celery image with a different start parameter).
- **Fluent Operator Flow** — a Kubernetes custom resource (from Fluent Operator) that captures and routes structured logs to OpenSearch.
- **Wrapper chart strategy** — approach where each Registry domain variant is an independent thin Helm chart that depends on the base `openg2p-registry` chart by pinned version.
- **AuditMiddleware** — planned Staff Portal API middleware (4.1.0) that emits CloudEvents to Audit Manager for every authenticated API call.
- **`global.registryVariant`** — Helm value controlling the variant name, which affects Docker image naming.

## Cross-references

- OpenG2P Commons Helm Chart (provides PostgreSQL, Keycloak, MinIO, IAM, Keymanager, Master Data API)
- OpenG2P Audit Manager (platform service; integrated in planned 4.1.0)
- OpenG2P ID Generator (subchart bundled within the registry chart)
- OpenG2P Registry Gen2 Extensions repository (`openg2p-registry-gen2-extensions`) for variant-specific seed SQL
- Registry RBAC Roles and Permissions design documentation
- Meta Data Seeding design page (`../design/meta-data-seeding.md`)
- Fluent Operator (infrastructure dependency for log collection)
- Keycloak (IAM provider from commons)
- Redis (message broker subchart for Celery)
- Istio (service mesh; infrastructure prerequisite)

## Notes for synthesis

- The `global.registryVariant` default is `farmer`, making the base chart farmer-specific by default; entity pages for the Registry should note that the chart was initially designed around the farmer variant.
- Chart 4.1.0 is described as "Planned" with no release date; claims about Audit Manager integration are forward-looking and should be flagged as unconfirmed until 4.1.0 ships.
- The source documents a known multi-release collision issue (`global.authClientId` hardcoded to `registry-staff-portal`) as a current limitation, not a resolved issue — entity pages covering multi-tenancy in Registry should note this.
- The wrapper-chart strategy section is explicitly framed as a handover/design note, not a deployed fact; it describes recommended approach and rejected alternatives, useful for architecture concept pages.
- The default admin credentials (`admin`/`admin`) are documented plainly — synthesis passes producing deployment guides should surface this as a critical security action item.
