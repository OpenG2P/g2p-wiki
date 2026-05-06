---
title: Functional ID Generation
type: concept
slug: concept-functional-id-generation
sources:
  - raw/repos/farmer-registry/README.md
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/Chart.yaml
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/values.yaml
  - raw/repos/national-social-registry/README.md
  - raw/repos/national-social-registry/helm/openg2p-nsr/Chart.yaml
  - raw/repos/national-social-registry/helm/openg2p-nsr/values.yaml
  - >-
    raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/Chart.yaml
  - >-
    raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/questions.yaml
related:
  - entity-farmer-registry
  - entity-national-social-registry
  - entity-openg2p-registry-gen2-deployment
  - concept-registry-domain-extension
  - concept-registry-async-processing
  - source-gitbook-products-registry-registry-design-functional-id-generation
  - source-gitbook-products-registry-registry-concepts
tags:
  - registry
  - gen2
  - id-generation
  - functional-id
  - domain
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
    https://github.com/OpenG2P/national-social-registry/blob/5de12bb1438dadcf22bd383101cb0c53c40e19e3/README.md
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/5de12bb1438dadcf22bd383101cb0c53c40e19e3/helm/openg2p-nsr/Chart.yaml
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/5de12bb1438dadcf22bd383101cb0c53c40e19e3/helm/openg2p-nsr/values.yaml
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-deployment/blob/a535f89e8ec52b9d62fcc5fca40b91d42a814a4c/charts/openg2p-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-deployment/blob/a535f89e8ec52b9d62fcc5fca40b91d42a814a4c/charts/openg2p-registry/questions.yaml
---
## Definition

Functional ID generation is an opt-in, asynchronous two-stage pipeline that assigns domain-specific, human-readable identifiers (e.g., `FAR-00001`, `HH-00045`) to registry records, replacing system-generated UUIDs in citizen-facing and inter-system contexts. It is enabled per register and operates as a background job after a record is committed — not synchronously during record creation. The base Registry Gen2 platform provides the ID Generator service and pipeline infrastructure; domain registries configure it by supplying ID-type definitions (type name, digit length, prefix pattern) via the `idgenerator.idTypes` Helm values map. The ID Generator is bundled as a conditional sub-chart in [[entity-openg2p-registry-gen2-deployment]] and can be replaced by an external ID generator service by setting the sub-chart `enabled` flag to false.

See also: [[source-gitbook-products-registry-registry-design-functional-id-generation]], [[source-gitbook-products-registry-registry-concepts]].

## Where it appears

- [[entity-farmer-registry]] — configures `farmer` (12-digit) and `household` (10-digit) ID types in `idgenerator.idTypes`.
- [[entity-national-social-registry]] — configures `individual` (12-digit) and `household` (10-digit) ID types; inherits `farmer` type as a known Helm subchart map-merge limitation (see below).
- [[entity-openg2p-registry-gen2-deployment]] — exposes `idgenerator.idTypes` as the Helm config surface; bundles the ID Generator as a conditional sub-chart (v1.0.0); the `questions.yaml` surfaces ID-type configuration to Rancher UI operators.

## Variants and decisions

**Asynchronous assignment.** IDs are not assigned at record creation time. The two-stage pipeline — triggered after a change request is approved and a record is committed — runs as background processing. This avoids blocking the synchronous write path on ID generator availability and allows retries if the service is temporarily unavailable.

**Per-register opt-in.** Not all register types require functional IDs. TABLE-type datasets (lookup tables, supporting data) do not issue identifiers to beneficiaries. REGISTER and PROGRAM_REGISTER types opt in by configuring ID types. This keeps the ID generator service out of the critical path for non-beneficiary data writes.

**Digit length as identity-plane signal.** Both current domain instantiations use a shared convention: 12-digit IDs for individual-level records, 10-digit IDs for household-level records. Digit length difference allows downstream systems (benefit delivery, reporting, inter-registry deduplication) to determine the identity plane from the ID alone, without querying the registry for type metadata. This is a cross-domain convention, not a base-platform constraint — both instantiations independently adopted the same lengths.

**`idgenerator.idTypes` as the primary domain override.** In the thin-wrapper pattern ([[concept-registry-domain-extension]]), configuring ID types is the single most functionally significant override. All other Helm overrides (image repositories, logging, hostname) are operational; ID types are domain-semantic. A registry instantiation that does not configure ID types would issue UUIDs to beneficiaries rather than domain-meaningful identifiers.

**Helm subchart map-merge limitation.** Helm 3 cannot delete entries from a parent chart's `idTypes` map via `null` assignment in a wrapper chart. NSR inherits the `farmer` id-type from the base chart defaults despite never using it. Recommended remediation — a `resetIdTypes` boolean or sentinel key upstream — was not yet implemented at ingest time. The Farmer Registry does not have the inverse problem (it does not inherit an `individual` type because the base chart defaults do not include `individual`).

**External ID Generator option.** Setting `idgenerator.idGenerator.enabled: false` in Helm values disables the in-cluster ID Generator sub-chart and routes ID generation requests to an external service at a configured URL. This supports national contexts where a government-operated ID generation service must be used.

## Related concepts

- [[concept-registry-domain-extension]] — ID-type configuration is the primary domain-specific Helm override in the thin-wrapper pattern.
- [[concept-registry-async-processing]] — functional ID assignment runs asynchronously post-commit, relying on the Celery worker infrastructure.
