---
title: Registry Product Instantiations — Farmer Registry and National Social Registry
type: comparison
slug: comparison-registry-product-instantiations
sources:
  - raw/repos/farmer-registry/README.md
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/Chart.yaml
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/values.yaml
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/questions.yaml
  - raw/repos/national-social-registry/README.md
  - raw/repos/national-social-registry/helm/openg2p-nsr/Chart.yaml
  - raw/repos/national-social-registry/helm/openg2p-nsr/values.yaml
  - raw/repos/national-social-registry/helm/openg2p-nsr/questions.yaml
related:
  - entity-farmer-registry
  - entity-national-social-registry
  - entity-openg2p-registry-gen2-deployment
  - source-gitbook-products-registry-farmer-registry
  - source-gitbook-products-registry-national-social-registry
  - source-gitbook-products-registry-registry-concepts
  - source-gitbook-products-registry-registry-deployment-helm-chart-4-x
  - source-gitbook-products-registry-registry-deployment-readme
  - concept-metadata-driven-registry-configuration
  - concept-functional-id-generation
tags:
  - registry
  - farmer-registry
  - national-social-registry
  - product
  - comparison
created: 2026-05-03
updated: 2026-05-03
confidence: high
---

## Purpose

Answers: how are concrete OpenG2P registry products built on top of the Registry Gen 2 platform, and what distinguishes the Farmer Registry from the National Social Registry while sharing an identical architectural pattern?

## Cluster

- [[entity-farmer-registry]] — a social-protection and agricultural programme registry managing farmers, households, land parcels, crops, livestock, farm inputs, and membership details; deployed by agricultural and rural-development programmes to target, enrol, and deliver benefits.
- [[entity-national-social-registry]] — a national-level registry of poor and vulnerable individuals and households used to target, enrol, and deliver social-protection programmes; designed for country-scale deployment.

The base platform that both products wrap is documented in [[entity-openg2p-registry-gen2-deployment]] (the `openg2p-registry` Helm chart, v0.0.0-develop).

## How they fit together

Both products follow an identical three-layer composition pattern, confirmed across entity pages and [[source-gitbook-products-registry-farmer-registry]] and [[source-gitbook-products-registry-national-social-registry]]:

**Layer 1 — Base Helm chart (`openg2p-registry`):** provides all Kubernetes infrastructure — Deployments, Services, Istio Gateway + VirtualService ingress, Keycloak init Job, RabbitMQ wiring, Celery Beat/Worker configuration, HPA, logging Flow (Banzai/Fluentd), and ID Generator sub-chart. Neither product redefines any base-chart template.

**Layer 2 — Domain extension Python package (`farmer-extension/` or `nsr-extension/`):** the product-specific contribution, adding:
- SQLAlchemy ORM models for domain entities
- Pydantic request/response schemas
- Domain services (business logic)
- ID Generator type configuration (id-type key and digit count)
- Seed SQL populating `g2p_register_definitions`, `g2p_register_ui_tabs`, `g2p_register_sections`, attribute lookup tables, and optionally demo records

**Layer 3 — Thin Helm wrapper chart (`openg2p-farmer-registry` or `openg2p-nsr`):** contributes only Docker image overrides (pointing to product-branded images built from the extension package) and ID-type configuration. All infrastructure templates, ingress rules, resource defaults, and helper jobs come from the base chart dependency.

The five Docker images produced per product follow the naming convention `openg2p/openg2p-<product>-<component>:<branch>` (e.g., `openg2p/openg2p-farmer-registry-staff-portal-api:develop`, `openg2p/openg2p-nsr-celery:develop`).

## Distinctions

| Dimension | Farmer Registry | National Social Registry (NSR) |
|---|---|---|
| Domain focus | Agricultural programme targeting | Social protection targeting |
| Primary registrant | Farmer (individual) | Individual (vulnerable person) |
| Secondary registrant | Household (grouping of farmers) | Household (family unit) |
| ID type: primary | `farmer` — 12-digit | `individual` — 12-digit |
| ID type: household | `household` — 10-digit | `household` — 10-digit |
| Domain entities | Land, Crop, Livestock, Farm Input, Membership | Socio-economic attributes for vulnerability targeting |
| Extension package | `farmer-extension/` | `nsr-extension/` |
| Helm chart name | `openg2p-farmer-registry` | `openg2p-nsr` |
| Beneficiary Portal API | Disabled by default | Disabled by default |
| Sample data | 5 demo households + farmers, lands, crops, livestock, farm inputs | 5 demo households + 15 demo individuals |
| Vestigial id-types | None noted | `farmer` id-type inherited from base chart default `idTypes` map; unused at runtime (NSR mnemonics are `Individual` and `Household` exclusively) |
| Rancher catalog | `catalog.cattle.io/certified: partner` | `catalog.cattle.io/certified: partner` |
| Min Kubernetes | 1.23.0 | 1.23.0 |

**Shared operator-configurable surface (both `questions.yaml` forms):** base hostname, per-component enable/disable toggles, per-image repository and tag overrides, log shipping configuration, DB seed enable/disable + sample-data toggle, ID type note (edit-YAML path for structural changes).

## Open questions

- Neither product includes an OpenAPI specification in the ingested structural files. HTTP endpoint paths added by each domain extension package (beyond the base chart's services) are not determinable from available sources.
- Both products version at `0.0.0-develop` and declare the base chart dependency as `0.0.0-develop`. It is unclear whether products and base chart are always upgraded in lockstep, or whether each product will pin a specific released base chart version at GA.
- The NSR documentation notes the vestigial `farmer` id-type in the base chart's default `idTypes` map. Whether this id-type is actually registered with the ID Generator service at runtime (and thus wastes a registration slot or creates confusion) is not confirmed by available sources.
- Neither entity page captures migration files in the structural snapshot. Whether domain entities are created via Alembic/SQLAlchemy migrations, Django migrations, or purely via the DB seed SQL job is not determinable.
