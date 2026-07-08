---
title: Registry Gen2 Architecture — NSR and Farmer Registry
type: comparison
slug: comparison-registry-gen2-architecture
sources:
  - raw/repos/national-social-registry/README.md
  - raw/repos/national-social-registry/helm/openg2p-nsr/Chart.yaml
  - raw/repos/national-social-registry/helm/openg2p-nsr/templates/_validate.tpl
  - >-
    raw/repos/national-social-registry/helm/openg2p-nsr/templates/awe-callback-hmac-secret.yaml
  - >-
    raw/repos/national-social-registry/helm/openg2p-nsr/templates/db-seed/job.yaml
  - >-
    raw/repos/national-social-registry/helm/openg2p-nsr/templates/iam-register/job.yaml
  - >-
    raw/repos/national-social-registry/helm/openg2p-nsr/templates/iam-register/configmap.yaml
  - >-
    raw/repos/national-social-registry/helm/openg2p-nsr/templates/bene-portal-api/deployment.yaml
  - >-
    raw/repos/national-social-registry/helm/openg2p-nsr/templates/celery-beat-producer/deployment.yaml
  - >-
    raw/repos/national-social-registry/helm/openg2p-nsr/templates/celery-worker/deployment.yaml
  - raw/repos/farmer-registry/README.md
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/Chart.yaml
  - >-
    raw/repos/farmer-registry/helm/openg2p-farmer-registry/templates/_validate.tpl
  - >-
    raw/repos/farmer-registry/helm/openg2p-farmer-registry/templates/awe-callback-hmac-secret.yaml
  - >-
    raw/repos/farmer-registry/helm/openg2p-farmer-registry/templates/db-seed/job.yaml
  - >-
    raw/repos/farmer-registry/helm/openg2p-farmer-registry/templates/iam-register/job.yaml
  - >-
    raw/repos/farmer-registry/helm/openg2p-farmer-registry/templates/iam-register/configmap.yaml
  - >-
    raw/repos/farmer-registry/helm/openg2p-farmer-registry/templates/bene-portal-api/deployment.yaml
  - >-
    raw/repos/farmer-registry/helm/openg2p-farmer-registry/templates/celery-beat-producer/deployment.yaml
  - >-
    raw/repos/farmer-registry/helm/openg2p-farmer-registry/templates/celery-worker/deployment.yaml
related:
  - entity-national-social-registry
  - entity-farmer-registry
  - entity-awe
  - entity-id-generator
  - entity-iam-service
  - entity-openg2p-commons-deployment
  - concept-registry-thin-wrapper-pattern
  - concept-openg2p-deployment
  - concept-approval-workflow-engine
tags:
  - registry
  - nsr
  - farmer-registry
  - comparison
  - architecture
  - gen2
created: 2026-07-08T00:00:00.000Z
updated: 2026-07-08T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/87fb3a76050d5d7ef45f3e900b0928074201a6b1/README.md
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/87fb3a76050d5d7ef45f3e900b0928074201a6b1/helm/openg2p-nsr/Chart.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/87fb3a76050d5d7ef45f3e900b0928074201a6b1/helm/openg2p-nsr/templates/_validate.tpl
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/87fb3a76050d5d7ef45f3e900b0928074201a6b1/helm/openg2p-nsr/templates/awe-callback-hmac-secret.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/87fb3a76050d5d7ef45f3e900b0928074201a6b1/helm/openg2p-nsr/templates/db-seed/job.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/87fb3a76050d5d7ef45f3e900b0928074201a6b1/helm/openg2p-nsr/templates/iam-register/job.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/87fb3a76050d5d7ef45f3e900b0928074201a6b1/helm/openg2p-nsr/templates/iam-register/configmap.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/87fb3a76050d5d7ef45f3e900b0928074201a6b1/helm/openg2p-nsr/templates/bene-portal-api/deployment.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/87fb3a76050d5d7ef45f3e900b0928074201a6b1/helm/openg2p-nsr/templates/celery-beat-producer/deployment.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/87fb3a76050d5d7ef45f3e900b0928074201a6b1/helm/openg2p-nsr/templates/celery-worker/deployment.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/70c88596ad1a9b87c4605fd1a62428e1840d3e6d/README.md
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/70c88596ad1a9b87c4605fd1a62428e1840d3e6d/helm/openg2p-farmer-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/70c88596ad1a9b87c4605fd1a62428e1840d3e6d/helm/openg2p-farmer-registry/templates/_validate.tpl
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/70c88596ad1a9b87c4605fd1a62428e1840d3e6d/helm/openg2p-farmer-registry/templates/awe-callback-hmac-secret.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/70c88596ad1a9b87c4605fd1a62428e1840d3e6d/helm/openg2p-farmer-registry/templates/db-seed/job.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/70c88596ad1a9b87c4605fd1a62428e1840d3e6d/helm/openg2p-farmer-registry/templates/iam-register/job.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/70c88596ad1a9b87c4605fd1a62428e1840d3e6d/helm/openg2p-farmer-registry/templates/iam-register/configmap.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/70c88596ad1a9b87c4605fd1a62428e1840d3e6d/helm/openg2p-farmer-registry/templates/bene-portal-api/deployment.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/70c88596ad1a9b87c4605fd1a62428e1840d3e6d/helm/openg2p-farmer-registry/templates/celery-beat-producer/deployment.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/70c88596ad1a9b87c4605fd1a62428e1840d3e6d/helm/openg2p-farmer-registry/templates/celery-worker/deployment.yaml
---
## Purpose

This comparison documents the Gen2 OpenG2P registry architecture as embodied by the National Social Registry (NSR) and Farmer Registry. Both are production-ready vertical registries built on the same registry platform. Comparing them reveals the invariants of the vertical pattern, the domain-specific customisations each makes, and the shared boundary with commons-services. Together they are the canonical reference for any new registry vertical built on the platform.

## Cluster

- [[entity-national-social-registry]] — country-scale social registry; the reference deployment for national social protection; domain entities are households and individuals; sample data is 100 households + 500 individuals
- [[entity-farmer-registry]] — agriculture-domain vertical; domain entities are farmers, households, land parcels, crops, livestock, farm inputs, and memberships; pre-seeded demo data including MinIO-hosted profile images and Jinja2 document templates; 12-digit farmer IDs, 10-digit household IDs

## How they fit together

Both registries are instances of the same underlying platform ([[entity-registry-platform]]) deployed as self-contained Helm charts. They share the following commons-services layer, which must be installed first:

**Shared infrastructure (commons-base):**
- PostgreSQL — both verticals provision their own registry database in the shared PostgreSQL instance; they also hold read credentials to the master-data geographic reference database owned by commons-services
- MinIO — shared object store for document templates and profile images; NSR generates pre-signed S3 URLs that browsers follow directly, so MinIO must be browser-reachable

**Shared application services (commons-services):**
- AWE ([[entity-awe]]) — shared approval workflow engine; both verticals reference it via `global.aweBaseUrl` and provision their callback HMAC secret as a Kubernetes Secret with `resource-policy: keep` and a dedicated Helm hook
- IAM Service ([[entity-iam-service]]) — each vertical auto-registers at deploy time via the iam-register Job; each instance gets its own Keycloak client ID and application mnemonic, enabling co-deployment in one realm

**Bootstrap sequence (identical in both):**
1. `postgres-init` ([[entity-postgres-init]]) provisions the registry database
2. `db-seed` Job polls `pg_isready` then polls each enabled API's `/ping` endpoint, then runs seed SQL and uploads assets to MinIO
3. `iam-register` Job acquires a Keycloak `client_credentials` token and posts the application tile and permissions catalog to IAM
4. Celery Beat and Celery Worker Deployments begin after APIs are healthy

Both charts enforce the same 18-character release name cap via `_validate.tpl` for the same underlying reason: Kubernetes' 63-character pod label limit combined with a Job name pattern that embeds the release name twice.

Both charts manage the AWE callback HMAC secret via a dedicated `pre-install,pre-upgrade` Helm hook Secret (not via postgres-init), documenting the same historical bug — postgres-init overwriting the registry DB user's password with the HMAC value — as the motivation.

## Distinctions

| Dimension | NSR | Farmer Registry |
|---|---|---|
| Domain | Social protection (households, individuals) | Agriculture (farmers, households, land, crops, livestock, farm inputs, memberships) |
| ID scheme | Unspecified in available structural files | 12-digit farmer IDs; 10-digit household IDs |
| Partner API crypto backends | Standard platform defaults (not specified in structural files) | Three explicit backends: `partner-mgmt` (recommended), `keymanager` (legacy MOSIP path), `local` (testing only) |
| Sample data content | 100 households, 500 individuals | Farmers + households + land; up to 500 profile images; Jinja2 templates uploaded to MinIO |
| WebSub integration | Opt-in sub-charts (mosip helm repo); requires external Kafka + config-server not provisioned by this chart | Not mentioned in available structural files |
| Geo data loading | `LOAD_GEO_DATA` flag in db-seed; NSR seed explicitly loads geographic administrative data | Same pattern documented; master-data DB belongs to commons-services in both cases |
| AWE migration history | Previously bundled as sub-chart; removed when AWE moved to commons-services | Previously bundled; same removal, explicitly noted in Chart.yaml: "AWE is no longer bundled here" |
| Base chart migration | Absorbed base chart templates; decoupled from `openg2p-registry` base chart release cycle | Same migration; explicitly documented in Chart.yaml comment as the primary rationale |

## Open questions

- **NSR ID scheme** — NSR uses the [[entity-id-generator]] sub-chart but the specific ID lengths and configurations are not captured in the available structural files, unlike Farmer Registry which documents 12-digit and 10-digit IDs.
- **Farmer Registry OpenAPI spec** — no machine-readable OpenAPI spec exists in the ingested structural files for either vertical. Endpoint characterisation relies on the entity descriptions derived from Helm template structure. The exact Staff Portal API surface shapes (whether they are identical or diverge) cannot be verified from available sources.
- **SPAR integration** — whether either vertical registry queries SPAR for beneficiary financial account resolution is not visible in the structural files; this integration may live in PBMS/Bridge rather than in the registry verticals themselves.
- **Registry platform entity** — [[entity-registry-platform]] was not provided as a full entity in this synthesis pass. The registry platform's own data model, endpoints, public surface, and rationale should be documented there; the vertical entities above document only the customisation layer on top.
- **Farmer Registry partner signature validation** — three crypto backends are configured (`partner-mgmt`, `keymanager`, `local`) but no source documents which is selected by default in the Helm chart or how the choice is made at install time.
