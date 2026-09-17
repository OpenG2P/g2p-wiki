---
title: Registry Variants — Farmer Registry vs National Social Registry
type: comparison
slug: comparison-registry-variants
sources:
  - raw/repos/farmer-registry/README.md
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/Chart.yaml
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/questions.yaml
  - >-
    raw/repos/farmer-registry/helm/openg2p-farmer-registry/templates/_validate.tpl
  - raw/repos/national-social-registry/README.md
  - raw/repos/national-social-registry/helm/openg2p-nsr/Chart.yaml
  - raw/repos/national-social-registry/helm/openg2p-nsr/questions.yaml
  - raw/repos/national-social-registry/helm/openg2p-nsr/templates/_validate.tpl
related:
  - entity-farmer-registry
  - entity-national-social-registry
  - entity-id-generator
  - entity-awe
  - entity-consent-manager
  - concept-openg2p-modules
  - concept-id-generation
  - concept-approval-workflow
  - concept-partner-signing
tags:
  - registry
  - farmer
  - nsr
  - comparison
  - helm
  - domain-specific
created: 2026-09-13T00:00:00.000Z
updated: 2026-09-13T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/03eb3cad247750a8f7881beefb88105ebde0c9bd/README.md
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/03eb3cad247750a8f7881beefb88105ebde0c9bd/helm/openg2p-farmer-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/03eb3cad247750a8f7881beefb88105ebde0c9bd/helm/openg2p-farmer-registry/questions.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/03eb3cad247750a8f7881beefb88105ebde0c9bd/helm/openg2p-farmer-registry/templates/_validate.tpl
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/3e44be794f1759d453862f632845e5fd378c5c0a/README.md
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/3e44be794f1759d453862f632845e5fd378c5c0a/helm/openg2p-nsr/Chart.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/3e44be794f1759d453862f632845e5fd378c5c0a/helm/openg2p-nsr/questions.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/3e44be794f1759d453862f632845e5fd378c5c0a/helm/openg2p-nsr/templates/_validate.tpl
---
## Purpose

This page answers: what structurally differs between the Farmer Registry and the National Social Registry, and what is the shared platform layer underneath both?

## Cluster

- [[entity-farmer-registry]] — a domain-specific beneficiary registry for agricultural populations, managing farmer records, households, land holdings, crops, livestock, and farm inputs; issues farmer IDs; operational status
- [[entity-national-social-registry]] — a national-scale social registry prototype managing individuals and households generically at national scale; issues individual (12-digit) and household (10-digit) IDs; currently marked as a prototype/reference deployment

## How they fit together

Both sit on the same OpenG2P Registry Platform application codebase — the backend code is shared. What differs is the domain-specific Helm chart that packages it: agricultural extension tables and farmer-specific ID configuration for the Farmer Registry; generic individual/household tables and NSR-specific branding for the NSR. Both charts were refactored from thin wrappers over an `openg2p-registry` base chart to self-contained charts that inline the base chart templates directly, eliminating the inter-chart version coupling.

Both share the same deployment pattern:
- Three backend APIs (Staff Portal API, Partner API, Beneficiary Portal API) plus a Staff Portal UI
- AWE integration via the shared-environment AWE instance (not bundled in either chart)
- IAM self-registration hook job at post-install/post-upgrade
- db-seed hook job for sample data, MinIO uploads, and AWE HMAC callback secret
- ID Generator sub-chart for unique ID issuance
- 18-character Helm release name cap enforced by `_validate.tpl` (same root cause: Kubernetes label value length limit on `postgres-init` Job names)
- Consent enforcement on the Partner API (fail-closed default; `consentEnforcementEnabled: true`)
- Partner signature validation with three configurable backends (`partner-mgmt`, `keymanager`, `local`)

## Distinctions

| Dimension | Farmer Registry | National Social Registry |
|---|---|---|
| **Domain** | Agricultural: farmers, land, crops, livestock, farm inputs | General: individuals, households |
| **ID types** | Farmer IDs (digit length per config) | Individual (12-digit) + Household (10-digit) |
| **Status** | Operational | Prototype / reference |
| **Extension tables** | Agricultural sub-tables (lands, crops, livestock, inputs) | Minimal NSR-specific sub-tables on individual/household |
| **Geo seeding** | Reads from shared Master Data DB | Reads from Master Data DB; db-seed job also writes NSR geo reference data to Master Data DB |
| **Sample data** | Farmers + households | 100 households + 500 individuals + NSR sub-tables + Jinja templates + MinIO images |
| **Profile images** | MinIO (pre-signed S3 URLs) | MinIO (pre-signed S3 URLs; MinIO S3 host must be publicly reachable from browsers) |

The NSR db-seed job is notably more elaborate: it seeds the AWE callback secret, uploads Jinja document templates to MinIO, uploads sample profile images, and optionally loads 100 households and 500 individuals. The Farmer Registry db-seed is simpler, reflecting a less prototype-heavy posture.

## Open questions

- The NSR is described as a "prototype" — what is the production roadmap and when will it reach operational status?
- Farmer Registry agricultural extension tables (land, crop, livestock, farm inputs) are referenced in the README but are not present in the ingested Helm chart structural files — are they defined in the Registry Platform application layer rather than the chart?
- Both repos reference `openg2p-registry` platform application code but neither includes the platform source. What version of the registry platform is the current baseline for each?
- The NSR seeds geo reference data into the Master Data DB during its db-seed job. Is there a risk of seed-data conflicts if both an NSR instance and a Farmer Registry instance are deployed into the same environment against the same Master Data DB?
