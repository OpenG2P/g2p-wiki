---
title: "Registry Gen2 Domain Products: Farmer Registry vs NSR"
type: comparison
slug: comparison-registry-gen2-products
sources:
  - raw/repos/farmer-registry/README.md
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/Chart.yaml
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/values.yaml
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/questions.yaml
  - raw/repos/national-social-registry/README.md
  - raw/repos/national-social-registry/helm/openg2p-nsr/Chart.yaml
  - raw/repos/national-social-registry/helm/openg2p-nsr/values.yaml
  - raw/repos/national-social-registry/helm/openg2p-nsr/questions.yaml
  - raw/gitbook/products/registry/farmer-registry.md
  - raw/gitbook/products/registry/national-social-registry.md
  - raw/gitbook/products/registry/registry/concepts.md
related:
  - entity-farmer-registry
  - entity-national-social-registry
  - entity-openg2p-registry-gen2-deployment
  - source-gitbook-products-registry-farmer-registry
  - source-gitbook-products-registry-national-social-registry
  - source-gitbook-products-registry-registry-concepts
  - comparison-registry-gen2-architecture
  - concept-functional-id-generation
  - concept-registry-vs-register
  - concept-change-management
tags:
  - registry
  - gen2
  - farmer-registry
  - national-social-registry
  - comparison
  - domain-extension
created: 2026-05-02
updated: 2026-05-02
confidence: high
---

## Purpose

This page compares the two known OpenG2P Registry Gen2 domain products — the Farmer Registry and the National Social Registry (NSR) — to document their shared architectural pattern, where they diverge, and what that pattern implies for building additional domain registries on the Gen2 platform.

## Cluster

- **[[entity-farmer-registry]]** — A domain registry for agricultural programmes, extending Gen2 with farmer-specific entities (Farmer, Household, Land, Crop, Livestock, Farm Input, Membership) and issuing `farmer` (12-digit) and `household` (10-digit) foundational IDs.
- **[[entity-national-social-registry]]** — A national-level socio-economic registry for poor and vulnerable populations, extending Gen2 with `Individual` and `Household` entities and issuing `individual` (12-digit) and `household` (10-digit) foundational IDs.

## How they fit together

Both products follow an identical two-layer pattern layered on top of [[entity-openg2p-registry-gen2-deployment]]:

**Layer 1 — Domain extension package:** Each product provides a dedicated Python package (`farmer-extension/` or `nsr-extension/`) containing SQLAlchemy models, Pydantic schemas, domain services, an ID-type configuration, meta-data seeding SQL, and optional sample data. This package is baked into the product's Docker images.

**Layer 2 — Thin Helm wrapper:** Each product provides a Helm chart that declares `openg2p-registry` (version `0.0.0-develop`) as its sole dependency. The wrapper chart contributes only a `values.yaml` overriding image references and ID-type configuration; all Kubernetes templates, ingress rules, Keycloak init jobs, RabbitMQ wiring, and infrastructure helpers come from the base chart.

The result is a five-workload deployment (Staff Portal API, Partner API, Staff Portal UI, Celery Beat Producer, Celery Worker) plus one DB Seed Job, identical in shape for both products. See [[comparison-registry-gen2-architecture]] for the full system map.

Both products share the same external dependencies: PostgreSQL (primary data store), Keycloak (OIDC auth), and RabbitMQ (Celery message broker). Both are registered in the Rancher catalog as certified partner applications targeting Kubernetes ≥ 1.23.

**DB Seed job:** At install time, the DB Seed Job loads register definitions, schemas, UI tabs, sections, and attribute lookup tables from the domain extension package's seed SQL. An optional `loadSampleData` flag inserts demo records (intended for dev/test only). See [[concept-registry-vs-register]] for what these metadata tables drive.

## Distinctions

| Dimension | Farmer Registry | National Social Registry |
|---|---|---|
| Target domain | Agricultural programmes | National social protection |
| Primary population | Farmers and their households | Poor and vulnerable individuals and households |
| Register types | Farmer Register, Household Register | Individual Register, Household Register |
| Domain entities | Farmer, Household, Land, Crop, Livestock, Farm Input, Membership | Individual, Household |
| ID type: individuals | `farmer` — 12 digits | `individual` — 12 digits |
| ID type: households | `household` — 10 digits | `household` — 10 digits |
| Unused inherited ID types | None | `farmer` id-type inherited from base chart defaults; unused at runtime |
| Beneficiary Portal API | Disabled by default | Disabled by default |
| Sample data | 5 households, farmers, lands, crops, livestock, farm inputs | 5 households, 15 individuals |
| Helm chart name | `openg2p-farmer-registry` | `openg2p-nsr` |
| Extension package name | `farmer-extension` | `nsr-extension` |

The domain entity count difference is significant: Farmer Registry tracks seven entity types across agricultural assets, whereas NSR tracks two entity types focused on person and household identity. Both use the same foundational ID digit lengths for their primary records (12-digit person ID, 10-digit household ID), suggesting a platform-level convention rather than a domain choice.

## Open questions

- Are additional domain registry products planned (e.g., health registry, education registry, civil registration)? No sources describe other products in this family.
- How does the domain Python extension package hook into the base registry platform at the code level — through Django app registration, a plugin interface, or direct model inheritance? The entity pages describe the artefacts but not the integration mechanism.
- The NSR entity notes a `farmer` id-type inherited from the base chart default `idTypes` map. Does the base chart ship a default `farmer` id-type in all deployments, or is this specific to NSR's values inheritance? Requires inspection of the base chart defaults.
- Neither product currently enables the Beneficiary Portal API by default. Whether this is a policy decision or a readiness gap is not documented in available sources.
