---
title: Registry Domain Implementations — Farmer Registry vs National Social Registry
type: comparison
slug: comparison-registry-domain-implementations
sources:
  - raw/repos/farmer-registry/README.md
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/Chart.yaml
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/values.yaml
  - raw/repos/national-social-registry/README.md
  - raw/repos/national-social-registry/helm/openg2p-nsr/Chart.yaml
  - raw/repos/national-social-registry/helm/openg2p-nsr/values.yaml
  - raw/gitbook/products/registry/farmer-registry.md
  - raw/gitbook/products/registry/national-social-registry.md
  - raw/gitbook/products/registry/registry-developer-zone/building-a-registry/deployment-design.md
related:
  - entity-farmer-registry
  - entity-national-social-registry
  - entity-openg2p-registry-gen2-deployment
  - source-gitbook-products-registry-farmer-registry
  - source-gitbook-products-registry-national-social-registry
  - source-gitbook-products-registry-registry-developer-zone-building-a-registry-deployment-design
  - source-gitbook-products-registry-registry-developer-zone-building-a-registry-readme
  - source-gitbook-products-registry-registry-versions-registry-release-notes-v4-0-0
  - concept-metadata-driven-extensibility
  - concept-functional-id-generation
  - comparison-registry-gen2-platform-architecture
tags:
  - farmer-registry
  - national-social-registry
  - domain-implementations
  - thin-wrapper
  - extension-pattern
  - comparison
created: 2026-05-02
updated: 2026-05-02
confidence: high
---

## Purpose

This page answers: how do the two production domain implementations of the OpenG2P Registry Gen 2 platform — the Farmer Registry and the National Social Registry — differ in domain model, register structure, ID configuration, and deployment packaging? Both follow the same [[concept-metadata-driven-extensibility]] pattern; this page surfaces the similarities and the domain-specific divergences.

## Cluster

- [[entity-farmer-registry]] — domain registry for agricultural programmes; registers farmers and household units plus associated assets (land, crops, livestock, farm inputs, membership); Python extension package `farmer-extension`
- [[entity-national-social-registry]] — domain registry for social-protection programmes; registers individuals and household units with socio-economic attributes; Python extension package `nsr-extension`
- [[entity-openg2p-registry-gen2-deployment]] — the shared base Helm chart (`openg2p-registry`) that both domain charts wrap; provides all Kubernetes templates, ingress, messaging, auth, and sub-chart dependencies

## How they fit together

Both domain registries follow the identical thin-wrapper pattern:

1. A Python extension package (`farmer-extension` or `nsr-extension`) adds domain SQLAlchemy models, Pydantic schemas, domain services, and seed SQL on top of the base registry Python packages.
2. A domain Helm chart (e.g., `openg2p-farmer-registry` or `openg2p-nsr`) declares `openg2p-registry` as its sole dependency and contributes only a `values.yaml` file overriding Docker image references and ID-type configuration.
3. A DB Seed Kubernetes Job (image: `openg2p-farmer-registry-db-seed` or `openg2p-nsr-db-seed`) runs post-install to load register definitions, schemas, tabs, sections, and attribute lookups from the extension package's seed SQL.
4. Optional `loadSampleData` flag inserts demo data (intended for dev/test only).

Neither domain chart redefines any base chart templates. All infrastructure — Deployments, Services, Ingress rules, Keycloak init, RabbitMQ wiring, HPA, logging — is inherited from [[entity-openg2p-registry-gen2-deployment]].

## Distinctions

| Dimension | Farmer Registry | National Social Registry |
|---|---|---|
| **Target programme** | Agricultural programmes; farmer targeting and benefit delivery | Social-protection programmes; vulnerability targeting |
| **Primary registers** | Farmer Register, Household Register | Individual Register, Household Register |
| **Domain entities** | Farmer, Household, Land, Crop, Livestock, Farm Input, Membership | Individual, Household |
| **Asset registers** | Yes — Land, Crop, Livestock, Farm Input are distinct domain entities | No — NSR registers individuals and households only |
| **ID types** | `farmer` (12 digits), `household` (10 digits) | `individual` (12 digits), `household` (10 digits) |
| **Extension package** | `farmer-extension/` | `nsr-extension/` |
| **Helm chart name** | `openg2p-farmer-registry` | `openg2p-nsr` |
| **Docker image prefix** | `openg2p/openg2p-farmer-registry-*` | `openg2p/openg2p-nsr-*` |
| **Beneficiary Portal API** | Disabled by default | Disabled by default |
| **Demo sample data** | 5 households, 5 farmers, 5 lands, 5 crops, 5 livestock, 5 farm inputs | 5 households, 15 individuals |
| **Source documentation** | [[source-gitbook-products-registry-farmer-registry]] | [[source-gitbook-products-registry-national-social-registry]] |

**Shared characteristics:**
- Both inherit all five networked services from the base chart (Staff Portal UI, Staff Portal API, Partner API, Beneficiary Portal API [disabled], ID Generator).
- Both use Rancher catalog annotations (`catalog.cattle.io/certified: partner`) and ship `questions.yaml` for Rancher UI-driven installs.
- Both target Kubernetes ≥ 1.23.0.
- Both pin the base chart at `version: 0.0.0-develop` — no versioned release of the base chart is locked.
- Both inherit an unused `farmer` ID type in the default `idTypes` map from the base chart; NSR does not use it.

**Documentation coverage asymmetry:** Both domain registries are documented in the GitBook ([[source-gitbook-products-registry-farmer-registry]], [[source-gitbook-products-registry-national-social-registry]]). The Farmer Registry documentation describes it as using extensions from the `openg2p-registry-gen2-extensions` repository, which is not present as a separate entity in the current wiki — this may indicate the extension code has since been merged into the `farmer-registry` repository or lives in an as-yet uningested repo.

## Open questions

- The [[source-gitbook-products-registry-farmer-registry]] source refers to `openg2p-registry-gen2-extensions` as the source of farmer-domain extensions. The entity page [[entity-farmer-registry]] names the package as `farmer-extension/` within the `farmer-registry` repository. It is unclear whether these are the same code at different points in time, or different repositories. The `openg2p-registry-gen2-extensions` repository has not been ingested.
- Neither domain registry documents a production-deployed example with versioned base chart pins. The `0.0.0-develop` version string suggests both are in active development. It is unclear what the release and upgrade cadence is for domain registries relative to the base platform.
- The NSR documentation describes it as "centrally maintained," implying government or ministry ownership. The Farmer Registry documentation targets "social-protection and agricultural programmes" without specifying ownership. Whether these are offered as SaaS, on-premise, or both is not stated in available sources.
- No entity exists for a third potential domain registry implementation (e.g., a worker registry, a student registry) that would further validate the thin-wrapper pattern's generalisability claims.
