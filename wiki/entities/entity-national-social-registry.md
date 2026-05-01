---
title: National Social Registry (NSR)
type: entity
slug: entity-national-social-registry
commit_sha: 5de12bb1438dadcf22bd383101cb0c53c40e19e3
sources:
  - raw/repos/national-social-registry/README.md
  - raw/repos/national-social-registry/helm/openg2p-nsr/Chart.yaml
  - raw/repos/national-social-registry/helm/openg2p-nsr/README.md
  - raw/repos/national-social-registry/helm/openg2p-nsr/questions.yaml
  - raw/repos/national-social-registry/helm/openg2p-nsr/values.yaml
related: []
tags: [social-registry, nsr, registry, python, helm, social-protection]
created: 2026-05-01
updated: 2026-05-01
confidence: medium
---

## Purpose

The National Social Registry (NSR) is a production configuration of the OpenG2P Registry Gen 2 platform, tuned for a national-level registry of poor and vulnerable individuals and households used to target, enrol, and deliver social-protection programmes. It does not define its own Kubernetes infrastructure templates or workflow logic; instead it contributes an `nsr-extension` Python package (SQLAlchemy models, Pydantic schemas, domain services, an ID generator, meta-data seeding SQL, and sample data) and a thin Helm wrapper chart that overrides the base registry chart with NSR-branded Docker images and NSR-specific ID type configuration. The result is a self-contained, installable national social registry that inherits all infrastructure, ingress, messaging, and auth wiring from the upstream registry platform.

## Public surface

NSR exposes five networked services. Hostnames are auto-derived from a single `registryHostname` value (defaulting to `{release-name}.{namespace}.openg2p.org`):

| Service | Default hostname pattern | Notes |
|---|---|---|
| Staff Portal UI | `{registryHostname}` | Web application |
| Staff Portal API | `staff-{registryHostname}` | REST API |
| Partner API | `partner-{registryHostname}` | REST API |
| Beneficiary Portal API | *(derived by base chart)* | Disabled by default in NSR |
| ID Generator | `idgenerator-{release-name}.{namespace}.openg2p.org` | Issues `individual` and `household` IDs |

No OpenAPI specification files were present in the structural files provided; specific HTTP endpoint paths are not derivable from available sources.

The Rancher catalog form (`questions.yaml`) exposes the following operator-configurable surface:
- Base hostname and external dependency coordinates (PostgreSQL host, Keycloak base URL)
- Per-component enable/disable toggles (Staff Portal API, Staff Portal UI, Partner API, Beneficiary Portal API, ID Generator)
- Per-image repository and tag overrides for all five components
- Log shipping configuration (Fluent Output reference)
- DB seed enable/disable and sample-data toggle
- ID type note (individual 12 digits, household 10 digits; edit-YAML path for structural changes)

## Data model

NSR registers two primary entity types:

- **Individual** — a person in the registry; issued a 12-digit foundational ID by the ID Generator service (id-type key: `individual`)
- **Household** — a household unit; issued a 10-digit foundational ID (id-type key: `household`)

The canonical model definitions live in the `nsr-extension` Python package (`nsr-extension/src/`), which contains SQLAlchemy models, Pydantic schemas, and domain services. Meta-data seeding SQL populates register definitions, schemas, UI tabs, sections, and attribute lookup tables. Sample data shipped for dev/test environments covers 5 demo households and 15 demo individuals.

A `farmer` id-type is inherited from the base chart's default `idTypes` map and is unused by NSR; it has no runtime effect because NSR register mnemonics are `Individual` and `Household` exclusively.

## Dependencies

**Internal (other OpenG2P components):**
- OpenG2P Registry Gen 2 base chart (`openg2p-registry`, version `0.0.0-develop`) — provides all Kubernetes templates, ingress definitions, helper jobs, Keycloak init, and infrastructure defaults. Published at `https://openg2p.github.io/openg2p-helm`.

**External:**
- PostgreSQL — primary relational data store (cluster-internal service, host configurable)
- Keycloak — OIDC authentication and authorisation for all API and UI components
- RabbitMQ — message broker consumed by the Celery beat/worker pair (wired by the base chart)
- Celery — distributed task queue; NSR runs one beat-producer deployment and one worker deployment, both from the same `openg2p-nsr-celery` image with mode selected by environment variables set in the base chart

## Deployment shape

A full NSR install produces five Kubernetes Deployments plus one Job:

| Workload | Image | Notes |
|---|---|---|
| Staff Portal API | `openg2p/openg2p-nsr-staff-portal-api:develop` | |
| Partner API | `openg2p/openg2p-nsr-partner-api:develop` | |
| Staff Portal UI | `openg2p/openg2p-nsr-staff-portal-ui:develop` | |
| Celery Beat Producer | `openg2p/openg2p-nsr-celery:develop` | Mode set by env vars in base chart |
| Celery Worker | `openg2p/openg2p-nsr-celery:develop` | Same image, different mode |
| DB Seed Job | `openg2p/openg2p-nsr-db-seed:develop` | Runs once at install; optionally loads sample data |

All manifests (Deployments, Services, Ingresses, PVCs, Keycloak init Job, RabbitMQ) are rendered by the `openg2p-registry` base Helm chart. The NSR wrapper chart (`helm/openg2p-nsr`, chart version `0.0.0-develop`) contributes only the `values.yaml` overrides listed above. The chart is registered in the Rancher catalog as a certified partner application targeting Kubernetes ≥ 1.23. CI is path-scoped via `.github/workflows/` with separate pipelines for backend images, UI image, and the Helm chart.

Versioning follows a branch-name-equals-version convention: the `develop` branch carries `0.0.0-develop`; a release tag branch (e.g. `1.0.0`) would carry the matching SemVer, with the base chart dependency bumped in lockstep.

## Where to read deeper

- `raw/repos/national-social-registry/README.md` — repository layout overview and pointer to full documentation at docs.openg2p.org
- `raw/repos/national-social-registry/helm/openg2p-nsr/README.md` — detailed Helm wrapper design, versioning table, rejected alternatives, and install/upgrade commands
- `raw/repos/national-social-registry/helm/openg2p-nsr/Chart.yaml` — chart version, base chart dependency declaration, and Rancher catalog annotations
- `raw/repos/national-social-registry/helm/openg2p-nsr/values.yaml` — NSR image overrides and ID type configuration with explanatory inline comments
- `raw/repos/national-social-registry/helm/openg2p-nsr/questions.yaml` — Rancher UI form structure and hostname derivation rules
