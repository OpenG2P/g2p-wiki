---
title: Unique ID Generation
type: concept
slug: concept-id-generation
sources:
  - raw/repos/id-generator/docs/functional-specs.md
  - raw/repos/id-generator/docs/technical-architecture.md
  - raw/repos/id-generator/docs/api.md
  - raw/repos/id-generator/docs/openapi.json
  - raw/repos/national-social-registry/helm/openg2p-nsr/Chart.yaml
  - raw/repos/farmer-registry/helm/openg2p-farmer-registry/Chart.yaml
related:
  - entity-id-generator
  - entity-farmer-registry
  - entity-national-social-registry
  - concept-openg2p-modules
tags:
  - id-generation
  - uniqueness
  - verhoeff
  - pool
  - postgresql
  - registry
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/id-generator/blob/da86c41d00c48db6030005548ef6c1d31d4b6e48/docs/functional-specs.md
  - >-
    https://github.com/OpenG2P/id-generator/blob/da86c41d00c48db6030005548ef6c1d31d4b6e48/docs/technical-architecture.md
  - >-
    https://github.com/OpenG2P/id-generator/blob/da86c41d00c48db6030005548ef6c1d31d4b6e48/docs/api.md
  - >-
    https://github.com/OpenG2P/id-generator/blob/da86c41d00c48db6030005548ef6c1d31d4b6e48/docs/openapi.json
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/3e44be794f1759d453862f632845e5fd378c5c0a/helm/openg2p-nsr/Chart.yaml
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/03eb3cad247750a8f7881beefb88105ebde0c9bd/helm/openg2p-farmer-registry/Chart.yaml
---
## Definition

OpenG2P generates unique numeric identifiers for beneficiaries and households through a dedicated ID Generator service ([[entity-id-generator]]). The service pre-generates pools of IDs per type, stores them in PostgreSQL, and dispenses one atomically per call. Each ID passes a Verhoeff checksum and ten filter rules (inspired by the MOSIP UIN generator) that eliminate patterns such as repeating digits, palindromes, and sequences. Generation happens in the background so the hot path — the atomic issue call — pays only a database read cost. Multiple pods compete for the same pool using `FOR UPDATE SKIP LOCKED` with no application-level lock. Consumers include the Farmer Registry (farmer IDs), NSR (12-digit individual IDs, 10-digit household IDs), and any other OpenG2P module that needs stable, opaque, checksum-valid numeric identifiers.

## Where it appears

- **[[entity-id-generator]]** — the service; owns the pool tables and the issue/validate API.
- **[[entity-farmer-registry]]** — consumes the ID Generator for farmer IDs embedded at record creation.
- **[[entity-national-social-registry]]** — registers `openg2p-id-generator` as a Helm sub-dependency; configures two ID types: individuals (12-digit) and households (10-digit). Both pools are provisioned by the NSR chart at install time.

## Variants and decisions

**Table-per-ID-type over a single table**: At up to 50 million IDs per type, a per-type table keeps each B-tree index small, speeds VACUUM, and makes dropping a retired ID type instantaneous. The tradeoff is dynamic table names at runtime, managed via a table-factory pattern.

**Pre-generated pool, not on-demand generation**: The Verhoeff + 10-filter pipeline adds non-trivial latency; decoupling generation from issuing keeps the issue endpoint response time predictable regardless of generation complexity or pool refill state.

**Effective space is ~15–60% of the raw numeric range**: Filter rules eliminate a significant fraction of possible values (no sequences, no repeats, etc.). The effective pool size by digit length is tabulated in the functional spec. Pool exhaustion is a terminal, abrupt state — there is no warning threshold, and the service returns HTTP 410 once exhausted. See [[entity-id-generator]] State and lifecycle.

**No consumer callback required**: Once issued, an ID is permanently TAKEN regardless of whether the consumer successfully uses it. There is no undo, no reservation TTL, and no callback path. This simplifies the service at the cost of potentially wasting IDs if consumers error after calling the issue endpoint.

**Structural validation is offline**: `GET /v1/idgenerator/{id_type}/id/validate/{id}` checks Verhoeff checksum and filter rules without any database lookup. This lets downstream systems reject typos or fabricated IDs cheaply at the edge.

## Related concepts

- [[entity-id-generator]]
- [[concept-openg2p-modules]]
- [[entity-national-social-registry]]
