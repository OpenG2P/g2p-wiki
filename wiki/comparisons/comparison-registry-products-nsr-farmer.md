---
title: Registry Products — NSR and Farmer Registry
type: comparison
slug: comparison-registry-products-nsr-farmer
sources:
  - raw/repos/farmer-registry/README.md
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/Chart.yaml
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/values.yaml
  - raw/repos/national-social-registry/README.md
  - raw/repos/national-social-registry/helm/openg2p-nsr/Chart.yaml
  - raw/repos/national-social-registry/helm/openg2p-nsr/values.yaml
  - raw/gitbook/products/registry/farmer-registry.md
  - raw/gitbook/products/registry/national-social-registry.md
related:
  - entity-farmer-registry
  - entity-national-social-registry
  - entity-openg2p-registry-gen2-deployment
  - source-gitbook-products-registry-farmer-registry
  - source-gitbook-products-registry-national-social-registry
  - source-gitbook-products-registry-registry-deployment-helm-chart-4-x
  - comparison-registry-gen2-platform-architecture
  - concept-functional-id-generation
tags:
  - registry
  - products
  - nsr
  - farmer-registry
  - helm
  - thin-wrapper
created: 2026-05-05
updated: 2026-05-05
confidence: high
---

## Purpose

This comparison examines how the National Social Registry (NSR) and Farmer Registry are structured as domain-specific product configurations of the OpenG2P Registry Gen2 platform, contrasting their domain scope, data models, ID types, and the identical thin-wrapper Helm pattern they both follow.

## Cluster

- [[entity-national-social-registry]] — A national-scale registry of poor and vulnerable individuals and households used for social-protection programme targeting and delivery.
- [[entity-farmer-registry]] — A registry of farmers and their associated agricultural assets (households, land parcels, crops, livestock, farm inputs) used by agricultural and social-protection programmes.
- [[entity-openg2p-registry-gen2-deployment]] — The base `openg2p-registry` Helm chart that both product configurations depend on and extend via thin wrapper charts.

## How they fit together

Both NSR and Farmer Registry follow an identical two-layer architectural pattern:

1. A **domain extension Python package** (`nsr-extension` / `farmer-extension`) containing SQLAlchemy models, Pydantic schemas, domain services, ID generator configuration, meta-data seeding SQL, and sample data.
2. A **thin Helm wrapper chart** (`openg2p-nsr` / `openg2p-farmer-registry`) that depends on the base `openg2p-registry` chart (version `0.0.0-develop`) and overrides only: Docker image references for all five components, and `idTypes` configuration.

```
openg2p-registry  (base Helm chart — openg2p-registry-gen2-deployment)
├── openg2p-nsr                 (wrapper: nsr-extension images + individual/household ID types)
└── openg2p-farmer-registry     (wrapper: farmer-extension images + farmer/household ID types)
```

Neither wrapper chart defines Kubernetes Deployment templates, Service templates, Ingress rules, Keycloak init Jobs, RabbitMQ wiring, or PostgreSQL configuration — all infrastructure is inherited from the base chart. Each wrapper chart's `values.yaml` contributes only image tag overrides and the `idTypes` map.

Both products are documented in the GitBook ([[source-gitbook-products-registry-farmer-registry]], [[source-gitbook-products-registry-national-social-registry]]) from a domain and use-case perspective, complementing the deployment mechanics described in the entity pages.

Both products are certified Rancher partner applications (minimum Kubernetes 1.23), expose the same five services (Staff Portal API, Staff Portal UI, Partner API, Beneficiary Portal API, ID Generator), and disable the Beneficiary Portal API by default. Both deploy the same six workload types (Staff Portal API, Partner API, Staff Portal UI, Celery Beat Producer, Celery Worker, DB Seed Job).

## Distinctions

| Dimension | NSR | Farmer Registry |
|---|---|---|
| Domain | Social protection — individuals and households | Agriculture — farmers, households, land, crops, livestock, farm inputs |
| Primary domain entities | Individual, Household | Farmer, Household, Land, Crop, Livestock, Farm Input, Membership |
| ID type keys | `individual` (12 digits), `household` (10 digits) | `farmer` (12 digits), `household` (10 digits) |
| Domain extension package | `nsr-extension` | `farmer-extension` |
| Helm chart name | `openg2p-nsr` | `openg2p-farmer-registry` |
| DB Seed sample data (dev/test) | 5 demo households, 15 demo individuals | Demo households, farmers, lands, crops, livestock, farm inputs |
| Inherited but unused ID types | `farmer` id-type inherited from base chart defaults; not used at runtime | None documented |

A notable asymmetry: the base chart's default `idTypes` map includes a `farmer` entry, which NSR inherits but does not use — because NSR register mnemonics are `Individual` and `Household` exclusively, not `Farmer`. This residual entry has no runtime effect but is a potential source of operator confusion, documented explicitly in [[entity-national-social-registry]].

## Open questions

- The exact register mnemonics used by the Farmer Registry (what appears in `g2p_register_definitions`) are inferred from the domain model description but not confirmed by structural files; the entity notes this gap.
- Neither product exposes an OpenAPI specification in its structural files; endpoint paths are inherited from the base API repos (`openg2p-registry-gen2-apis`) but which of those endpoints are active in each product deployment is not documented in available sources.
- The scope of the `nsr-extension` domain model (whether it defines fields beyond the `Individual` and `Household` core entities) is not detailed in available sources; the `farmer-extension` package is more thoroughly documented with its seven entity types.
