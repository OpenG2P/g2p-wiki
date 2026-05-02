---
title: Functional ID Generation
type: concept
slug: concept-functional-id-generation
sources:
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/values.yaml
  - raw/repos/national-social-registry/helm/openg2p-nsr/values.yaml
  - raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/Chart.yaml
related:
  - entity-farmer-registry
  - entity-national-social-registry
  - entity-openg2p-registry-gen2-deployment
  - source-gitbook-products-registry-registry-design-functional-id-generation
  - source-gitbook-products-registry-registry-features-unified-registry-model
  - concept-metadata-driven-extensibility
  - concept-change-management
  - comparison-farmer-registry-vs-nsr
  - comparison-registry-gen2-architecture
tags: [id-generation, functional-id, registry, identity, dpi]
created: 2026-05-02
updated: 2026-05-02
confidence: medium
---

## Definition

Functional ID Generation is an opt-in, asynchronous mechanism in the OpenG2P Registry platform that assigns human-readable, domain-specific identifiers to registry records after they are committed to the master register. Rather than exposing raw system UUIDs to programme staff and beneficiaries, the platform issues identifiers following a configurable pattern (e.g., `FAR-00001`, `HH-00045`) via a dedicated ID Generator service deployed as a Helm sub-chart. ID generation is configured per register by specifying an id-type key (e.g., `farmer`, `household`, `individual`) and a digit length; the design source indicates this is a two-stage asynchronous pipeline triggered after a change request is approved. The ID Generator service is independent of the domain extension — domain registries configure it via values in their Helm wrapper, not by modifying the ID Generator code.

## Where it appears

- [[entity-farmer-registry]] — issues two ID types: `farmer` (12 digits) and `household` (10 digits); configured in the Helm wrapper's `values.yaml`.
- [[entity-national-social-registry]] — issues two ID types: `individual` (12 digits) and `household` (10 digits). A third ID type (`farmer`) is inherited from the base chart's default `idTypes` map but is unused at runtime because NSR register mnemonics are `Individual` and `Household` exclusively.
- [[entity-openg2p-registry-gen2-deployment]] — the ID Generator is deployed as a sub-chart (`openg2p-id-generator` v1.0.0, alias `idgenerator`); conditional on `idgenerator.enabled`. The service is exposed via ingress at `idgenerator-{release-name}.{namespace}.openg2p.org`.
- [[source-gitbook-products-registry-registry-design-functional-id-generation]] — specifies the full two-stage pipeline design and the opt-in per-register flag; notes that IDs are human-readable and domain-specific.

## Variants and decisions

- **Digit length**: 12 digits for person-type records (farmer, individual) and 10 digits for household-type records in both Farmer Registry and NSR. Implementers must choose lengths that avoid collisions with other ID namespaces in the country's existing DPI (e.g., national ID systems).
- **ID type key naming**: The key name (e.g., `farmer`, `individual`) is used as a register mnemonic and must be unique across all registers in a deployment. NSR inherits an unused `farmer` id-type key from the base chart defaults — operators should be aware this key exists in configuration even though it produces no IDs at runtime.
- **Enabling vs disabling the sub-chart**: The ID Generator is an optional sub-chart. Deployments can disable it and rely on an external ID authority instead. Disabling breaks the functional ID pipeline for all registers in the deployment; there is no per-register fallback mechanism visible in available sources.
- **Asynchronous assignment timing**: Because ID assignment is asynchronous and triggered after change request approval, there is a window between record creation and ID availability. Systems that need to reference a record immediately after approval must handle the case where no functional ID yet exists.

## Related concepts

- [[concept-metadata-driven-extensibility]] — ID types and digit lengths are declared as part of the per-domain metadata extension in the Helm wrapper's `values.yaml`.
- [[concept-change-management]] — functional IDs are assigned after change requests are approved and committed; ID assignment follows and depends on the approval lifecycle.
