---
title: ID Generation in OpenG2P
type: concept
slug: concept-id-generation
sources:
  - raw/repos/agents-registry/README.md
  - raw/repos/agents-registry/helm/openg2p-agents-registry/app-readme.md
  - raw/repos/crop-sown-registry/README.md
  - raw/repos/farmer-registry/README.md
  - raw/repos/disability-registry/README.md
related:
  - entity-id-generator
  - entity-farmer-registry
  - entity-agents-registry
  - entity-crop-sown-registry
  - entity-disability-registry
  - concept-functional-id
  - concept-openg2p-modules
  - comparison-registry-variants
tags:
  - id-generation
  - unique-id
  - verhoeff
  - pool
  - registry
  - postgresql
  - functional-id
created: 2026-09-13T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/agents-registry/blob/c031adc92e42c8c6f9817185c5bd1d03bc2f2933/README.md
  - >-
    https://github.com/OpenG2P/agents-registry/blob/c031adc92e42c8c6f9817185c5bd1d03bc2f2933/helm/openg2p-agents-registry/app-readme.md
  - >-
    https://github.com/OpenG2P/crop-sown-registry/blob/f7059e5512125b09922bb69085e14b6fe6a8f741/README.md
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/e5cb02d149b674c073fe4181af9c7ef0a3efcbaa/README.md
  - >-
    https://github.com/OpenG2P/disability-registry/blob/1208a6fed5d2e69fed09636406b76c92339afec5/README.md
cross_input_hash: bd19de396765923143f249919d25a770aaf0917da7bd76f5984934951e58cb39
---
## Definition

OpenG2P provides a centralised ID Generator service that pre-generates and dispenses unique, random numeric IDs — called **functional IDs** — for consuming registry modules. Each ID passes a Verhoeff checksum computation and 10 filter rules before entering an available pool stored in PostgreSQL. Callers claim the next available ID with a single atomic POST; the service uses `FOR UPDATE SKIP LOCKED` for contention-free concurrent issuing across multiple pods. Pools are replenished in the background on a configurable interval, decoupling generation cost from issuing latency. IDs are one-way and permanent — once TAKEN, never re-issued. Each consuming module gets an independent pool and table, and can configure its own digit length and optional prefix.

Functional IDs serve as the durable registry identifier that survives record updates, re-enrolments, and data migrations. They are distinct from national IDs (MOSIP UIN, Fayda FAN, etc.) and are minted entirely within OpenG2P without calling any external identity system. See [[concept-functional-id]] for the broader ecosystem role of functional IDs beyond generation itself.

## Where it appears

- [[entity-id-generator]] — the standalone service; table-per-ID-type design, background replenishment, HTTP 503 on momentary pool depletion, HTTP 410 on permanent exhaustion, `/validate/{id}` endpoint for offline checksum verification; deployed as a sub-chart of consuming registries. Full implementation detail in `raw/repos/id-generator/`.
- [[entity-farmer-registry]] — consumes a farmer functional ID pool; the credential card (VC issuance via the agent portal) uses the farmer functional ID as the primary identifier claim via the `farmer_vc_view` database view
- [[entity-agents-registry]] — agents receive **8-digit** functional IDs; the VC credential card carries the agent's functional ID; the `agent_vc_view` database view projects it for credential rendering
- [[entity-crop-sown-registry]] — Cluster records receive **10-digit** functional IDs with the `CL-` prefix, minted from a dedicated ID pool; activities reference Clusters but do not receive their own independent functional IDs
- [[entity-disability-registry]] — `PersonWithDisability` master records carry a functional ID generated at registration; the ID is part of the DCI response envelope

## Variants and decisions

**Table-per-ID-type**: A separate PostgreSQL table per ID type keeps each B-tree index small, speeds VACUUM, and makes retiring a type instantaneous (drop the table). Removing a type from configuration orphans the table as a safety measure against typos; manual DBA action is required for permanent cleanup.

**Pre-generated pool, not on-demand generation**: The Verhoeff + filter-pass computation is expensive at high throughput. Running it in the background and issuing from a pre-built pool removes this cost from the caller's critical path. HTTP 503 is returned when the pool is momentarily empty between replenishment cycles; HTTP 410 (`IDG-002`) signals permanent exhaustion.

**Pool exhaustion is terminal with no warning threshold**: When the effective ID space is consumed the service returns HTTP 410. There is no low-watermark alert or automatic expansion mechanism. Operators must estimate effective ID space at deployment time and provision accordingly — this is a known operational risk.

**Offline structural validation**: The `GET /validate/{id}` endpoint checks the Verhoeff checksum and all filter rules locally without touching the pool table. Downstream systems (credential issuance, search) use this to reject typos or fabricated IDs cheaply before making any registry query.

**Domain-specific prefixes**: Some registries use human-readable prefixes (e.g., `CL-` for Clusters in the Crop Sown Registry) while others use purely numeric IDs. The prefix is a values-layer configuration; the ID Generator service handles both uniformly.

**Digit length is per-domain**: Agent IDs are 8 digits; Cluster IDs are 10 digits. Each domain registry configures the digit length independently. ID space scales with digit length; a larger digit count also makes IDs less guessable.

## Related concepts

- [[concept-functional-id]] — what functional IDs mean in the broader OpenG2P ecosystem and how they are used downstream in SPAR, G2P Bridge, and verifiable credentials
- [[concept-openg2p-modules]] — the platform context in which ID generation operates
- [[comparison-registry-variants]] — comparison of domain registry designs, including how each configures its ID pool
