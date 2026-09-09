---
title: Registry Cluster — NSR vs Farmer Registry
type: comparison
slug: comparison-registry-cluster
sources:
  - raw/repos/national-social-registry/README.md
  - raw/repos/national-social-registry/helm/openg2p-nsr/Chart.yaml
  - >-
    raw/repos/national-social-registry/helm/openg2p-nsr/templates/db-seed/job.yaml
  - >-
    raw/repos/national-social-registry/helm/openg2p-nsr/templates/iam-register/job.yaml
  - raw/repos/farmer-registry/README.md
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/Chart.yaml
  - >-
    raw/repos/farmer-registry/helm/openg2p-farmer-registry/templates/db-seed/job.yaml
  - >-
    raw/repos/farmer-registry/helm/openg2p-farmer-registry/templates/iam-register/job.yaml
related:
  - concept-registry-pattern
  - concept-openg2p-modules
  - concept-consent-enforcement
  - concept-approval-workflow
  - entity-national-social-registry
  - entity-farmer-registry
  - entity-id-generator
  - entity-master-data-service
  - entity-awe
tags:
  - registry
  - comparison
  - nsr
  - farmer-registry
  - domain-specific
  - helm
  - deployment
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/3e44be794f1759d453862f632845e5fd378c5c0a/README.md
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/3e44be794f1759d453862f632845e5fd378c5c0a/helm/openg2p-nsr/Chart.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/3e44be794f1759d453862f632845e5fd378c5c0a/helm/openg2p-nsr/templates/db-seed/job.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/3e44be794f1759d453862f632845e5fd378c5c0a/helm/openg2p-nsr/templates/iam-register/job.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/03eb3cad247750a8f7881beefb88105ebde0c9bd/README.md
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/03eb3cad247750a8f7881beefb88105ebde0c9bd/helm/openg2p-farmer-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/03eb3cad247750a8f7881beefb88105ebde0c9bd/helm/openg2p-farmer-registry/templates/db-seed/job.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/03eb3cad247750a8f7881beefb88105ebde0c9bd/helm/openg2p-farmer-registry/templates/iam-register/job.yaml
---
## Purpose

This page compares the two ingested OpenG2P registry instances — [[entity-national-social-registry]] (NSR) and [[entity-farmer-registry]] — to surface both the structural pattern they share and the domain-specific divergences. A third registry instance (Social Registry) exists but its entity page has not been ingested; this comparison is therefore incomplete until that page is produced.

## Cluster

- [[entity-national-social-registry]] — NSR: national-scale social protection registry; manages individuals, households, and NSR-specific extension tables; 12-digit individual / 10-digit household IDs; described as a prototype/demo-grade deployment.
- [[entity-farmer-registry]] — Farmer Registry: domain-specific registry for agricultural populations; extends the registry platform with lands, crops, livestock, and farm input domain objects; issues farmer IDs; production-ready packaging.
- Social Registry — third cluster member; entity page not yet ingested; see deployment and gitbook sources for indirect evidence.

## How they fit together

Both are built on the same OpenG2P Registry Platform application code. Neither NSR nor Farmer Registry owns that codebase — they are domain-specific packaging and Helm chart layers on top of shared application images. This means a bug fix or feature in the Registry Platform propagates to both instances on their next image tag bump; neither can independently evolve the application logic.

The shared structural pattern ([[concept-registry-pattern]]) is identical across both:
- Three API surfaces (Staff Portal, Partner, Beneficiary Portal) deployed as independent workloads
- Keycloak OIDC gating on Staff Portal and Beneficiary Portal; DCI partner signature verification + consent enforcement on Partner API
- Three Helm hook jobs at install time (db-seed, iam-register, AWE HMAC secret)
- Dependency on shared AWE instance (not bundled per-chart)
- Dependency on [[entity-id-generator]] for enrollment ID assignment
- Dependency on [[entity-master-data-service]] for geo reference data
- Celery + Redis pair (beat producer + worker) for async record processing

The two charts arrived at the same engineering solutions independently for the same constraints (18-character release name cap, AWE HMAC secret lifecycle, chart self-sufficiency from base chart) — both carry the same fix patterns, suggesting the fixes were ported from one to the other when discovered.

## Distinctions

| Dimension | NSR | Farmer Registry |
|---|---|---|
| Target population | National social protection beneficiaries | Agricultural producers |
| Domain extension tables | Individuals, Households, NSR sub-tables | Lands, Crops, Livestock, Farm Inputs |
| ID types configured | 12-digit individual, 10-digit household | Farmer ID (digit count not confirmed in sources) |
| Maturity signal | Prototype/demo-grade (README states explicitly) | Production-ready packaging |
| Sample data | 100 households, 500 individuals (optional db-seed) | Seeded via db-seed job (volume unspecified) |
| MinIO usage | Profile images + Jinja templates | Profile images |
| AWE deployment | Shared via commons-services | Shared via commons-services |
| Base chart strategy | Inlined (absorbed from base chart) | Inlined (same approach) |
| IAM registration | Post-install Job; mnemonic = Keycloak client_id | Post-install Job; same pattern |

Both charts enforce the 18-character release name cap and use an identical AWE HMAC secret hook fix (dedicated pre-install Secret with `resource-policy: keep`). The fact that both charts carry the same fix pattern suggests convergence through code sharing or patch propagation, but the exact mechanism is not documented in the ingested sources.

## Open questions

- Social Registry entity page is not yet ingested. It is the third registry cluster member and may carry additional structural distinctions (different domain extension tables, different ID type configuration, different sample data). The comparison is incomplete without it.
- The NSR's "prototype/demo-grade" designation raises the question: what would a production-grade NSR deployment require beyond what the current chart provides? The README states this but does not enumerate the gaps.
- The relationship between NSR/Farmer Registry Docker images and the upstream Registry Platform images is described as "NSR-branded variants" and "Farmer Registry images" respectively, but which packages are layered on top of the base image is not visible from Helm chart structural files alone.
- Whether NSR and Farmer Registry can coexist in the same Kubernetes cluster (different namespaces, same commons layer) is implied by the IAM self-registration pattern (each uses its own `client_id`) but not explicitly confirmed by the ingested sources.
