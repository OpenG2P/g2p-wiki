---
title: Functional ID Generation
type: concept
slug: concept-functional-id-generation
sources:
  - raw/gitbook/products/registry/registry-design/functional-id-generation.md
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/values.yaml
  - raw/repos/national-social-registry/helm/openg2p-nsr/values.yaml
  - raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/Chart.yaml
related:
  - entity-farmer-registry
  - entity-national-social-registry
  - entity-openg2p-registry-gen2-deployment
  - source-gitbook-products-registry-registry-design-functional-id-generation
  - source-gitbook-products-registry-registry-features-unified-registry-model
  - source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-vs-register
  - source-gitbook-products-registry-registry-developer-zone-building-a-registry-deployment-design
  - concept-metadata-driven-extensibility
  - concept-change-management
  - comparison-registry-domain-implementations
tags:
  - functional-id
  - id-generation
  - registry
  - domain-specific
  - async-pipeline
created: 2026-05-02
updated: 2026-05-02
confidence: high
---

## Definition

Functional ID generation is an opt-in, asynchronous two-stage pipeline that assigns human-readable, domain-specific identifiers (e.g., `FAR-00001`, `HH-00045`) to registry records in place of system-generated UUIDs. It is enabled per register type via ID-type configuration in the deployment chart. The feature is implemented by a dedicated OpenG2P ID Generator service deployed as an optional sub-chart. Functional IDs are issued only to entities classified as `REGISTER`; entities classified as `TABLE` or `PROGRAM_REGISTER` do not receive functional IDs. The ID pattern (prefix, digit count) is configured per ID type in the chart values.

## Where it appears

- [[entity-farmer-registry]] — configures two ID types: `farmer` (12-digit IDs) and `household` (10-digit IDs); the ID Generator service ingress hostname is derived as `idgenerator-{release-name}.{namespace}.openg2p.org`
- [[entity-national-social-registry]] — configures two ID types: `individual` (12-digit IDs) and `household` (10-digit IDs) using the same pattern; the NSR chart inherits a default `farmer` ID type from the base chart values but does not use it at runtime
- [[entity-openg2p-registry-gen2-deployment]] — the ID Generator is deployed as an optional sub-chart (`openg2p-id-generator` v1.0.0, alias `idgenerator`); it is conditioned on `idgenerator.enabled` and receives its ID type definitions from the `idTypes` Helm values map
- [[source-gitbook-products-registry-registry-design-functional-id-generation]] — design document specifying the two-stage asynchronous pipeline, the opt-in per-register configuration, and the human-readable pattern format
- [[source-gitbook-products-registry-registry-features-unified-registry-model]] — describes the `REGISTER` classification requirement for functional ID eligibility
- [[source-gitbook-products-registry-registry-developer-zone-building-a-registry-deployment-design]] — worked example using a Household Registry, distinguishing which entities are `REGISTER` (receive IDs) vs. `TABLE` (do not)

## Variants and decisions

**ID digit length is per-type** — Each domain configures digit count independently per register type. In both existing domain registries (Farmer and NSR), the pattern is: primary entity (individual/farmer) gets 12 digits, household entity gets 10 digits. There is no platform-enforced constraint on digit count; it is a deployment-time configuration choice.

**Register classification gates ID eligibility** — Only entities classified as `REGISTER` receive functional IDs. Implementers decide this classification at domain design time (see [[source-gitbook-products-registry-registry-developer-zone-building-a-registry-deployment-design]]). Reclassifying a deployed register is not documented as a supported operation.

**Unused inherited ID types** — The base `openg2p-registry` chart ships a default `idTypes` map that includes a `farmer` key. The NSR deployment inherits this but does not activate it because NSR register mnemonics are `Individual` and `Household` only. Unused ID types consume no resources at runtime. Implementers should audit their inherited `idTypes` values to avoid confusion.

**ID Generator as optional sub-chart** — The ID Generator can be disabled via `idgenerator.enabled: false`. Deployments that do not require human-readable identifiers (e.g., internal staging environments) can omit it. The platform falls back to system-generated UUIDs when the ID Generator is not deployed.

## Related concepts

- [[concept-metadata-driven-extensibility]] — ID types and digit patterns are part of the metadata seed configuration; the `REGISTER` vs. `TABLE` classification is set at seed time
- [[concept-change-management]] — record creation flows through change requests before a functional ID is assigned; the two-stage pipeline integrates with the change request lifecycle
