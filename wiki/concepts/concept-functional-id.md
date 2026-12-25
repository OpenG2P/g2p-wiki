---
title: Functional ID
type: concept
slug: concept-functional-id
sources:
  - raw/repos/agents-registry/README.md
  - raw/repos/crop-sown-registry/README.md
  - raw/repos/farmer-registry/README.md
  - raw/repos/disability-registry/README.md
related:
  - entity-agents-registry
  - entity-crop-sown-registry
  - entity-farmer-registry
  - entity-disability-registry
  - entity-registry-platform
  - entity-g2p-bridge-connectors
  - concept-openg2p-modules
  - entity-spar
  - concept-id-generation
tags:
  - functional-id
  - identity
  - registry
  - credential
  - id-generation
  - spar
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/agents-registry/blob/c031adc92e42c8c6f9817185c5bd1d03bc2f2933/README.md
  - >-
    https://github.com/OpenG2P/crop-sown-registry/blob/f7059e5512125b09922bb69085e14b6fe6a8f741/README.md
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/e5cb02d149b674c073fe4181af9c7ef0a3efcbaa/README.md
  - >-
    https://github.com/OpenG2P/disability-registry/blob/1208a6fed5d2e69fed09636406b76c92339afec5/README.md
cross_input_hash: 50a627e5768c3bf765c91e3a5b2cd14dfe9fe376335089225833998ecd24a6eb
---
## Definition

A **Functional ID** is a registry-issued identifier assigned to a registrant at enrolment, distinct from a national foundational ID (e.g., a MOSIP UIN or a national ID number). Within OpenG2P, functional IDs are minted by the Registry Platform from a pre-configured numeric pool at the moment a record is created. Each domain registry defines its own ID prefix and pool size; functional IDs are unique within that registry's domain. They serve as the durable handle for a registrant within the OpenG2P ecosystem — used to link SPAR account mappings, to reference records in PBMS enrolments, and to anchor credential card issuance. Foundational IDs (from an external IdP) and functional IDs co-exist: a registrant may carry both, with the foundational ID serving as the primary deduplication key and the functional ID as the domain-specific working reference.

## Where it appears

**Domain registry examples:**
- [[entity-agents-registry]] — agents receive an **8-digit** functional ID minted from the agent ID pool; the `agent_vc_view` database view projects this functional ID as the primary identifier on the issued credential card
- [[entity-crop-sown-registry]] — Clusters receive a **10-digit** functional ID with the prefix `CL-`; this is the only domain registry that issues functional IDs to a collective entity rather than an individual
- [[entity-farmer-registry]] — farmers receive a functional ID from the farmer-domain pool (pool size and prefix configured via values); the credential card rendered by the agent portal uses this as the primary identifier claim
- [[entity-disability-registry]] — `PersonWithDisability` master records carry a functional ID generated at registration; the ID is part of the DCI response envelope

**Downstream use:**
- [[entity-spar]] — SPAR maps foundational or functional IDs to financial account identifiers. The [[entity-g2p-bridge-connectors]] `SPARMapper` connector resolves one of these IDs to a payment destination during disbursement.
- Credential cards (farmer-card.svg, agent-card.svg) display the functional ID as the unique reference on the issued verifiable credential.

**Identity resolution chain:**
At data-sharing time, the Consent Manager enforces consent by subject ID type. Each domain registry configures which ID type maps to consent subject lookup (e.g., `UIN → FAYDA_FAN` in Crop Sown Registry; the type is set via `REGISTRY_PARTNER_API_CONSENT_SUBJECT_ID_TYPE`). The functional ID and foundational ID can both serve as search handles depending on the partner's access mode.

## Variants and decisions

- **Pool size and prefix are values-configurable**: Each domain registry sets its functional ID pool size and prefix in its `values.yaml`. Pools are pre-allocated at db-seed time and exhaustion would prevent new enrolments; sizing is an operator decision.
- **Functional ID ≠ foundational ID**: Functional IDs are issued by the registry and have meaning only within that domain. They do not supersede or replace a subject's national ID; both can be stored on the same record.
- **Functional IDs in verifiable credentials**: The agent portal and farmer VC paths issue credential cards that carry the functional ID as the displayed identifier. The VC is thus a digitally-signed assertion binding the functional ID to biographic claims (name, DOB, gender, assignment) rather than to the national ID number.
- **Cluster IDs (CL-)**: The Crop Sown Registry issues functional IDs to *Clusters* (groups) rather than individuals. This is the only domain registry in the available entity pages that issues functional IDs to a collective entity rather than a person.
- **Offline checksum validation**: The ID Generator provides a `/validate/{id}` endpoint that checks the Verhoeff checksum and all filter rules without touching the pool table, allowing downstream systems (search, credential issuance) to cheaply reject fabricated or mistyped IDs before making any registry query.

## Related concepts

- [[concept-id-generation]]
- [[concept-openg2p-modules]]
- [[concept-registry-thin-overlay]]
- [[entity-spar]]
- [[entity-registry-platform]]
