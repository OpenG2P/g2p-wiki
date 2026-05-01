---
title: Farmer Registry vs National Social Registry — Extension Comparison
type: comparison
slug: comparison-registry-extensions
sources:
  - raw/repos/farmer-registry/README.md
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/Chart.yaml
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/values.yaml
  - raw/repos/national-social-registry/README.md
  - raw/repos/national-social-registry/helm/openg2p-nsr/README.md
  - raw/repos/national-social-registry/helm/openg2p-nsr/Chart.yaml
  - raw/repos/national-social-registry/helm/openg2p-nsr/values.yaml
related:
  - entity-farmer-registry
  - entity-national-social-registry
  - entity-openg2p-registry-gen2-deployment
  - concept-registry-extension-pattern
tags: [registry, gen2, extension, farmer-registry, nsr, comparison]
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Purpose

This comparison answers: how do the Farmer Registry and the National Social Registry (NSR) differ from each other and from the base Registry Gen 2 platform, and what does each extension contribute beyond the shared infrastructure?

## Cluster

- [[entity-farmer-registry]] — agricultural domain registry tracking farmers, households, land parcels, crops, livestock, farm inputs, and programme memberships; used by agricultural and social-protection programmes to target and deliver benefits.
- [[entity-national-social-registry]] — national-scale social protection registry tracking individuals and households; used by government social-protection programmes to target, enrol, and deliver benefits.

Both inherit all infrastructure from the `openg2p-registry` base Helm chart ([[entity-openg2p-registry-gen2-deployment]]). The pattern they share is described in [[concept-registry-extension-pattern]].

## How they fit together

Both extensions follow an identical structural pattern:

1. A Python extension package (farmer-extension / nsr-extension) adds SQLAlchemy models, Pydantic schemas, domain services, ID generator configuration, and seed SQL on top of the base registry schema.
2. A thin Helm wrapper chart overrides Docker images and ID type configuration; all Kubernetes templates, ingress definitions, Celery/RabbitMQ wiring, Keycloak init, and resource defaults are inherited verbatim from the `openg2p-registry` base chart (version `0.0.0-develop`).
3. Both deploy the same five application workloads plus a DB Seed Job: Staff Portal API, Partner API, Staff Portal UI, Celery Beat Producer, Celery Worker.
4. Both register in the Rancher catalog as certified partner applications (`catalog.cattle.io/certified: partner`) targeting Kubernetes ≥ 1.23.
5. Both expose the same five networked services: Staff Portal UI, Staff Portal API, Partner API, ID Generator, and (disabled by default) Beneficiary Portal API.

The two extensions are independently versioned and independently deployable. There is no cross-dependency between `farmer-extension` and `nsr-extension`.

## Distinctions

| Dimension | Farmer Registry | National Social Registry (NSR) |
|---|---|---|
| **Primary domain** | Agriculture | National social protection |
| **Root entity** | Farmer (12-digit ID, key: `farmer`) | Individual (12-digit ID, key: `individual`) |
| **Group entity** | Household (10-digit ID, key: `household`) | Household (10-digit ID, key: `household`) |
| **Additional domain models** | Land, Crop, Livestock, Farm Input, Membership | None beyond Individual + Household |
| **Helm chart name** | `openg2p-farmer-registry` | `openg2p-nsr` |
| **Python package** | `farmer-extension/` | `nsr-extension/` |
| **Unused inherited ID type** | None documented | `farmer` id-type from base chart default map (no runtime effect) |
| **Sample data** | 5 demo households, farmers, lands, crops, livestock, farm inputs | 5 demo households, 15 demo individuals |
| **Beneficiary Portal API** | Disabled by default; not prominently documented | Disabled by default; toggle exposed in Rancher form |
| **Scale positioning** | Not specified | National scale explicitly stated |

Both issue two foundational ID types — one 12-digit for the primary individual entity and one 10-digit for households. The ID keys differ (`farmer` vs `individual`) but the digit lengths are identical, reflecting a shared infrastructure convention in the base chart rather than a domain requirement.

## Open questions

- Are there other domain-specific extensions of Registry Gen 2 beyond Farmer Registry and NSR (e.g., health, education, urban poor)? The extension pattern is well-defined enough to be applied broadly, but no other instantiations are documented in the current entity set.
- NSR inherits a `farmer` id-type from the base chart's default `idTypes` map but declares it unused. It is unclear whether future NSR versions will remove this inherited default or whether the base chart default will change.
- The Beneficiary Portal API is disabled by default in both extensions; no use-case documentation for it appears in the current structural sources. Its intended beneficiary-facing self-service scenario is undocumented.
- Both extensions version at `0.0.0-develop`; the branch-equals-version convention means a release tag branch (e.g. `1.0.0`) would carry the matching SemVer. It is not documented whether Farmer Registry and NSR are expected to release in lockstep with the base chart.
