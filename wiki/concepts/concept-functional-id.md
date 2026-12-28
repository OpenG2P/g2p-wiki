---
title: Functional ID
type: concept
slug: concept-functional-id
sources:
  - raw/repos/agents-registry/README.md
  - raw/repos/crop-sown-registry/README.md
  - raw/repos/farmer-registry/README.md
  - raw/repos/disability-registry/README.md
  - raw/repos/g2p-bridge-connectors/README.md
related:
  - entity-agents-registry
  - entity-crop-sown-registry
  - entity-farmer-registry
  - entity-disability-registry
  - entity-g2p-bridge-connectors
  - entity-bene-360-api
  - entity-spar
  - entity-registry-platform
  - entity-id-generator
  - concept-id-generation
  - concept-openg2p-modules
tags:
  - functional-id
  - identity
  - registry
  - credential
  - id-generation
  - spar
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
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
  - >-
    https://github.com/OpenG2P/g2p-bridge-connectors/blob/2ff7e8ba2f3d1f7e15ca37c482383ba2e256d64b/README.md
cross_input_hash: bd19de396765923143f249919d25a770aaf0917da7bd76f5984934951e58cb39
---
## Definition

A **Functional ID** is a registry-issued identifier assigned to a registrant at enrolment, distinct from a national foundational ID (e.g., a MOSIP UIN or a national ID number). Within OpenG2P, functional IDs are minted by the Registry Platform from a pre-configured numeric pool at the moment a record is created. Each domain registry defines its own ID prefix and pool size; functional IDs are unique within that registry's domain. They serve as the durable handle for a registrant within the OpenG2P ecosystem — used to link SPAR account mappings, to reference records in PBMS enrolments, and to anchor credential card issuance. Foundational IDs (from an external IdP) and functional IDs co-exist: a registrant may carry both, with the foundational ID serving as the primary deduplication key and the functional ID as the domain-specific working reference. The [[entity-bene-360-api]] illustrates this divide explicitly: its aggregation queries are keyed by `foundationalId`, while the registry-specific data it assembles may carry functional IDs within individual register record payloads.

## Where it appears

**Domain registry examples:**
- [[entity-agents-registry]] — agents receive an **8-digit** functional ID minted from the agent ID pool; the `agent_vc_view` database view projects this functional ID as the primary identifier on the issued credential card; the VC photo slot is intentionally blank in Phase 1 but the card SVG layout preserves the frame for a future fill phase
- [[entity-crop-sown-registry]] — Clusters receive a **10-digit** functional ID with the prefix `CL-`; this is the only domain registry that issues functional IDs to a collective entity rather than an individual; activities reference Clusters but do not receive their own independent functional IDs
- [[entity-farmer-registry]] — farmers receive a functional ID from the farmer-domain pool; the credential card rendered by the agent portal uses this as the primary identifier claim via the `farmer_vc_view` database view
- [[entity-disability-registry]] — `PersonWithDisability` master records carry a functional ID generated at registration; the ID is included in the DCI response envelope

**Downstream use:**
- [[entity-spar]] — SPAR maps foundational or functional IDs to financial account identifiers. The [[entity-g2p-bridge-connectors]] `SPARMapper` connector resolves one of these IDs to a payment destination during disbursement.
- [[entity-bene-360-api]] — the cross-system beneficiary aggregation schema uses `foundationalId` as the query key; functional IDs from individual registries surface within the open `attributes` payload of each register/table entry in the response. The schema's `reg:` vocabulary vocabulary is grounded directly in Registry Platform model field names including functional ID fields.
- Credential cards (farmer-card.svg, agent-card.svg) display the functional ID as the unique reference on the issued verifiable credential.

**Identity resolution:**
At data-sharing time, the Consent Manager enforces consent by subject ID type. Each domain registry configures which ID type maps to consent subject lookup (e.g., `UIN → FAYDA_FAN` in the Crop Sown Registry via `REGISTRY_PARTNER_API_CONSENT_SUBJECT_ID_TYPE`). Both the functional ID and foundational ID can serve as search handles depending on the partner's access mode.

## Variants and decisions

- **Pool size and prefix are values-configurable**: Each domain registry sets its functional ID pool size and prefix in its `values.yaml`. Pools are pre-allocated at db-seed time; exhaustion prevents new enrolments — sizing is an operator decision with no built-in warning threshold before the service returns HTTP 410.
- **Functional ID ≠ foundational ID**: Functional IDs are issued by the registry and have meaning only within that domain. They do not supersede or replace a subject's national ID; both can be stored on the same record and serve different resolution purposes.
- **Functional IDs in verifiable credentials**: The agent portal and farmer VC paths issue credential cards that carry the functional ID as the displayed identifier. The VC is a digitally-signed assertion binding the functional ID to biographic claims rather than to the national ID number.
- **Cluster IDs (CL-)**: The Crop Sown Registry issues functional IDs to *Clusters* (groups of farmers with a shared geographic plot allocation) rather than individuals — the only domain registry in the platform that does so.
- **Offline checksum validation**: The ID Generator provides a `/validate/{id}` endpoint that checks the Verhoeff checksum offline. Downstream systems (credential issuance, search) use this to reject typos or fabricated IDs cheaply before making any registry query.
- **Foundational ID as federation anchor**: The [[entity-bene-360-api]] schema shows the emerging pattern where foundational IDs federate across registries while functional IDs remain domain-scoped identifiers within each registry's data — the two levels of identity serve distinct purposes and coexist in the same response payload.

## Related concepts

- [[concept-id-generation]] — the service that mints functional IDs and maintains the pre-generated ID pools
- [[concept-openg2p-modules]] — the platform-level context in which functional IDs circulate
- [[entity-id-generator]] — the standalone ID Generator service with its pool, Verhoeff checksum, and `/validate` endpoint
- [[entity-spar]] — the Social Payments Account Registry that maps functional/foundational IDs to disbursement accounts
