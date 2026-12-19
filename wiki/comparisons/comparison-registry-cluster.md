---
title: Registry Cluster — OpenG2P Registry Instances
type: comparison
slug: comparison-registry-cluster
sources:
  - raw/repos/farmer-registry/README.md
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/Chart.yaml
  - raw/repos/agents-registry/README.md
  - raw/repos/agents-registry/helm/openg2p-agents-registry/Chart.yaml
  - raw/repos/crop-sown-registry/README.md
  - raw/repos/crop-sown-registry/helm/openg2p-crop-sown-registry/Chart.yaml
  - raw/repos/disability-registry/README.md
  - raw/repos/disability-registry/helm/openg2p-disability-registry/Chart.yaml
related:
  - concept-registry-thin-overlay
  - concept-registry-thin-overlay
  - concept-openg2p-modules
  - concept-consent-enforcement
  - concept-partner-signing
  - concept-approval-workflow
  - comparison-registry-variants
  - entity-farmer-registry
  - entity-agents-registry
  - entity-crop-sown-registry
  - entity-disability-registry
  - entity-national-social-registry
  - entity-id-generator
  - entity-master-data-service
  - entity-awe
tags:
  - registry
  - comparison
  - farmer-registry
  - agents-registry
  - crop-sown-registry
  - disability-registry
  - nsr
  - domain-specific
  - helm
  - deployment
created: 2026-09-08T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/e5cb02d149b674c073fe4181af9c7ef0a3efcbaa/README.md
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/e5cb02d149b674c073fe4181af9c7ef0a3efcbaa/helm/openg2p-farmer-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/agents-registry/blob/c031adc92e42c8c6f9817185c5bd1d03bc2f2933/README.md
  - >-
    https://github.com/OpenG2P/agents-registry/blob/c031adc92e42c8c6f9817185c5bd1d03bc2f2933/helm/openg2p-agents-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/crop-sown-registry/blob/f7059e5512125b09922bb69085e14b6fe6a8f741/README.md
  - >-
    https://github.com/OpenG2P/crop-sown-registry/blob/f7059e5512125b09922bb69085e14b6fe6a8f741/helm/openg2p-crop-sown-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/disability-registry/blob/1208a6fed5d2e69fed09636406b76c92339afec5/README.md
  - >-
    https://github.com/OpenG2P/disability-registry/blob/1208a6fed5d2e69fed09636406b76c92339afec5/helm/openg2p-disability-registry/Chart.yaml
cross_input_hash: 28eb4982a1c3cff58098816cfba6447a8c7a9cdd4675c1f55b0c10c30f3126d7
---
## Purpose

This page compares the ingested OpenG2P registry instances to surface both the structural pattern they share and the domain-specific divergences. The shared pattern is documented in [[concept-registry-thin-overlay]]; this page focuses on how each instance diverges. [[entity-national-social-registry]] exists in the wiki but was not in this synthesis batch; that row is derived from the existing entity page. Social Registry (a third beneficiary instance) has no entity page yet.

## Cluster

- [[entity-farmer-registry]] — agricultural population; extends the platform with lands, crops, livestock, and farm input domain objects; issues farmer IDs; analytics, maps, and VC/credential card; production-ready.
- [[entity-national-social-registry]] — national social protection; manages individuals and households; NSR-specific extension tables; 12-digit individual / 10-digit household IDs; prototype/demo grade. Entity page exists but was not in this synthesis batch.
- [[entity-agents-registry]] — field agents for agricultural programs (extension agents, development agents, animal health workers); tracks assignments, qualifications, and training; VC/credential card; consent enforcement explicitly off; no analytics layer.
- [[entity-crop-sown-registry]] — agricultural activity register, not a beneficiary registry; registrants are Clusters (farmer groups + allocated plots); records are crop-season activity events (plan → prepare → sow → observe → harvest); analytics and Superset dashboards; AWE-driven Cluster approval lifecycle.
- [[entity-disability-registry]] — persons with disability; country-agnostic; maps to SPDCI DO.DR data objects (DO.DR.01–10); five support sub-registers; analytics, maps, three additional DCI endpoints; `has_unmet_support_need` derived flag as the central operational question.
- Social Registry — a third beneficiary registry instance; entity page not yet available.

## How they fit together

All instances are built on the same OpenG2P Registry Platform application code using the thin-overlay pattern. None owns the shared platform codebase — they are wrapper charts and extension Python packages on top of versioned platform images. Bug fixes and feature additions in the platform propagate to all instances on their next image tag bump.

The shared structural pattern is identical across all ingested instances:
- Three API surfaces (Staff Portal, Partner, Beneficiary Portal) deployed as independent workloads from a single Docker image, selected by an audience env var
- Keycloak OIDC gating on Staff and Beneficiary Portal APIs; DCI partner signature verification on Partner API (see [[concept-partner-signing]])
- AWE-driven change lifecycle for all mutations; AWE callback secret written to commons-services by db-seed at install time
- Dependency on [[entity-id-generator]] for enrollment ID assignment
- Dependency on [[entity-master-data-service]] for all code lists read live at runtime
- Celery + Redis pair for async record processing

Where they diverge: registrant type, domain data model, consent enforcement, analytics presence, credential issuance, additional API endpoints, and production-readiness grade.

## Distinctions

| Dimension | Farmer Registry | NSR | Agents Registry | Crop Sown Registry | Disability Registry |
|---|---|---|---|---|---|
| **Registrant type** | Individual farmer | Individual / Household | Field agent (institutional) | Cluster (farmer group + plot allocation) | Individual with disability |
| **Subject of consent** | Beneficiary (farmer) | Beneficiary | None — institutional records | None — not personal data | Beneficiary |
| **Consent enforcement** | On (default) | On (default) | Off (explicit) | On (default) | On (default) |
| **Domain objects** | Farmer, Land, Main Crops | Individual, Household, NSR sub-tables | Agent, AgentTraining | Cluster, Crop Season Activity | PersonWithDisability, DisabilityDetail, 5 support sub-registers, RelatedPerson, ProgramEnrolment |
| **ID prefix / pool** | Farmer IDs | 12-digit individual, 10-digit household | 8-digit agent (`AGENT_*`) | 10-digit cluster (`CL-`) | Deployment-configured pool |
| **Analytics layer** | Yes — views, maps, Superset dashboards | No | No | Yes — Superset dashboards | Yes — views, maps, Superset dashboards |
| **VC / credential card** | Yes — farmer-card.svg, `farmer_vc_view` | No | Yes — agent-card.svg, `agent_vc_view` | No | No |
| **Additional DCI endpoints** | None | None | None | None | 3 disability-specific DCI endpoints (get-disability-status, get-disability-details, get-disability-support) |
| **Standard alignment** | None stated | None stated | None stated | None stated | SPDCI DO.DR.01–10 |
| **Record model** | Snapshot | Snapshot | Snapshot | Append-only activity events per plot/season | Snapshot + 5 support sub-registers |
| **Production readiness** | Production-ready | Prototype/demo | Production-ready | Production-ready | Production-ready |

## Open questions

- [[entity-national-social-registry]] was not in this synthesis batch; the NSR row above is inferred from the existing entity page and may be stale relative to the current platform version.
- Social Registry (a third beneficiary instance) is referenced in platform documentation but has no entity page; this comparison is incomplete until that page is produced.
- The Crop Sown Registry disables the beneficiary portal because there is no individual beneficiary subject. Is this the expected model for all activity-type registries to be built on this pattern?
- [[entity-agents-registry]] is explicitly scoped to receiving data in but not exposing agent data outward through the exchange. Is this by design for all institutional registries, or is it specific to agents?
- Disability Registry's `has_unmet_support_need` derived flag appears in four independent places (models, section metadata, DCI templates, reporting views). The entity page flags a mismatch between these as a known silent failure mode — worth tracking in [[wiki/research-queue.md]].
