---
title: Registry Variants — Farmer Registry vs National Social Registry
type: comparison
slug: comparison-registry-variants
sources:
  - raw/repos/farmer-registry/README.md
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/Chart.yaml
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/questions.yaml
  - >-
    raw/repos/farmer-registry/helm/openg2p-farmer-registry/templates/awe-callback-hmac-secret.yaml
  - raw/repos/national-social-registry/README.md
  - raw/repos/national-social-registry/helm/openg2p-nsr/Chart.yaml
  - raw/repos/national-social-registry/helm/openg2p-nsr/questions.yaml
  - >-
    raw/repos/national-social-registry/helm/openg2p-nsr/templates/awe-callback-hmac-secret.yaml
related:
  - entity-farmer-registry
  - entity-national-social-registry
  - entity-id-generator
  - entity-awe
  - entity-consent-manager
  - concept-openg2p-modules
  - concept-approval-workflow
  - concept-id-generation
tags:
  - registry
  - farmer
  - nsr
  - social-registry
  - comparison
  - domain-specific
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/03eb3cad247750a8f7881beefb88105ebde0c9bd/README.md
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/03eb3cad247750a8f7881beefb88105ebde0c9bd/helm/openg2p-farmer-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/03eb3cad247750a8f7881beefb88105ebde0c9bd/helm/openg2p-farmer-registry/questions.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/03eb3cad247750a8f7881beefb88105ebde0c9bd/helm/openg2p-farmer-registry/templates/awe-callback-hmac-secret.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/3e44be794f1759d453862f632845e5fd378c5c0a/README.md
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/3e44be794f1759d453862f632845e5fd378c5c0a/helm/openg2p-nsr/Chart.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/3e44be794f1759d453862f632845e5fd378c5c0a/helm/openg2p-nsr/questions.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/3e44be794f1759d453862f632845e5fd378c5c0a/helm/openg2p-nsr/templates/awe-callback-hmac-secret.yaml
---
## Purpose

This page answers: how do the two OpenG2P domain-specific registry deployments differ from each other, what they share structurally, and what choices distinguish them as implementations of the same underlying Registry Platform?

## Cluster

- **[[entity-farmer-registry]]** — a domain-specific registry for agricultural populations. Manages farmer records, households, land holdings, crops, livestock, and farm inputs. Issues farmer IDs via the ID Generator.
- **[[entity-national-social-registry]]** — an OpenG2P-branded prototype of a national-scale social registry. Manages individuals and households with NSR-specific extension tables. Issues both individual IDs (12-digit) and household IDs (10-digit) via the ID Generator.

## How they fit together

Both are deployment-layer charts on top of the OpenG2P Registry Platform — the application code is shared; only the Helm packaging, data model extensions, ID configuration, and IAM registration differ. Both deploy the same three-API structure (Staff Portal API, Partner API, Beneficiary Portal API) plus Celery workers. Both use AWE for change-request workflows via HMAC-signed webhooks, the same db-seed hook pattern, the same iam-register hook for staff portal registration, and the same 18-character release name constraint.

They coexist within the same OpenG2P environment sharing the commons layer (shared PostgreSQL, Keycloak, AWE), with each registry operating under its own Helm release, namespace prefix, and Keycloak client registration.

## Distinctions

| Aspect | Farmer Registry | National Social Registry |
|---|---|---|
| Primary domain | Agricultural (farmers, lands, crops, livestock, farm inputs) | General population (individuals, households) |
| ID types | Farmer ID (single type) | Individual IDs (12-digit), Household IDs (10-digit) |
| Master data DB ownership | Reads from separate `masterDataDB` (commons-services), does not own it | Owns a `nsr` registry DB; reads geo from separate Master Data DB; writes geo seeds to it |
| Geo connector | FarmerGeoResolverImpl in [[entity-g2p-bridge-connectors]] resolves geo data for G2P Bridge disbursements targeted at farmers | Geo data consumed from [[entity-master-data-service]]; no custom geo-resolver |
| NSR self-description | Purpose-built domain deployment | Explicitly described as a "prototype" of a national-scale registry |
| AWE DB seeding | Seeded via db-seed job during install | Same pattern; AWE DB seeded as part of NSR db-seed |
| Extension tables | Agricultural sub-tables (not present in generic registry) | NSR-specific extension tables |
| Sample data | Available via db-seed flag | 100 sample households + 500 individuals + NSR sub-tables |
| MinIO usage | Profile images | Profile images + Jinja templates for document generation |
| Partner API backend | operator-switchable: `partner-mgmt` / `keymanager` / `local` | Not specified in ingested structural files |

## Open questions

- What OpenG2P Registry Platform version each of these charts tracks is not visible in the ingested structural files — the application images are built from the registry platform repos, but version pinning is not present in the Helm chart values.
- Whether Farmer Registry and NSR can coexist in the same namespace or require separate namespaces is not addressed in the ingested sources.
- The NSR is described as a "prototype" — it is unclear what production-readiness gaps remain relative to a full national social registry deployment.
