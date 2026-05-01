---
title: Registry Extension Pattern
type: concept
slug: concept-registry-extension-pattern
sources:
  - raw/repos/farmer-registry/README.md
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/Chart.yaml
  - raw/repos/national-social-registry/README.md
  - raw/repos/national-social-registry/helm/openg2p-nsr/Chart.yaml
  - raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/Chart.yaml
related:
  - entity-farmer-registry
  - entity-national-social-registry
  - entity-openg2p-registry-gen2-deployment
  - comparison-registry-domain-implementations
  - comparison-registry-gen2-architecture
  - concept-registry-data-ingestion-pipeline
  - concept-json-schema-driven-forms
tags:
  - registry
  - extension
  - pattern
  - gen2
  - concept
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Definition

The registry extension pattern is the mechanism by which the OpenG2P Registry Gen 2 platform is specialised into domain-specific registry products. An implementer contributes two artefacts: a **Python extension package** that adds domain-specific SQLAlchemy models, Pydantic schemas, domain services, ID generator configuration, and seed SQL on top of the base registry platform; and a **thin Helm wrapper chart** that declares a dependency on the `openg2p-registry` base chart ([[entity-openg2p-registry-gen2-deployment]]) and overrides only Docker image tags and ID type configuration. All Kubernetes infrastructure templates, ingress rules, Keycloak init, RabbitMQ wiring, HPA settings, and DB seed sequencing are inherited unchanged from the base chart. The resulting domain registry is a self-contained, Rancher-catalog-installable product with a minimal operator configuration surface.

## Where it appears

- [[entity-farmer-registry]] — provides the `farmer-extension/` Python package (Farmer, Household, Land, Crop, Livestock, Farm input, Membership models) and the `openg2p-farmer-registry` Helm wrapper; the canonical example of the pattern applied to agricultural registries.
- [[entity-national-social-registry]] — provides the `nsr-extension/` Python package (Individual, Household models) and the `openg2p-nsr` Helm wrapper; the canonical example applied to national social protection registries.
- [[entity-openg2p-registry-gen2-deployment]] — provides the `openg2p-registry` base Helm chart that domain registries depend on; defines all shared infrastructure and the full template surface that domain charts override selectively.

## Variants and decisions

**Python extension scope.** The extension package owns: SQLAlchemy models (domain entity tables), Pydantic schemas (API request/response shapes), domain services (business logic), ID generator configuration (type mnemonics and digit counts), seed SQL (register definitions, UI schemas, tab/section/attribute metadata), and optional sample data for dev/test environments. It does not redefine any base infrastructure or modify the ingestion pipeline.

**Helm wrapper scope.** The wrapper chart contains only a `Chart.yaml` (declaring the `openg2p-registry` base chart as a sub-chart dependency), a `values.yaml` (Docker image overrides and `idTypes` config block), and a `questions.yaml` (Rancher UI form). No Kubernetes template files are defined in the wrapper.

**ID type configuration.** Each domain registry defines its own ID type mnemonics (e.g., `farmer`/`household`, `individual`/`household`) with associated digit lengths (12 digits for the primary entity, 10 for household). The base chart's default `idTypes` map may include types irrelevant to the domain (the `farmer` type appears in NSR's inherited defaults but is unused at runtime); unused types have no runtime effect.

**Beneficiary Portal API.** The base chart includes a Beneficiary Portal API component. Both known domain implementations disable it by default. Enabling it requires only a `benePortalApi.enabled: true` values override — no code change.

**Sample data.** Both known implementations include a `loadSampleData` flag in the DB Seed Job. Sample data is strictly for dev/test; it is never loaded in production deployments. Domain implementers define their own sample datasets shaped to their domain entity model.

**Versioning.** Domain registries pin their wrapper chart to a specific version of the base chart dependency. The established convention is: the `develop` branch of both chart and application code carries version `0.0.0-develop`; release branches carry matching SemVer with the base chart dependency bumped in lockstep.

## Related concepts

- [[comparison-registry-domain-implementations]] — side-by-side comparison of the Farmer Registry and NSR as the two known domain implementations.
- [[concept-registry-data-ingestion-pipeline]] — the ingestion pipeline is part of the base platform and is inherited by all domain registries without modification; domain ingestion behaviour is controlled via runtime configuration of semantic patterns and templates.
- [[concept-json-schema-driven-forms]] — form rendering infrastructure is also inherited from the base platform; domain-specific form layouts are expressed as `SectionConfig` JSON objects loaded by seed SQL, not as code changes to the frontend library.
