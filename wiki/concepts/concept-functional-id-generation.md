---
title: "Functional ID Generation"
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
  - concept-registry-extension-pattern
  - concept-change-management
  - concept-registry-ingestion-pipeline
  - source-gitbook-products-registry-registry-design-functional-id-generation
tags:
  - registry
  - gen2
  - functional-id
  - id-generator
  - farmer-registry
  - nsr
created: 2026-05-02
updated: 2026-05-02
confidence: high
---

## Definition

Functional ID Generation is an opt-in, asynchronous two-stage pipeline that assigns human-readable, domain-specific identifiers to registry records after they are committed, in place of system-generated UUIDs. IDs are meaningful to programme operators (e.g. `FAR-00001`, `HH-00045`) and are configured per register via the registry platform. According to [[source-gitbook-products-registry-registry-design-functional-id-generation]], the feature is enabled per register and the ID format and digit length are configurable. IDs are issued by a dedicated OpenG2P ID Generator service, not inline within the registry API tier.

## Where it appears

- [[entity-farmer-registry]] — configures two ID types via the `openg2p-registry` base chart: `farmer` (12-digit foundational IDs) and `household` (10-digit foundational IDs). The ID Generator service is wired by the base chart and issues IDs to records in the Farmer Register and Household Register.
- [[entity-national-social-registry]] — configures two ID types: `individual` (12-digit) and `household` (10-digit). The base-chart default `idTypes` map also contains a `farmer` entry which is unused at runtime because NSR registers only `Individual` and `Household` mnemonics.
- [[entity-openg2p-registry-gen2-deployment]] — ships the OpenG2P ID Generator as a conditional sub-chart (`openg2p-id-generator` v1.0.0, alias `idgenerator`); enabled when `idgenerator.enabled: true`. The ID Generator service is also exposed via a distinct ingress hostname (`idgenerator-{release-name}.{namespace}.openg2p.org`).
- [[source-gitbook-products-registry-registry-design-functional-id-generation]] — full design document describing the two-stage async pipeline, per-register opt-in configuration, and ID format conventions.

## Variants and decisions

**Opt-in per register.** Not all registers in a registry instance need functional IDs. The feature is activated per register, so a single deployment can mix UUID-only and functional-ID-enabled registers.

**Digit length and format.** The length and format of the functional ID are configured per ID type. The observed convention across both domain products is 12 digits for person-level entities (farmer, individual) and 10 digits for household entities — but this is a configuration choice, not a hard constraint of the platform.

**Async assignment.** Records receive a system UUID immediately on creation. The functional ID is assigned asynchronously by the ID Generator service in a subsequent stage. The interval between record creation and ID assignment is not quantified in available sources.

**ID Generator as sub-chart.** In the Helm deployment, the ID Generator is an optional sub-chart. Domain products (Farmer Registry, NSR) configure their ID types in `values.yaml` rather than in infrastructure templates, making ID type configuration the only domain-specific contribution to the sub-chart wiring.

**Unused inherited ID types.** The base chart ships a default `idTypes` map that includes a `farmer` entry. NSR overrides the register mnemonics to `Individual` and `Household` only, so the inherited `farmer` entry in the ID type map has no runtime effect — it generates no IDs. This is a known cosmetic gap noted in [[entity-national-social-registry]].

## Related concepts

- [[concept-registry-extension-pattern]] — each domain extension package contributes its own ID type configuration as part of the DB seed; the Helm wrapper chart inherits the ID Generator sub-chart wiring from the base.
- [[concept-change-management]] — functional IDs are assigned after a change request is approved and the record is committed to the master register table; they are downstream of the change management lifecycle.
- [[concept-registry-ingestion-pipeline]] — ingestion produces a committed record via a change request; functional ID assignment occurs after that commitment.
