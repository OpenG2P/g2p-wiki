---
title: "Helm Chart 4.x — OpenG2P Registry Deployment"
type: source
slug: source-gitbook-helm-chart-4-x
sources: [gitbook/products/registry/registry/deployment/helm-chart-4.x.md]
related: []
tags: [registry, helm, kubernetes, deployment, gen2]
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook documentation page at `gitbook/products/registry/registry/deployment/helm-chart-4.x.md`, describing the `openg2p-registry` Helm chart version 4.x for the Gen2 Registry architecture.

## Summary

The `openg2p-registry` Helm chart (version 4.x) is a Kubernetes deployment package for the OpenG2P Registry Gen2 architecture. Chart 4.0.0 was released 21 April 2026 and is the current stable version; chart 4.1.0 is planned and will add Audit Manager integration. The chart deploys six application components (Staff Portal API, Staff Portal UI, Partner API, Beneficiary Portal API, Celery Beat Producer, Celery Worker) and five subcharts (Redis, postgres-init, ID Generator, Keycloak Init, Meta Data Seeding hook), all depending on shared services provided by a pre-installed `commons` release (PostgreSQL, Keycloak, MinIO, IAM, Keymanager). Configuration is largely driven by Go template expressions that derive hostnames, database names, and user names from the Helm release name and namespace, making the chart portable across environments without manual edits. The document also specifies a wrapper-chart strategy for maintaining multiple domain variants (farmer, family, NSR, livestock) without duplicating the base chart.

## Key claims

- Chart 4.x targets the Gen2 Registry architecture; chart version 4.0.0 is stable and was released 21 April 2026.
- The chart requires a pre-existing `commons` release providing PostgreSQL, Keycloak, MinIO, IAM Service, Keymanager, and Master Data API; it also requires Istio, Fluent Operator, and wildcard DNS.
- Six application components are deployed: Staff Portal API (FastAPI), Staff Portal UI (Next.js), Partner API (FastAPI), Beneficiary Portal API (disabled by default), Celery Beat Producer, and Celery Worker.
- The same Celery Docker image is used for both the beat producer and the worker; the role is determined by an input parameter.
- Database names and user names are auto-derived from the Helm release name (hyphens replaced with underscores); the `postgres-init` subchart creates them and stores passwords in Kubernetes Secrets annotated with `helm.sh/resource-policy: keep`.
- The `keycloak-init` subchart creates an OIDC client, a Keycloak realm (`staff-<namespace>`), 11 RBAC roles across Operations and Configuration categories, and a default `admin` user.
- The ID Generator subchart runs its own `postgres-init` instance with `nameOverride: idgen-pg-init` to avoid Kubernetes resource name collisions.
- Logging ships a Fluent Operator `Flow` resource that routes JSON logs from application containers to the `commons-opensearch` Output; init containers are excluded by matching an explicit container name list.
- Chart 4.1.0 (planned) adds Audit Manager integration via three env vars (`global.auditEnabled`, `global.auditManagerUrl`, `global.auditAnonymousFailures`) wired into `staff-portal-api`; disabled by default and fire-and-forget.
- The Meta Data Seeding Job runs as a `post-install`/`post-upgrade` hook with two init containers (`wait-for-db`, `wait-for-apps`) before execution; sample data loading is off by default.
- When installing multiple releases in the same namespace, `global.authClientId`, `global.authClientSecret`, and the `keycloak-init` clientId must be overridden per release because they default to the hardcoded value `registry-staff-portal`.
- The recommended strategy for domain variants is a thin wrapper chart in a separate repo that depends on the base chart by pinned version; variants override only image names, `idgenerator.appConfig.idTypes`, and the seed image.
- All variant charts publish to the same Helm repository at `https://openg2p.github.io/openg2p-helm`.

## Terminology introduced

- **openg2p-registry** — the base Helm chart name for the Gen2 Registry.
- **Gen2 architecture** — the second-generation Registry architecture targeted by chart 4.x.
- **commons release** — a prerequisite Helm release providing shared infrastructure services (PostgreSQL, Keycloak, MinIO, IAM, Keymanager, Master Data API).
- **Staff Portal API** — the FastAPI backend serving the staff-facing registry portal.
- **Partner API** — the FastAPI backend for partner/external system integrations.
- **Beneficiary Portal API** — an API for beneficiary self-service, disabled by default.
- **Celery Beat Producer** — the Celery periodic-task scheduler component.
- **postgres-init** — a subchart that creates database users, databases, and passwords in the shared PostgreSQL instance.
- **keycloak-init** — a subchart/job that creates Keycloak realms, OIDC clients, RBAC roles, and seed users.
- **Meta Data Seeding** — a Helm hook Job that seeds mandatory configuration and optional sample data after install/upgrade.
- **global.registryVariant** — a Helm value that identifies the domain variant (e.g., `farmer`) and influences Docker image names.
- **global.registryHostname** — the base hostname from which all component hostnames are derived.
- **wrapper chart** — a thin Helm chart in a variant-specific repo that wraps the base chart and overrides only variant-specific values.
- **AuditMiddleware** — the planned staff-portal-api middleware (chart 4.1.0) that emits CloudEvents to the Audit Manager.
- **poolMinThreshold / poolGenerationBatchSize / poolCheckIntervalSeconds** — ID Generator pool management parameters.

## Cross-references

- OpenG2P Audit Manager (platform service; integration planned for chart 4.1.0)
- OpenG2P Commons Helm Chart (prerequisite release providing shared services)
- OpenG2P ID Generator (subchart providing unique IDs for registrants and households)
- Keycloak (identity and RBAC provider; commons-hosted)
- MinIO (object storage for document templates; commons-hosted)
- IAM Service (staff-portal authentication provider; commons-hosted)
- Keymanager (key management service; commons-hosted)
- Master Data API (reference/lookup data service; commons-hosted)
- Fluent Operator / Fluentbit (log collection infrastructure)
- Istio (service mesh and ingress gateway)
- OpenG2P Registry RBAC Roles and Permissions (design documentation)
- Meta Data Seeding design document (`../design/meta-data-seeding.md`)
- openg2p-registry-gen2-deployment (GitHub repo; base chart source)
- openg2p-registry-gen2-extensions (GitHub repo; variant seed SQL)
- openg2p-helm (GitHub repo; published Helm repository, gh-pages)
- Rancher (recommended UI installation path)

## Notes for synthesis

- The document conflates two concerns — operational deployment instructions and architectural design rationale for the wrapper-chart strategy — which may warrant separate entity/playbook pages.
- The wrapper-chart section is explicitly framed as a "handover note" and describes a pattern not yet fully implemented (only the farmer variant is evidenced); synthesis should treat it as a design decision, not a settled state.
- The `global.registryVariant` default is `farmer`, suggesting the documented chart is the farmer-registry variant; it is unclear whether the base chart itself is truly variant-agnostic or has farmer-specific assumptions baked in.
- Chart 4.1.0 is "planned" with no release date; claims about Audit Manager integration are forward-looking and should be flagged as such in entity pages until 4.1.0 ships.
- The default admin password (`admin`/`admin`) and the warning to change it are operationally significant and worth surfacing in a security or deployment playbook.
- `idgenerator.idGenerator.appConfig.idTypes` uses a map in the YAML snippet under Configuration but a list in the wrapper-chart `values.yaml` snippet — this is a potential inconsistency in the source that synthesis passes should flag.
