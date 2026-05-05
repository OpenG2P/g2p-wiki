---
title: "Functional ID Generation"
type: concept
slug: concept-functional-id-generation
sources:
  - raw/repos/openg2p-farmer-registry/README.md
  - raw/repos/openg2p-national-social-registry/README.md
  - raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/questions.yaml
related:
  - entity-farmer-registry
  - entity-national-social-registry
  - entity-openg2p-registry-gen2-deployment
  - comparison-registry-domain-wrappers
  - concept-partner-ingestion-pipeline
  - source-gitbook-products-registry-registry-design-functional-id-generation
  - source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-base-models
  - source-gitbook-products-registry-registry-concepts
tags:
  - registry
  - functional-id
  - identity
  - gen2
  - id-generator
created: 2026-05-05
updated: 2026-05-05
confidence: medium
---

## Definition

Functional ID Generation is the mechanism by which the OpenG2P Registry assigns human-readable, domain-specific identifiers to registrant records in place of (or alongside) system-generated UUIDs. A functional ID encodes meaning for programme staff and downstream systems — for example, a 12-digit identifier for an individual farmer or a 10-digit identifier for a household — and is issued by the OpenG2P ID Generator service, which is bundled as an optional sub-chart in the Registry Gen2 deployment. Generation is opt-in per register and asynchronous: records exist in the registry before a functional ID is assigned, so the pipeline runs in the background after initial record insertion. Functional IDs become the stable, portable identifiers that link registrants across the registry, programme management, and payment systems. The design is specified in [[source-gitbook-products-registry-registry-design-functional-id-generation]].

## Where it appears

- [[entity-farmer-registry]] — configures two ID types: `farmer` (12-digit foundational ID issued to individual farmer records) and `household` (10-digit foundational ID issued to household records). The distinct lengths distinguish individual-level from household-level enrolment at the ID layer without requiring format string parsing.
- [[entity-national-social-registry]] — configures `individual` (12-digit) and `household` (10-digit) ID types. Due to Helm subchart map-merge semantics, NSR deployments also inherit the `farmer` ID type from the base chart's default `idTypes` map; this type is unused at runtime but visible in config. See [[comparison-registry-domain-wrappers]] for the full bleed analysis.
- [[entity-openg2p-registry-gen2-deployment]] — bundles the ID Generator as an optional sub-chart (`openg2p-id-generator`, v1.0.0) with a `condition` guard. The `idgenerator.idTypes` Helm value is the operator-facing configuration surface for defining ID type formats across all domain registries that use this chart.
- [[source-gitbook-products-registry-registry-concepts]] — defines the functional ID concept within the OpenG2P Registry data model, positioning it as the human-readable identifier layer issued by the platform.
- [[source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-base-models]] — describes the base ORM models (`G2PRegister`, `G2PTable`, `G2PProgramRegister`) and their identity management attributes, providing the structural context into which functional IDs are written.

## Variants and decisions

**Asynchronous assignment vs. synchronous at-insert.** Functional IDs are not assigned at record creation time. A background process (details in [[source-gitbook-products-registry-registry-design-functional-id-generation]]) picks up newly inserted records and requests IDs from the ID Generator service. This avoids a synchronous dependency on the ID Generator in the hot path of record creation, at the cost of a window during which records exist without a functional ID. Systems reading the registry must tolerate this transient null state.

**Opt-in per register vs. always-on.** Functional ID generation is configured per register, not universally applied. Intermediate `TABLE`-type datasets (supporting lookup tables, attribute stores) skip ID generation entirely. Only `REGISTER` and `PROGRAM_REGISTER` type datasets that require stable participant identifiers enable it.

**ID format encoded in length vs. prefix.** The two concrete examples observable in the available entities use numeric length as the primary distinguisher: 12-digit for individuals/farmers, 10-digit for households. Design document examples suggest prefix-based formats (e.g., `FAR-00001`) are also possible via ID Generator configuration. The exact format template mechanism is in the ID Generator service, which is a separate sub-chart not further documented in the available sources.

**Individual and household as separate identity planes.** All observed domain registries (Farmer Registry, NSR) issue functional IDs at both individual and household granularity. Programmes may target either grain depending on their transfer design — household-level cash transfers vs. individual-level in-kind benefits — and the ID length difference makes the identity plane unambiguous to downstream systems without out-of-band metadata.

**ID Generator as optional sub-chart.** The ID Generator is bundled but conditional (`condition` guard in Chart.yaml). Operators who bring an external ID Generator or who do not need functional IDs at all can disable the sub-chart via a Helm flag without changing any other configuration.

## Related concepts

- [[comparison-registry-domain-wrappers]] — both Farmer Registry and NSR instantiate functional ID generation with slightly different type configurations; the Helm map-merge limitation that causes ID-type bleed in NSR deployments is a direct consequence of how `idgenerator.idTypes` is configured in wrapper charts.
- [[concept-partner-ingestion-pipeline]] — partner-ingested records that are approved through the change request workflow may subsequently enter the functional ID generation queue, linking the ingest flow to the identity issuance flow.
