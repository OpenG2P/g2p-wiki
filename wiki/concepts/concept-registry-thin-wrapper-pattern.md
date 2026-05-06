---
title: Registry Thin-Wrapper Pattern
type: concept
slug: concept-registry-thin-wrapper-pattern
sources:
  - raw/repos/farmer-registry/README.md
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/Chart.yaml
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/values.yaml
  - raw/repos/national-social-registry/README.md
  - raw/repos/national-social-registry/helm/openg2p-nsr/Chart.yaml
  - raw/repos/national-social-registry/helm/openg2p-nsr/values.yaml
  - source-gitbook-products-registry-farmer-registry
  - source-gitbook-products-registry-national-social-registry
related:
  - entity-farmer-registry
  - entity-national-social-registry
  - concept-registry-gen2-architecture
  - comparison-farmer-registry-vs-nsr
  - concept-functional-id-generation
  - entity-openg2p-registry-gen2-deployment
tags:
  - pattern
  - registry
  - helm
  - subchart
  - extension
  - domain
  - wrapper
created: 2026-05-06T00:00:00.000Z
updated: 2026-05-06T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/c5e4dfa9caa5338ea31f80ff250b96965bbd66cd/README.md
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/c5e4dfa9caa5338ea31f80ff250b96965bbd66cd/helm/openg2p-farmer-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/c5e4dfa9caa5338ea31f80ff250b96965bbd66cd/helm/openg2p-farmer-registry/values.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/5de12bb1438dadcf22bd383101cb0c53c40e19e3/README.md
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/5de12bb1438dadcf22bd383101cb0c53c40e19e3/helm/openg2p-nsr/Chart.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/5de12bb1438dadcf22bd383101cb0c53c40e19e3/helm/openg2p-nsr/values.yaml
  - null
  - null
---
## Definition

The Registry thin-wrapper pattern is the mechanism by which a domain-specific social registry (e.g., Farmer Registry, National Social Registry) is created as a distinct, independently versioned product without forking the OpenG2P Registry Gen2 platform. It combines two artefacts: a **Python extension package** (e.g., `farmer-extension/`, `nsr-extension/`) that adds SQLAlchemy models, Pydantic schemas, domain services, and seeded SQL for the specific domain; and a **Helm wrapper chart** that declares the base registry chart as a Helm dependency and overrides only image repositories and ID-type configurations. The base chart provides all infrastructure templates — deployments, ingress, Keycloak wiring, PostgreSQL, RabbitMQ, Celery worker topology, ID Generator service. The wrapper contributes only domain meaning. Upgrading the base platform propagates to the wrapper by bumping a single version in `Chart.yaml`.

## Where it appears

- [[entity-farmer-registry]] — wraps `openg2p-registry` with agricultural domain: Farmer, Household, Land, Crop, Livestock, Farm Inputs, Membership models; farmer ID (12-digit) and household ID (10-digit)
- [[entity-national-social-registry]] — wraps `openg2p-registry` with socioeconomic domain: Individual, Household models; individual ID (12-digit), household ID (10-digit); explicitly described in the README as the "prototype" / canonical worked example of this pattern
- [[source-gitbook-products-registry-farmer-registry]] — confirms the Farmer Register and Household Register as the two registers exposed
- [[source-gitbook-products-registry-national-social-registry]] — describes NSR as a centrally-maintained socioeconomic repository using the same Registry Platform

## Variants and decisions

- **Separate repository per domain** — each domain wrapper lives in its own repo. Alternatives explicitly rejected by the NSR README include: single chart with `values-nsr.yaml` (no per-variant chart versioning), variant branches inside the base chart (couples all variants to one release cycle), wrapper charts inside the base repo (ties release cadence), and monorepo with per-chart tags (breaks branch-name-equals-version convention).
- **Helm map-merge limitation** — Helm 3 cannot delete a parent map key from a subchart via `null` assignment. The NSR chart inherits a `farmer` id-type entry from the base chart's defaults that it cannot remove. This is a known, accepted limitation; the spurious entry is harmless at runtime because NSR never invokes the ID generator with `farmer` as the type argument.
- **Sample data toggle** — both wrappers ship sample SQL (demo households/individuals) toggled via `dbSeed.loadSampleData`. This is designed for dev/test installs only; production installs leave it off.
- **Image override scope** — the wrapper only overrides image repositories (to domain-branded images) and `idgenerator.idTypes`. All other deployment configuration (resource limits, HPA thresholds, ingress rules, logging) comes from the base chart.

## Related concepts

- [[comparison-farmer-registry-vs-nsr]] — side-by-side of the two existing wrapper implementations
- [[concept-registry-gen2-architecture]] — the base cluster this pattern wraps
- [[concept-functional-id-generation]] — the ID-type configuration (per-register ID format) is the primary per-domain override in the wrapper chart
