---
title: Farmer Registry
type: entity
slug: entity-farmer-registry
commit_sha: c5e4dfa9caa5338ea31f80ff250b96965bbd66cd
sources:
  - raw/repos/farmer-registry/README.md
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/Chart.yaml
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/README.md
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/values.yaml
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/questions.yaml
related: []
tags:
  - farmer-registry
  - registry
  - agriculture
  - social-protection
created: 2026-05-05T00:00:00.000Z
updated: 2026-05-05T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/c5e4dfa9caa5338ea31f80ff250b96965bbd66cd/README.md
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/c5e4dfa9caa5338ea31f80ff250b96965bbd66cd/helm/openg2p-farmer-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/c5e4dfa9caa5338ea31f80ff250b96965bbd66cd/helm/openg2p-farmer-registry/README.md
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/c5e4dfa9caa5338ea31f80ff250b96965bbd66cd/helm/openg2p-farmer-registry/values.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/c5e4dfa9caa5338ea31f80ff250b96965bbd66cd/helm/openg2p-farmer-registry/questions.yaml
---
## Purpose

Farmer Registry is a domain-specific instantiation of the OpenG2P Registry Gen 2 platform, configured for agricultural social-protection programmes. It extends the base registry with a Python domain package (`farmer-extension/`) that adds SQLAlchemy models, Pydantic schemas, domain services, and seeded configurations covering the agricultural domain: farmers, households, land parcels, crops, livestock, farm inputs, and membership details. The result is a registry purpose-built for targeting, enrolling, and delivering benefits to farmers — without forking the underlying platform infrastructure.

## Public surface

The Farmer Registry does not define its own API surface. All endpoints, auth patterns, and OpenAPI surface are inherited from the base OpenG2P Registry Gen 2 platform through the Helm subchart dependency. The `farmer-extension/` Python package adds domain models and services that are loaded into the same running processes; the HTTP surface exposed by `staffPortalApi` and `partnerApi` is the base registry's surface, extended with farmer-domain data models.

No custom OpenAPI spec was present in the ingested structural files. For the inherited surface, see the base registry entity and its spec files.

## Data model

The `farmer-extension/` package owns the agricultural domain model. The domain entities named in the README are:

- **Farmer** — individual person record; issued a 12-digit foundational ID by the ID Generator
- **Household** — group/family unit; issued a 10-digit foundational ID; farmers belong to households
- **Land** — land parcel associated with a farmer or household; supports programme eligibility based on holdings
- **Crop** — crop records tied to land/farmers; captures what is grown each season
- **Livestock** — animal husbandry records per farmer or household
- **Farm inputs** — records of inputs (seeds, fertilizers, etc.) received or applied
- **Membership** — programme or association membership details for a farmer

The two foundational ID types (`farmer` / `household`) with distinct lengths signal that the platform treats individual and household-level enrolment as separate identity planes. The `farmer-extension/` package also ships sample SQL data (`sample_data/`) used by the dbSeed job in dev/test installs.

Migration files and full schema are in `farmer-extension/src/`; they are not present in the ingested structural files. See `Where to read deeper`.

## Rationale

The thin-wrapper pattern — a Python extension package plus a wrapper Helm chart — is a deliberate architectural choice. The base registry platform carries all infrastructure concerns (deployments, ingress, Keycloak wiring, PostgreSQL, RabbitMQ, celery worker topology, ID Generator service). The Farmer Registry contributes only what is domain-specific: the agricultural data model, domain services, ID type configuration, and seeded configuration data. This means upgrades to the base platform propagate to the Farmer Registry by bumping a single dependency version in `Chart.yaml`, without re-engineering infrastructure.

The decision to use two ID types at different lengths (`farmer`: 12-digit, `household`: 10-digit) reflects that programmes may target either the individual or the household unit, and those must be distinguishable at the ID layer.

The branch-name-equals-version convention (`develop` branch → `0.0.0-develop` chart version) means the wrapper and the base chart are always pinned to the same pre-release lifecycle stage. On release, both drop the `-develop` suffix in lockstep.

## State and lifecycle

No farmer-specific state machine is visible in the structural files. Registry record lifecycle (draft, active, deactivated, etc.) is owned by the base platform. The `loadSampleData` flag on the dbSeed job controls whether demo rows are inserted at install time — this is an install-time state concern, not a runtime lifecycle.

## Dependencies

**Internal (OpenG2P stack):**
- OpenG2P Registry Gen 2 (`openg2p-registry`, `0.0.0-develop`) — the platform this wraps; supplies all infrastructure templates, API surface, auth integration, and worker topology

**External:**
- PostgreSQL — primary data store (host configured via `global.postgresqlHost`)
- Keycloak — OIDC identity provider for all components; optional init job creates realm and client
- RabbitMQ — message broker for Celery (inherited from base chart)
- OpenSearch — log destination, via Fluent operator output (namespace-scoped `outputRef` resource created by `commons-base`)

## Cross-layer flows

No flow pages for farmer-specific flows exist yet. Flows for programme enrolment, partner data ingestion, and ID issuance that the base registry supports are also available to this deployment; cross-layer flow pages should be created in the context of the base registry entity.

## Deployment shape

Five services, matching the base registry topology exactly:

| Service | Image | Notes |
|---|---|---|
| `staffPortalApi` | `openg2p-farmer-registry-staff-portal-api` | Staff-facing API |
| `partnerApi` | `openg2p-farmer-registry-partner-api` | Partner data ingest API |
| `staffPortalUi` | `openg2p-farmer-registry-staff-portal-ui` | Frontend |
| `celeryBeatProducer` / `celeryWorker` | `openg2p-farmer-registry-celery` (shared image) | Mode selected by env vars, not separate images |
| `dbSeed` (Job) | `openg2p-farmer-registry-db-seed` | Loads register definitions and optionally sample data |

The wrapper chart overrides only image repositories and `idgenerator.idTypes`; all deployment templates, service accounts, ingress rules, and resource limits come from the base chart. The config surface exposed to operators via the Rancher `questions.yaml` covers: hostname, PostgreSQL host, Keycloak URL, per-component enable flags, per-image tag overrides, logging output target, and dbSeed toggles.

See `helm/openg2p-farmer-registry/Chart.yaml` for the exact base chart dependency version and `helm/openg2p-farmer-registry/values.yaml` for the complete override set.

## Where to read deeper

- `raw/repos/farmer-registry/README.md` — repository layout and domain overview
- `raw/repos/farmer-registry/helm/openg2p-farmer-registry/Chart.yaml` — base chart dependency and versioning convention
- `raw/repos/farmer-registry/helm/openg2p-farmer-registry/values.yaml` — complete set of wrapper overrides (images + ID types)
- `raw/repos/farmer-registry/helm/openg2p-farmer-registry/README.md` — override map and install instructions
- `raw/repos/farmer-registry/helm/openg2p-farmer-registry/questions.yaml` — Rancher operator form; reveals the config surface operators interact with
- `farmer-extension/src/` (not ingested) — SQLAlchemy models, migrations, Pydantic schemas, sample SQL; authoritative source for the domain data model
