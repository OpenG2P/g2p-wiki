---
title: "Functional ID Generation"
type: concept
slug: concept-functional-id-generation
sources:
  - raw/gitbook/products/registry/registry/design/functional-id-generation.md
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/values.yaml
  - raw/repos/national-social-registry/helm/openg2p-nsr/values.yaml
  - raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/Chart.yaml
related:
  - entity-farmer-registry
  - entity-national-social-registry
  - entity-openg2p-registry-gen2-deployment
  - entity-openg2p-registry-gen2-celery
  - source-gitbook-products-registry-registry-design-functional-id-generation
  - concept-registry-vs-register
  - concept-change-management
  - comparison-registry-gen2-products
tags:
  - registry
  - gen2
  - id-generation
  - functional-id
  - async
created: 2026-05-02
updated: 2026-05-02
confidence: high
---

## Definition

Functional ID Generation is the opt-in, asynchronous mechanism that assigns human-readable, domain-specific identifiers to registry records in place of (or alongside) system-generated UUIDs. IDs are issued by the OpenG2P ID Generator service — a separate sub-chart deployed alongside the registry — and are distinct from internal database primary keys. Examples of functional IDs include `FAR-00001` for a farmer record or `HH-00045` for a household. The feature is enabled per Register via configuration; registers that do not require external-facing identifiers can omit it and rely solely on UUIDs.

## Where it appears

- [[entity-farmer-registry]] — configures two ID types: `farmer` (12-digit foundational IDs for Farmer Register records) and `household` (10-digit foundational IDs for Household Register records).
- [[entity-national-social-registry]] — configures two ID types: `individual` (12-digit) and `household` (10-digit). A `farmer` id-type is inherited from the base chart defaults but is unused at runtime.
- [[entity-openg2p-registry-gen2-deployment]] — deploys the ID Generator service as a conditional Helm sub-chart (`openg2p-id-generator` v1.0.0, alias `idgenerator`). Each HTTP-facing API component waits for the ID Generator to respond before starting.
- [[entity-openg2p-registry-gen2-celery]] — the async assignment of functional IDs after a change request is committed likely runs through Celery workers (exact task signatures not confirmed by available sources).
- [[source-gitbook-products-registry-registry-design-functional-id-generation]] — primary design document; describes the two-stage pipeline and opt-in configuration.

## Variants and decisions

**Two-stage assignment:** The design document describes an asynchronous two-stage pipeline. Stage 1 persists the record with a UUID; Stage 2 asynchronously calls the ID Generator service and writes the resulting functional ID back to the record. This avoids blocking the change-request approval flow on ID generation latency.

**Per-Register ID types:** ID types are configured in the Helm `values.yaml` under an `idTypes` map, keyed by a short name (e.g. `farmer`, `household`, `individual`). Each entry specifies the number of digits. Domain extension packages choose which registered mnemonics their registers use.

**Digit-length conventions observed in products:** Both Farmer Registry and NSR use 12-digit IDs for individual-level entities and 10-digit IDs for household-level entities. This appears to be a platform convention rather than a hard constraint — the ID Generator presumably accepts any digit-length configured in the Helm values.

**ID Generator as a sub-chart:** The ID Generator is conditional on `idgenerator.enabled: true` in the deployment values. Registries that do not require functional IDs can disable it entirely, reducing the deployment footprint. The ID Generator exposes its own ingress hostname (`idgenerator-{release-name}.{namespace}.openg2p.org`).

**Relationship to base chart inheritance:** The base chart ships default `idTypes` that include at minimum `farmer`, `household`, and similar keys. Domain products override only the entries they use; unused inherited types (like NSR's `farmer` key) have no runtime effect because the platform only assigns IDs to records in registers that reference that id-type.

## Related concepts

- [[concept-registry-vs-register]] — ID types are configured and assigned at the Register level; the digit count and ID-type key are part of the Register's metadata.
- [[concept-change-management]] — functional IDs are assigned after a record's creating change request is approved and committed, not at submission time.
