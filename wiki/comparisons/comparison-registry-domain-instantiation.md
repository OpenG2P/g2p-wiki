---
title: Registry Domain Instantiation — Farmer Registry vs NSR
type: comparison
slug: comparison-registry-domain-instantiation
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
  - comparison-registry-gen2-component-cluster
  - concept-registry-domain-extension
  - concept-functional-id-generation
  - source-gitbook-products-registry-farmer-registry
  - source-gitbook-products-registry-national-social-registry
  - source-gitbook-products-registry-registry-concepts
tags:
  - registry
  - gen2
  - domain-instantiation
  - farmer
  - nsr
  - comparison
created: 2026-05-05T00:00:00.000Z
updated: 2026-05-05T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/c5e4dfa9caa5338ea31f80ff250b96965bbd66cd/README.md
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/c5e4dfa9caa5338ea31f80ff250b96965bbd66cd/helm/openg2p-farmer-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/c5e4dfa9caa5338ea31f80ff250b96965bbd66cd/helm/openg2p-farmer-registry/values.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/c5e4dfa9caa5338ea31f80ff250b96965bbd66cd/helm/openg2p-farmer-registry/questions.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/5de12bb1438dadcf22bd383101cb0c53c40e19e3/README.md
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/5de12bb1438dadcf22bd383101cb0c53c40e19e3/helm/openg2p-nsr/Chart.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/5de12bb1438dadcf22bd383101cb0c53c40e19e3/helm/openg2p-nsr/values.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/5de12bb1438dadcf22bd383101cb0c53c40e19e3/helm/openg2p-nsr/questions.yaml
---
## Purpose

How do the Farmer Registry and National Social Registry instantiate the OpenG2P Registry Gen2 platform as domain-specific products? What do they share, where do they diverge, and what does comparing them reveal about the thin-wrapper pattern's constraints and scope?

## Cluster

- **[[entity-farmer-registry]]** — registry for agricultural social-protection programmes. Adds domain entities for farmers, households, land parcels, crops, livestock, farm inputs, and memberships. Target context: benefit delivery to farming households.
- **[[entity-national-social-registry]]** — country-level social registry for poor and vulnerable individuals and households. Adds individual and household domain entities. Documented as the canonical "prototype" of the instantiation pattern; its README explicitly catalogues four rejected architectural alternatives. Target context: national social protection targeting.

See also: [[source-gitbook-products-registry-farmer-registry]], [[source-gitbook-products-registry-national-social-registry]].

## How they fit together

Both instantiations follow the same structural template (see [[concept-registry-domain-extension]]):

1. A separate git repository, independently versioned and releasable.
2. A domain Python extension package (`farmer-extension/`, `nsr-extension/`) containing SQLAlchemy models, Pydantic schemas, domain services, and metadata/sample SQL seeding scripts.
3. A Helm wrapper chart that declares `openg2p-registry` (from [[entity-openg2p-registry-gen2-deployment]]) as a sub-chart dependency and overrides only image repositories and ID-type configuration.
4. Five runtime services (Staff Portal API, Partner API, Staff Portal UI, Celery Beat, Celery Worker) and one install-time Job (DB Seed) — all topology inherited from the base chart.

Neither adds HTTP routes, changes the API surface, or modifies base chart templates. Both contribute domain-specific Docker image builds on top of base images. Platform upgrades propagate to both by bumping a single sub-chart version.

Both use the same ID digit-length convention: 12-digit identifiers for individual-level records (farmer / individual), 10-digit identifiers for household-level records. This shared convention signals that the base registry platform treats the individual/household identity split as a first-class concern — different digit lengths let downstream systems distinguish which plane a given ID belongs to.

## Distinctions

**Domain model breadth.** NSR's domain model is narrow by design: Individual and Household. Farmer Registry's domain model is substantially broader: Farmer, Household, Land, Crop, Livestock, Farm Inputs, Membership. The Farmer Registry reflects that agricultural programmes require production-side data (what is grown, what inputs were received) in addition to beneficiary identity data.

**Programme vs population orientation.** NSR is framed as a national population registry — a comprehensive ledger of vulnerable people — from which programmes draw. Farmer Registry is framed as a programme-delivery registry — a targeted dataset built to support specific agricultural benefit schemes. This orientation difference is subtle in the data model but shapes how enrolment and targeting flows are expected to work.

**Reference status.** NSR's README explicitly documents four alternative Helm patterns it ruled out, making NSR the architectural rationale document for the entire instantiation pattern. Farmer Registry adopts the same pattern but does not document why; it relies implicitly on NSR establishing the precedent.

**Known Helm inheritance issue.** NSR inherits the `farmer` id-type from the base chart's default `idTypes` map due to Helm 3 subchart map-merge semantics (sub-charts cannot delete parent map keys via `null` assignment). The `farmer` id-type is harmless at NSR runtime (NSR never invokes the ID Generator with `farmer`) but would appear in admin UI configuration views. Farmer Registry does not have the inverse problem; it simply does not configure an `individual` id-type, which creates no spurious inheritance.

**Sample data scale.** NSR ships 5 demo households + 15 demo individuals for dev installs. Farmer Registry also ships sample SQL but the record count is not specified in available structural files.

**Source asymmetry.** Both have gitbook product pages ([[source-gitbook-products-registry-farmer-registry]], [[source-gitbook-products-registry-national-social-registry]]) but their detail levels differ. NSR's product page addresses the pattern's rationale; Farmer Registry's page focuses on register definitions and use case. Neither product page fully covers the Python extension package internals — the `farmer-extension/src/` and `nsr-extension/src/` directories were not in the ingested structural snapshot.

## Open questions

- Are there other planned domain instantiations (urban, education, health) using this same pattern?
- The `farmer-extension/` and `nsr-extension/` Python source directories were not ingested. What base classes do their SQLAlchemy models extend? Do they extend the `G2PRegister` / `G2PTable` base models documented in [[source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-base-models]]?
- Do Farmer Registry and NSR maintain separate Keycloak realms, or do they share a realm with permission scopes that distinguish the two product contexts?
- The NSR README recommends a sentinel key or `resetIdTypes` flag as a remediation for the Helm map-merge limitation. Has this been implemented in the base chart?
