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
  - kubernetes
  - deployment
  - gen2
created: 2026-05-12T00:00:00.000Z
updated: 2026-05-12T00:00:00.000Z
confidence: high
source_hash: ca1fd37f093e933f38f4c39e48ad61d3874cd3c4523822ade235cb2b81865875
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/deployment/helm-chart-4.x
---
## Origin

GitBook page at `gitbook/products/registry/registry/deployment/helm-chart-4.x.md`, part of the OpenG2P documentation for the Registry module's Kubernetes deployment.

## Summary

The `openg2p-registry` Helm chart (version 4.x) is the Gen2 Kubernetes deployment package for the OpenG2P Registry module. It bundles six application components (Staff Portal API, Staff Portal UI, Partner API, Beneficiary Portal API, Celery Beat Producer, Celery Worker) plus supporting subcharts (Redis, postgres-init, ID Generator, Keycloak Init) and a post-install seed job. The chart depends on a pre-existing `commons` release that provides PostgreSQL, Keycloak, MinIO, IAM, and Keymanager. Hostnames, database names, and resource names are derived automatically from the Helm release name and namespace via Go template expressions. Version 4.1.0 introduced hash-suffixed DB/user names and intra-cluster DNS routing (breaking upgrade from 4.0.x if DB names are not overridden), plus Audit Manager integration.

## Key claims

- Chart version 4.x targets the Gen2 Registry architecture; the upstream source repo is `openg2p-registry-gen2-deployment`.
- The chart is designed to be installed with a release name of **at most 30 characters**; a built-in validator fails `helm install` upfront if this is exceeded.
- All hostnames follow the pattern `<component-prefix><release>.<namespace>.openg2p.org`, derived at install time from `global.registryHostname`.
- Database names and users are derived from the release name; from 4.1.0-develop onward they use a hash suffix (`reg_<sha256|8>`) to avoid the 63-char Kubernetes label limit and support multi-registry installs on a shared Postgres.
- **Upgrading from 4.0.x to 4.1.x is breaking** if DB names are not manually overridden — the new hash-suffix names differ from the old `<release_name>` pattern.
- The `postgres-init` subchart uses Helm `lookup` to preserve existing DB passwords on reinstall; secrets are annotated `helm.sh/resource-policy: keep` to survive uninstalls.
- The `keycloak-init` subchart creates the Keycloak realm, OIDC client, RBAC roles (11 default roles across Operations and Configuration categories), and an initial `admin` user with default password `admin`.
- Audit Manager integration (available from 4.1.0) is fire-and-forget and controlled by `global.auditEnabled`; it audits authenticated POST calls and optionally rejected anonymous calls but always skips health probes and OpenAPI surfaces.
- Meta Data Seeding runs as a Helm post-install/post-upgrade hook Job with two init containers that wait for DB and API readiness before executing.
- Multiple registry releases can coexist in the same namespace, but `global.authClientId` and `global.authClientSecret` are hardcoded and **must** be overridden to be unique per release to avoid Keycloak client conflicts.
- The recommended multi-variant strategy is thin **wrapper charts** in separate repos, each depending on the pinned base chart version; variants override only Docker image names, ID Generator `idTypes`, and seed image.
- The Beneficiary Portal API is deployed but **disabled by default**.
- Logging uses Fluent Operator `Flow` resources routing JSON logs to a commons-provided OpenSearch output; the chart does not deploy Fluentbit itself.

## Terminology introduced

- **Registry variant** — a domain-specific flavour of the Registry (farmer, family, NSR, livestock) sharing the same base chart but differing in Docker images, ID types, and seed data; controlled by `global.registryVariant`.
- **commons release** — a prerequisite Helm release providing shared services (PostgreSQL, Keycloak, MinIO, IAM, Keymanager, Master Data API) referenced by the registry chart via internal Kubernetes service names.
- **postgres-init subchart** — a subchart responsible for creating the registry database, user, and extensions in the shared PostgreSQL instance.
- **keycloak-init subchart** — a subchart that runs a Job to create the OIDC realm, client, RBAC roles, and initial user in Keycloak.
- **ID Generator subchart** — a subchart providing pre-pooled unique ID generation for registrants; configured with ID types, pool thresholds, and batch sizes.
- **Meta Data Seeding** — a post-install hook Job that seeds mandatory configuration (register definitions, lookup data, VC configs) and optional sample data into the registry database.
- **wrapper chart strategy** — a pattern where each Registry variant is a thin Helm chart in its own repo, declaring the base chart as a versioned dependency, with overrides limited to variant-specific values.
- **Audit Manager integration** — a fire-and-forget CloudEvent emission mechanism in the Staff Portal API, enabled via `global.auditEnabled`, that records authenticated API calls to the OpenG2P Audit Manager service.

## Cross-references

- OpenG2P Commons Helm Chart (shared prerequisite infrastructure)
- Keycloak (OIDC/RBAC provider)
- MinIO (object storage for document templates)
- IAM Service (authentication provider)
- Keymanager (key management service)
- Master Data API (reference data service)
- OpenG2P Audit Manager (audit event sink)
- Fluent Operator / Fluentbit (log collection infrastructure)
- OpenSearch (log storage output)
- ID Generator service (unique ID pool)
- openg2p-registry-gen2-extensions (variant-specific seed SQL repository)
- RBAC Roles and Permissions design documentation
- Meta Data Seeding design page

## Notes for synthesis

- The 4.1.0-develop version column is marked "In progress" as of the source fetch; the listed features may not yet be in a stable release. The entity synthesis pass should treat 4.1.0 (08 May 2026) as the current stable and 4.1.0-develop features as in-flight.
- The document references a companion page "Meta Data Seeding" (`../design/meta-data-seeding.md`) that should be ingested to fully understand the seeding lifecycle.
- The "wrapper chart strategy" section is explicitly framed as a handover note — it captures intended future architecture, not necessarily a fully implemented state. Flag for verification when variant repos are created.
- The `global.authClientId` / `global.authClientSecret` collision problem for multi-release namespaces is a known gap acknowledged in the doc but not yet auto-resolved by the chart.
