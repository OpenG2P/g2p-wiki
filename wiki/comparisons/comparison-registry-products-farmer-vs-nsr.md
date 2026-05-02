---
title: "Registry Domain Products: Farmer Registry vs National Social Registry"
type: comparison
slug: comparison-registry-products-farmer-vs-nsr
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
  - concept-registry-extension-pattern
  - concept-functional-id-generation
  - source-gitbook-products-registry-farmer-registry
  - source-gitbook-products-registry-national-social-registry
tags:
  - registry
  - farmer-registry
  - nsr
  - domain-product
  - helm
  - extension-pattern
created: 2026-05-02
updated: 2026-05-02
confidence: high
---

## Purpose

This page answers how [[entity-farmer-registry]] and [[entity-national-social-registry]] compare as domain-specific products built on top of the OpenG2P Registry Gen2 platform, and what the structural differences between them are.

## Cluster

- [[entity-farmer-registry]] — Registry Gen2 deployment specialised for agricultural programmes; registers farmers, households, land parcels, crops, livestock, and farm inputs.
- [[entity-national-social-registry]] — Registry Gen2 deployment specialised for national social protection; registers individuals and households for social-protection targeting and delivery.

## How they fit together

Both products follow the same **registry extension pattern**: each contributes a domain-specific Python extension package (models, schemas, services, ID configuration, seed SQL) and a thin Helm wrapper chart that overrides the `openg2p-registry` base chart with domain-branded Docker images and domain-specific ID type configuration. Neither product redefines any Kubernetes infrastructure template — all ingress rules, service definitions, Celery wiring, Keycloak initialisation, and RabbitMQ integration are inherited wholesale from the base chart.

**Shared structural elements:**
- Six Docker images per product (staff-portal-api, partner-api, staff-portal-ui, celery-beat-producer, celery-worker, db-seed), each built from the product's own extension package layered on the Gen2 base.
- A DB Seed Kubernetes Job that loads register definitions, UI schemas, tabs, sections, and attribute lookups; an optional `loadSampleData` flag inserts demo data for development and test environments.
- A Rancher catalog `questions.yaml` form for operator-driven installs, covering hostname, image overrides, Keycloak and PostgreSQL coordinates, and component enable/disable toggles.
- Target Kubernetes version ≥ 1.23; chart versioning matches branch name (`0.0.0-develop` on `develop` branch).

See [[concept-registry-extension-pattern]] for the general description of this architectural pattern.

## Distinctions

| Dimension | Farmer Registry | National Social Registry |
|---|---|---|
| Domain entities | Farmer, Household, Land, Crop, Livestock, Farm input, Membership (7 types) | Individual, Household (2 types) |
| Primary ID types | `farmer` (12-digit), `household` (10-digit) | `individual` (12-digit), `household` (10-digit) |
| Unused inherited ID type | None | `farmer` id-type inherited from base chart defaults; unused at runtime |
| Beneficiary Portal API | Present (base chart), disabled by default | Present (base chart), disabled by default |
| Demo data shipped | Households, farmers, lands, crops, livestock, farm inputs | 5 demo households, 15 demo individuals |
| Helm chart name | `openg2p-farmer-registry` | `openg2p-nsr` |
| Image prefix | `openg2p/openg2p-farmer-registry-*` | `openg2p/openg2p-nsr-*` |
| Extension package | `farmer-extension/` | `nsr-extension/` |
| Programme context | Agricultural / social-protection programmes targeting farmers | National-level social-protection programmes targeting vulnerable households |

**Key asymmetry:** The Farmer Registry targets a richer agricultural domain with seven entity types, whereas NSR abstracts programme participants to just Individual and Household. Both issue IDs of the same digit lengths (12 for the person-level entity, 10 for household), which reflects a shared foundational ID convention rather than coincidence.

Source [[source-gitbook-products-registry-farmer-registry]] notes the Farmer Registry exposes two registers (Farmer Register and Household Register); [[source-gitbook-products-registry-national-social-registry]] describes NSR as a centrally-maintained socio-economic repository consolidating data from multiple sources.

## Open questions

- Whether additional domain-specific registry products beyond these two exist or are under development is not documented in available sources.
- How custom domain services in each extension package interact with the base chart's Changerequest Controller Service is not documented; the boundary between extension service logic and base-chart controller logic is not specified.
- The Beneficiary Portal API is shipped but disabled in both products; the conditions under which a deployment would enable it are not described in available sources.
- NSR's unused `farmer` id-type (inherited from base chart defaults) has no documented cleanup path — whether it is filtered by runtime configuration or simply inert is not confirmed.
