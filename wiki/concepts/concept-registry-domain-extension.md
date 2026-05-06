---
title: Registry Domain Extension Pattern
type: concept
slug: concept-registry-domain-extension
sources:
  - raw/repos/farmer-registry/README.md
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/Chart.yaml
  - raw/repos/national-social-registry/README.md
  - raw/repos/national-social-registry/helm/openg2p-nsr/Chart.yaml
  - >-
    raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/Chart.yaml
related:
  - entity-farmer-registry
  - entity-national-social-registry
  - entity-openg2p-registry-gen2-deployment
  - comparison-registry-domain-instantiation
  - comparison-registry-gen2-component-cluster
  - concept-functional-id-generation
  - source-gitbook-products-registry-farmer-registry
  - source-gitbook-products-registry-national-social-registry
  - source-gitbook-products-registry-registry-concepts
tags:
  - registry
  - gen2
  - architecture
  - pattern
  - helm
  - extension
created: 2026-05-05T00:00:00.000Z
updated: 2026-05-05T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/c5e4dfa9caa5338ea31f80ff250b96965bbd66cd/README.md
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/c5e4dfa9caa5338ea31f80ff250b96965bbd66cd/helm/openg2p-farmer-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/5de12bb1438dadcf22bd383101cb0c53c40e19e3/README.md
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/5de12bb1438dadcf22bd383101cb0c53c40e19e3/helm/openg2p-nsr/Chart.yaml
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-deployment/blob/a535f89e8ec52b9d62fcc5fca40b91d42a814a4c/charts/openg2p-registry/Chart.yaml
---
## Definition

The Registry Domain Extension Pattern is the architectural convention for creating domain-specific OpenG2P Registry products. A domain registry is built as two coordinated artefacts: (1) a Python extension package that adds domain-specific SQLAlchemy models, Pydantic schemas, domain services, and metadata/sample SQL to the base registry runtime; (2) a Helm wrapper chart in a separate repository that declares the published `openg2p-registry` chart as a sub-chart dependency and overrides only Docker image repositories and ID-type configuration. All infrastructure concerns — Kubernetes Deployments, ingress rules, Keycloak wiring, PostgreSQL and RabbitMQ integration, Celery worker topology, logging — are inherited from the base chart without modification. Platform upgrades propagate to every domain registry by bumping one dependency version in `Chart.yaml`.

The NSR README explicitly documents this pattern as a deliberate choice and catalogues four alternatives it rejected, making [[entity-national-social-registry]] the canonical reference implementation. [[entity-farmer-registry]] is the first domain application of the same pattern.

## Where it appears

- [[entity-national-social-registry]] — reference implementation; README contains explicit rationale and rejected-alternatives analysis.
- [[entity-farmer-registry]] — first domain instantiation; agricultural programme context (farmers, land, crops, livestock).
- [[entity-openg2p-registry-gen2-deployment]] — the base Helm chart that domain wrappers declare as a sub-chart dependency; the `idgenerator.idTypes` values key is the primary override point.
- [[source-gitbook-products-registry-national-social-registry]] — product-level description of NSR as an instantiation.
- [[source-gitbook-products-registry-farmer-registry]] — product-level description of Farmer Registry.
- [[source-gitbook-products-registry-registry-concepts]] — platform-level definition of Registry, Register, and Table types that domain extensions operate on.

## Variants and decisions

**Why a separate repository (not a values file or template branch)?** The NSR README rules out four alternatives explicitly:
1. *Single chart + `values-nsr.yaml`* — offers no per-domain chart versioning; all domains share the same chart release cycle.
2. *Variant `if` branches inside base chart templates* — couples all domain variants to the base chart's template evolution, creating a combinatorial maintenance problem.
3. *Wrapper charts inside the base repo* — ties each domain registry's release cadence to the base repo's branching model.
4. *Mono-repo with per-chart tags* — breaks the branch-name-equals-version convention the project uses (develop branch = `0.0.0-develop` chart version; release drops the suffix).

The separate-repo pattern allows each domain registry to version, branch, and release independently. A new national context can be onboarded by forking the NSR wrapper repo, replacing the extension package, and configuring domain-appropriate ID types.

**ID-type configuration as the primary domain signal.** The only runtime-significant configuration difference between domain instantiations is the `idgenerator.idTypes` Helm values: what ID types exist, their digit lengths, and their prefix patterns. Both current instantiations use 12-digit individual-level IDs and 10-digit household-level IDs — a shared convention that lets downstream systems distinguish identity planes by ID length alone.

**Known Helm 3 map-merge limitation.** Helm 3 cannot delete a key from a parent chart's `values.yaml` map through a child chart override. Domain wrappers that need a strict subset of the base chart's default ID types cannot remove unwanted entries. NSR inherits the `farmer` id-type harmlessly at runtime (it never requests a `farmer` ID) but the spurious entry would appear in admin UI configuration views. Recommended remediation — a `resetIdTypes` boolean flag or sentinel key in the base chart — was not yet implemented at the time of ingest.

**Extension package scope.** Domain extension packages contribute only: SQLAlchemy models extending the base `G2PRegister`/`G2PTable` ORM; Pydantic schemas; domain services; metadata SQL (register definitions, attribute lookups, ID-type seed rows); and optionally sample data controlled by the `dbSeed.loadSampleData` flag. They do not modify API controllers, Helm templates, or authentication configuration.

## Related concepts

- [[concept-functional-id-generation]] — configuring domain-specific ID types is the primary differentiating Helm override in this pattern.
- [[concept-partner-data-ingestion]] — domain extension packages register their data models with the ingestion pipeline's dispatch table via `IncomingModelSignaturePatterns`.
- [[comparison-registry-domain-instantiation]] — side-by-side analysis of the two current domain instantiations.
