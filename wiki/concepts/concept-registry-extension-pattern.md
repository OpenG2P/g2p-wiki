---
title: "Registry Extension Pattern"
type: concept
slug: concept-registry-extension-pattern
sources:
  - raw/repos/farmer-registry/README.md
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/Chart.yaml
  - raw/repos/national-social-registry/README.md
  - raw/repos/national-social-registry/helm/openg2p-nsr/README.md
  - raw/gitbook/products/registry/farmer-registry.md
  - raw/gitbook/products/registry/national-social-registry.md
  - raw/gitbook/products/registry/registry-developer-zone/building-a-registry/concepts/base-models.md
related:
  - entity-farmer-registry
  - entity-national-social-registry
  - entity-openg2p-registry-gen2-deployment
  - comparison-registry-products-farmer-vs-nsr
  - concept-functional-id-generation
  - concept-change-management
  - source-gitbook-products-registry-farmer-registry
  - source-gitbook-products-registry-national-social-registry
  - source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-base-models
tags:
  - registry
  - gen2
  - extension-pattern
  - helm
  - domain-product
  - sqlalchemy
created: 2026-05-02
updated: 2026-05-02
confidence: high
---

## Definition

The Registry Extension Pattern is the architectural convention by which domain-specific OpenG2P registries are built on top of the Gen2 platform. A domain product contributes two artefacts: (1) a Python extension package containing SQLAlchemy models that extend the Gen2 base ORM classes, Pydantic schemas, domain services, ID Generator configuration, and seed SQL; (2) a thin Helm wrapper chart that sets only image coordinates and ID type configuration and lists the `openg2p-registry` base chart as its sole dependency. All Kubernetes infrastructure templates, ingress rules, Celery wiring, Keycloak initialisation, RabbitMQ configuration, and resource defaults come from the base chart. Neither artefact duplicates base-chart templates.

## Where it appears

- [[entity-farmer-registry]] — `farmer-extension/` Python package (7 domain entity types: Farmer, Household, Land, Crop, Livestock, Farm input, Membership) + `openg2p-farmer-registry` Helm wrapper chart. The wrapper adds only image overrides and ID type configuration on top of `openg2p-registry`.
- [[entity-national-social-registry]] — `nsr-extension/` Python package (2 domain entity types: Individual, Household) + `openg2p-nsr` Helm wrapper chart. Same structural pattern as Farmer Registry.
- [[source-gitbook-products-registry-farmer-registry]] — documents the Farmer Registry as a concrete instantiation of the Registry Platform with domain extensions.
- [[source-gitbook-products-registry-national-social-registry]] — documents NSR as the Registry Platform plus NSR-specific domain extensions.
- [[source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-base-models]] — documents the three primary base ORM models (`G2PRegister`, `G2PTable`, `G2PProgramRegister`) that all domain models within a registry must extend.

## Variants and decisions

**Domain model scope.** The number of domain entities in the extension package varies by product — Farmer Registry has 7, NSR has 2. The base ORM models constrain the inheritance contract (`G2PRegister`, `G2PTable`, `G2PProgramRegister`) but do not limit the number of extending models.

**Extension package contents.** Every extension package ships: SQLAlchemy models (domain entities), Pydantic schemas (API serialisation), domain services, ID type configuration (digit lengths, ID type keys), seed SQL (register definitions, UI schemas, tabs, sections, attribute lookups), and optionally sample data for dev/test environments (controlled by a `loadSampleData` flag in the DB Seed Job).

**Helm wrapper contribution.** The wrapper chart's `values.yaml` contributes only image repository/tag overrides per component and the `idTypes` map. All other configuration (infrastructure coordinates, component enable/disable toggles, logging, ingress) is inherited from the base chart and configurable by operators via the `questions.yaml` Rancher UI form.

**Image isolation.** Each domain product builds its own Docker images (e.g., `openg2p/openg2p-farmer-registry-staff-portal-api:develop`) so that domain-specific Python code is baked into the image layer rather than mounted at runtime. This means a domain product ships six distinct Docker images — one per component — all derived from the base service images plus the extension package.

**Versioning convention.** Wrapper chart versions track the branch name (`0.0.0-develop` on `develop`); the base chart dependency version is bumped in lockstep with a release. This ensures a domain product's chart always pins an exact base chart version.

**Unused inherited configuration.** The base chart's default `idTypes` map may include ID types that a given extension does not use (e.g., NSR inherits a `farmer` id-type). These inherited entries are inert at runtime but represent a known cosmetic gap that requires documentation or override.

## Related concepts

- [[concept-functional-id-generation]] — each extension package configures its own ID types as part of DB seeding, and the Helm wrapper inherits the ID Generator sub-chart wiring from the base.
- [[concept-change-management]] — domain models inherit the change request governance behaviour from the Gen2 base; the extension package does not need to implement this logic.
- [[concept-registry-ingestion-pipeline]] — extension packages contribute domain-specific ingestion templates (`IncomingTemplate`) and semantic patterns (`IncomingModelSemanticPatterns`) via seed SQL, making the platform pipeline domain-aware without modifying Core code.
