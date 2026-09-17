---
title: ID Generation in OpenG2P
type: concept
slug: concept-id-generation
sources:
  - raw/repos/id-generator/docs/functional-specs.md
  - raw/repos/id-generator/docs/api.md
  - raw/repos/id-generator/docs/technical-architecture.md
  - raw/repos/id-generator/docs/openapi.json
  - raw/repos/farmer-registry/README.md
  - raw/repos/national-social-registry/README.md
related:
  - entity-id-generator
  - entity-farmer-registry
  - entity-national-social-registry
  - concept-openg2p-modules
tags:
  - id-generation
  - unique-id
  - verhoeff
  - pool
  - registry
  - postgresql
created: 2026-09-13T00:00:00.000Z
updated: 2026-09-13T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/id-generator/blob/da86c41d00c48db6030005548ef6c1d31d4b6e48/docs/functional-specs.md
  - >-
    https://github.com/OpenG2P/id-generator/blob/da86c41d00c48db6030005548ef6c1d31d4b6e48/docs/api.md
  - >-
    https://github.com/OpenG2P/id-generator/blob/da86c41d00c48db6030005548ef6c1d31d4b6e48/docs/technical-architecture.md
  - >-
    https://github.com/OpenG2P/id-generator/blob/da86c41d00c48db6030005548ef6c1d31d4b6e48/docs/openapi.json
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/03eb3cad247750a8f7881beefb88105ebde0c9bd/README.md
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/3e44be794f1759d453862f632845e5fd378c5c0a/README.md
---
## Definition

OpenG2P provides a centralised ID Generator service that pre-generates and dispenses unique, random numeric IDs for consuming registry modules. Each ID passes a Verhoeff checksum computation and 10 filter rules (inspired by the MOSIP UIN generator) before entering an available pool stored in PostgreSQL. Callers claim the next available ID with a single atomic POST; the service uses `FOR UPDATE SKIP LOCKED` for contention-free concurrent issuing across multiple pods. Pools are replenished in the background on a configurable interval (default 30 seconds), decoupling generation cost from issuing latency entirely. IDs are one-way and permanent — once TAKEN, never re-issued. Each consuming module gets an independent pool and table.

## Where it appears

- [[entity-id-generator]] — the standalone service; table-per-ID-type design, background replenishment, HTTP 410 on pool exhaustion, `/validate/{id}` endpoint for offline checksum checking
- [[entity-farmer-registry]] — consumes the ID Generator for farmer IDs; deployed as a sub-chart of the farmer registry Helm chart
- [[entity-national-social-registry]] — consumes the ID Generator for individual (12-digit) and household (10-digit) IDs; declares `openg2p-id-generator v0.0.0-develop.42+` as a chart dependency

## Variants and decisions

- **Table-per-ID-type**: At up to 50 million IDs per type, a separate table per type keeps each B-tree index small, speeds VACUUM, and makes retiring a type instantaneous (`DROP TABLE`). Removing a type from config orphans the table as a safety measure against config typos; manual DBA action is required for permanent cleanup.
- **Pre-generated pool, not on-demand generation**: The Verhoeff + 10-filter-pass computation is expensive at high throughput. Running it in the background and issuing from a pre-built pool removes this cost from the caller's critical path. HTTP 503 is returned if the pool is momentarily empty between replenishment cycles.
- **Pool exhaustion is terminal with no warning**: When the post-filter effective ID space is consumed (roughly 15–60% of the raw numeric range depending on digit length), the service returns HTTP 410 (`IDG-002`). There is no warning threshold before exhaustion. Operators should estimate effective space at deployment time using the tabulated ranges in the functional spec.
- **Offline structural validation**: The `GET /validate/{id}` endpoint checks the Verhoeff checksum and all filter rules locally without touching the pool table. Downstream systems use this to reject typos or fabricated IDs cheaply before making any registry query.
- **No auth layer**: The service runs behind Istio VirtualService (routing on `/v1/idgenerator/` prefix); authentication is expected at the network layer, not the application layer.

## Related concepts

- [[concept-openg2p-modules]]
- [[comparison-registry-variants]]
