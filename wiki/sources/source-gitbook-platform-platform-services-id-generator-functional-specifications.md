---
title: 'Functional Specifications: ID Generator Service'
type: source
slug: >-
  source-gitbook-platform-platform-services-id-generator-functional-specifications
sources:
  - gitbook/platform/platform-services/id-generator/functional-specifications.md
related: []
tags:
  - id-generator
  - platform-services
  - functional-spec
  - pool-management
created: 2026-05-07T00:00:00.000Z
updated: 2026-05-07T00:00:00.000Z
confidence: high
source_hash: 3472e0069b99c56cc269eeb0bbb8b4b718a8e15c5539fa26ad905b9ba1473e48
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/id-generator/functional-specifications
---
## Origin

GitBook page at `gitbook/platform/platform-services/id-generator/functional-specifications.md`, part of the OpenG2P platform services documentation.

## Summary

The ID Generator service issues unique numeric IDs from pre-generated pools stored in PostgreSQL, one pool table per ID type. ID types (e.g., `farmer`, `household`) are pre-configured via YAML or Helm values — not created via API — and each has a configurable length (2–32 digits). Every generated ID must pass 10 filters (length, non-start digits, sequence patterns, repeating digits, repeating blocks, consecutive even digits, first/last group equality, first/reverse-last equality, restricted numbers, and hardcoded cyclic number patterns), with the last digit always being a Verhoeff checksum. Background replenishment runs on every pod, coordinated via PostgreSQL advisory locks. When the pool is empty and the ID space is fully exhausted, the service returns HTTP 410 (`IDG-002`); a temporarily empty pool under replenishment returns HTTP 503 (`IDG-001`).

## Key claims

- ID types are pre-configured (YAML/Helm), not created via API; adding or removing a type requires a pod restart.
- Each ID type has exactly one configurable parameter: `id_length` (2–32 digits).
- All 10 filter rules are global — shared across all ID types; pools per type are fully independent.
- The last digit of every ID is a Verhoeff checksum; randomness uses Python's `secrets` module (cryptographically secure).
- Nine specific cyclic number patterns are hardcoded as banned substrings.
- The effective ID space after filters is typically 15–60% of the raw numeric range; a `scripts/space_estimator.py` script quantifies this per length.
- Removing an ID type from config does not auto-drop its database table — intentional safety measure against typos; a DBA must drop it manually.
- Pool replenishment is coordinated across pods via PostgreSQL advisory locks; no separate archive table is used.
- The service distinguishes `IDG-001` (pool temporarily empty, 503) from `IDG-002` (space permanently exhausted, 410).
- Configuration can be overridden via environment variables using `__` as the nested delimiter.
- The database schema uses one table per ID type with a `status` column (`AVAILABLE`/`TAKEN`) and a partial index on `status = 'AVAILABLE'`.
- Five API endpoints: issue ID, validate ID, health, version, config.

## Terminology introduced

- **ID type** — a named category of IDs (e.g., `farmer`, `household`) assigned to a consuming application; each has its own pool table.
- **Verhoeff checksum** — the algorithm used to generate the last digit of every ID.
- **Pool** — the pre-generated set of AVAILABLE IDs for a given ID type, stored in PostgreSQL.
- **IDG-001** — error code for pool temporarily empty (HTTP 503).
- **IDG-002** — error code for ID space permanently exhausted (HTTP 410).
- **IDG-003** — error code for unknown/removed ID type.
- **Cyclic numbers** — nine hardcoded mathematical patterns banned from appearing in any generated ID.
- **`pool_min_threshold`** — the AVAILABLE count below which background replenishment is triggered.
- **`exhaustion_max_attempts`** — number of random generation attempts before the service declares the space exhausted.

## Cross-references

- MOSIP UIN Generator (filter rules are inspired by MOSIP's UIN generation filters)
- OpenG2P ID Generator repository (`OpenG2P/id-generator` on GitHub), specifically `scripts/space_estimator.py`
- API Reference page (`api-reference.md` sibling page in the same GitBook section)
- PostgreSQL (sole data store for ID pools)
- Helm (deployment configuration mechanism for ID types and filter parameters)

## Notes for synthesis

- The filter table in the source is detailed and precise; the entity page for the ID Generator should characterise the filter system (10 filters, global scope, Verhoeff checksum) without reproducing the full table — point at this source page instead.
- The estimated ID space table (6–16 digits) is useful operational context but belongs in this source page, not in an entity page.
- The database schema section shows a concrete DDL example; the entity page should note the one-table-per-ID-type pattern and the status-column design, and point here for the DDL.
- No authentication or authorisation mechanism is described for the API endpoints — this is a notable gap worth flagging if an entity page claims the surface is secured.
- The distinction between IDG-001 and IDG-002 error codes is non-obvious and operationally important; it should be surfaced in the entity page's state/lifecycle section.
