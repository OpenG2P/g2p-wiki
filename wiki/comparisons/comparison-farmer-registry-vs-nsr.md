---
title: "Farmer Registry vs National Social Registry: Product Instance Comparison"
type: comparison
slug: comparison-farmer-registry-vs-nsr
sources:
  - raw/repos/farmer-registry/README.md
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/Chart.yaml
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/values.yaml
  - raw/repos/national-social-registry/README.md
  - raw/repos/national-social-registry/helm/openg2p-nsr/README.md
  - raw/repos/national-social-registry/helm/openg2p-nsr/values.yaml
  - raw/gitbook/products/registry/farmer-registry.md
  - raw/gitbook/products/registry/national-social-registry.md
related:
  - entity-farmer-registry
  - entity-national-social-registry
  - entity-openg2p-registry-gen2-deployment
  - source-gitbook-products-registry-farmer-registry
  - source-gitbook-products-registry-national-social-registry
  - concept-metadata-driven-extensibility
  - concept-functional-id-generation
  - concept-registry-vs-register
  - comparison-registry-gen2-architecture
tags:
  - registry
  - product
  - farmer-registry
  - nsr
  - comparison
created: 2026-05-02
updated: 2026-05-02
confidence: high
---

## Purpose

This comparison answers: how do the Farmer Registry and the National Social Registry (NSR) differ as concrete product instances of the OpenG2P Registry Gen2 platform, and what do they share structurally?

## Cluster

- [[entity-farmer-registry]] — Domain registry for agricultural programmes; registers farmers and associated assets (households, land parcels, crops, livestock, farm inputs, memberships). Documented in [[source-gitbook-products-registry-farmer-registry]].
- [[entity-national-social-registry]] — Domain registry for national social protection programmes; registers poor and vulnerable individuals and households. Documented in [[source-gitbook-products-registry-national-social-registry]].

## How they fit together

Both products are thin wrapper Helm charts layered on top of the `openg2p-registry` base chart provided by [[entity-openg2p-registry-gen2-deployment]]. Neither redefines Kubernetes infrastructure templates, ingress rules, Celery wiring, Keycloak init, or messaging configuration — all of that comes from the base chart. The domain-specific contribution in each case is:

1. A domain-specific Python extension package (`farmer-extension/` or `nsr-extension/`) containing SQLAlchemy ORM models, Pydantic schemas, domain services, an ID generator configuration, and seed SQL for register definitions, UI layouts, and lookup attribute tables.
2. Docker image overrides in the wrapper chart's `values.yaml`, substituting domain-branded images for each of the six application components.
3. ID type declarations for the ID Generator service, specifying the digit length and key name for each foundational ID type.

Both products expose the same five network services (Staff Portal UI, Staff Portal API, Partner API, Beneficiary Portal API, ID Generator) and run the same six Kubernetes Deployments plus a DB Seed Job, using images built from each product's own repository.

## Distinctions

| Dimension | Farmer Registry | National Social Registry |
|---|---|---|
| **Target domain** | Agricultural programmes | National social protection |
| **Primary entities** | Farmer, Household, Land, Crop, Livestock, Farm Input, Membership | Individual, Household |
| **Registers (GitBook)** | Farmer Register, Household Register | Individual Register, Household Register |
| **Extension package** | `farmer-extension/` | `nsr-extension/` |
| **Person ID type key** | `farmer` | `individual` |
| **Person ID digit length** | 12 digits | 12 digits |
| **Household ID digit length** | 10 digits | 10 digits |
| **Beneficiary Portal API** | Disabled by default | Disabled by default |
| **Dev sample data** | 5 demo households + farmers, lands, crops, livestock, farm inputs | 5 demo households + 15 demo individuals |
| **Domain entity count** | 7 types (including agricultural assets) | 2 types (person + household) |
| **Helm chart name** | `openg2p-farmer-registry` | `openg2p-nsr` |
| **Image prefix** | `openg2p-farmer-registry-*` | `openg2p-nsr-*` |

**Structural identity:** Both Helm charts declare `version: 0.0.0-develop` and depend on `openg2p-registry: 0.0.0-develop`. Both are certified Rancher partner applications targeting Kubernetes ≥ 1.23. Both use the same branch-name-equals-version convention where the `develop` branch carries `0.0.0-develop` and a release tag branch carries the matching SemVer.

**Functional ID symmetry:** Both assign 12-digit IDs to persons (farmer or individual) and 10-digit IDs to households via the same ID Generator sub-chart. The only difference is the id-type key name used in configuration.

**NSR residual configuration:** The NSR wrapper chart inherits a `farmer` id-type entry from the base chart default `idTypes` map. This id-type is unused at runtime because NSR register mnemonics are `Individual` and `Household` exclusively.

**Codebase locus:** The GitBook source ([[source-gitbook-products-registry-farmer-registry]]) attributes farmer-domain extensions to `openg2p-registry-gen2-extensions`; the entity page ([[entity-farmer-registry]]) attributes them to a `farmer-extension/` subdirectory of the `farmer-registry` repo. These may be the same artefact under two names, or a separate extensions repo may exist but is not yet ingested — see Open questions.

## Open questions

- The GitBook documentation references `openg2p-registry-gen2-extensions` as the source of farmer-domain extensions; the entity page attributes them to `farmer-extension/` within the `farmer-registry` repository. Whether these are the same code at different paths, or a separate repository not yet ingested, is unresolved.
- Neither product's OpenAPI specification was present in the ingested structural files, so exact HTTP endpoint paths for each product's variant of the Staff Portal API and Partner API cannot be compared directly.
- The Beneficiary Portal API is disabled by default in both products; the conditions under which it is intended to be enabled, and how beneficiary authentication differs from staff authentication in each domain, are not documented in available sources for these products specifically.
- It is not documented whether the `farmer-extension` and `nsr-extension` packages register different attribute schemas, UI tabs, or scoring configurations, beyond the entity type differences visible in the seed SQL description.
