---
title: Functional ID Generation
type: concept
slug: concept-functional-id-generation
sources:
  - raw/gitbook/products/registry/registry-design/functional-id-generation.md
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/values.yaml
  - raw/repos/national-social-registry/helm/openg2p-nsr/values.yaml
  - raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/Chart.yaml
  - raw/gitbook/products/registry/registry-concepts.md
related:
  - entity-farmer-registry
  - entity-national-social-registry
  - entity-openg2p-registry-gen2-deployment
  - source-gitbook-products-registry-registry-design-functional-id-generation
  - source-gitbook-products-registry-registry-concepts
  - comparison-registry-products-nsr-farmer
  - concept-registry-change-management
  - concept-registry-ingestion-pipeline
tags:
  - registry
  - identity
  - functional-id
  - id-generator
  - async
created: 2026-05-05
updated: 2026-05-05
confidence: medium
---

## Definition

Functional ID Generation is an opt-in, asynchronous two-stage pipeline in the OpenG2P Registry Gen2 platform that assigns human-readable, domain-specific identifiers (e.g. `FAR-00001`, `HH-00045`) to registry records in place of or alongside system-generated UUIDs. When enabled per register, the ID Generator service issues identifiers according to configurable format rules — type key, digit count, prefix — following an approved Change Request. Functional IDs are distinct from the registry's internal `internal_id` (UUID) and from any foundational national identity number linked via an external identity provider. They serve as human-legible, programme-scoped reference numbers for field staff, beneficiaries, and partner systems.

## Where it appears

- [[entity-farmer-registry]] — configures two ID types via the Helm chart: `farmer` (12-digit IDs) and `household` (10-digit IDs), both issued by the ID Generator service wired through the base chart's `idTypes` configuration.
- [[entity-national-social-registry]] — configures two ID types: `individual` (12-digit IDs) and `household` (10-digit IDs). Inherits a residual `farmer` id-type from the base chart defaults but does not use it at runtime.
- [[entity-openg2p-registry-gen2-deployment]] — ships the `openg2p-id-generator` as a conditional sub-chart (v1.0.0, alias `idgenerator`); enabled via `idgenerator.enabled` in the Helm values. The sub-chart exposes the ID Generator service at `idgenerator-{release-name}.{namespace}.openg2p.org`.
- [[source-gitbook-products-registry-registry-design-functional-id-generation]] — canonical design document specifying the two-stage async pipeline, the per-register opt-in toggle, format configuration rules, and the timing relationship between Change Request approval and ID assignment.
- [[source-gitbook-products-registry-registry-concepts]] — defines functional IDs as a foundational concept of the OpenG2P Registry platform alongside registers, tables, and programme registers.

## Variants and decisions

**Per-register opt-in**
Functional ID generation is enabled at the register level, not globally. A registry deployment can mix registers with functional IDs and registers that rely solely on internal UUIDs. This supports deployments where, for example, a `Farmer` register uses functional IDs for field reference while a supporting `Farm Input` register does not.

**ID format configuration**
Format rules (type key, digit count) are declared in the Helm chart's `idTypes` configuration rather than in application code. Farmer Registry uses `farmer` (12 digits) and `household` (10 digits); NSR uses `individual` (12 digits) and `household` (10 digits). Changing digit count or introducing a new ID type requires a Helm values edit and chart upgrade, not a code change. Prefix strings (e.g. `FAR-`, `HH-`) are part of the ID Generator service configuration and are not visible in the structural files ingested.

**Asynchronous assignment timing**
IDs are not assigned synchronously at record creation time. The design ([[source-gitbook-products-registry-registry-design-functional-id-generation]]) specifies an async two-stage pipeline triggered after Change Request approval. Implementers who need the functional ID available immediately — for example, to print a beneficiary card during a field registration event — must account for the async lag. No synchronous ID assignment path is documented in available sources.

**Uniqueness scope**
Functional IDs are scoped to a register within a single registry deployment. Cross-deployment uniqueness (e.g. two national deployments running the same register type) is an operational concern, not a platform guarantee.

## Related concepts

- [[concept-registry-change-management]] — functional IDs are assigned after a Change Request is approved; the approval event is the trigger for the async ID assignment pipeline.
- [[concept-registry-ingestion-pipeline]] — records ingested via the partner pipeline that result in approved change requests may subsequently receive functional IDs through the same async mechanism.
