---
title: ID Generator Service — Functional Specifications
type: source
slug: >-
  source-gitbook-platform-platform-services-id-generator-functional-specifications
sources:
  - gitbook/platform/platform-services/id-generator/functional-specifications.md
related:
  - entity-id-generator
tags:
  - id-generator
  - platform-services
  - id-management
  - pool-management
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 3472e0069b99c56cc269eeb0bbb8b4b718a8e15c5539fa26ad905b9ba1473e48
source_urls:
  - https://docs.openg2p.org/platform/platform-services/id-generator/functional-specifications
---
## Origin

GitBook page at `gitbook/platform/platform-services/id-generator/functional-specifications.md` — the functional specification for the OpenG2P ID Generator service.

## Summary

The ID Generator service issues cryptographically random, checksum-validated numeric IDs from pre-generated pools stored in PostgreSQL, one pool table per ID type. ID types (e.g., `farmer`, `household`) are configured statically via YAML or Helm values — not via API — each with a configurable length between 2 and 32 digits. Every generated ID must pass 10 filters (length, prefix restrictions, sequence limits, repeating-digit and repeating-block limits, even-digit run limits, first/last symmetry checks, a blacklist, and a hardcoded cyclic-number ban) before entering the pool. Background replenishment runs on every pod, coordinated via PostgreSQL advisory locks. When the pool is both empty and the ID space is permanently exhausted, the service returns HTTP 410 (`IDG-002`); a temporarily empty pool returns HTTP 503 (`IDG-001`).

## Key claims

- ID types are pre-configured (YAML config or Helm values); they are not created via API, and adding one requires a pod restart.
- Each ID type has exactly one configurable parameter: `id_length` (2–32 digits).
- The last digit of every ID is a Verhoeff checksum; the generator produces `(length - 1)` random digits via Python `secrets` and appends the checksum.
- All 10 filter rules are global — the same across every ID type.
- The same numeric ID value may legally exist in multiple ID type pools; pools are fully independent.
- Removing an ID type from config causes the service to return `IDG-003` for requests to that type, but the underlying database table is intentionally not auto-dropped (protection against config typos).
- Background pool replenishment is coordinated across pods using PostgreSQL advisory locks; no separate archive table is used.
- Effective valid ID space after filters is roughly 15–60% of raw numeric range; e.g., a 10-digit ID type yields ~164 million valid IDs.
- HTTP 410 (`IDG-002`) signals permanent exhaustion; HTTP 503 (`IDG-001`) signals transient pool depletion.
- The 9 cyclic number patterns (e.g., `142857`, `0588235294117647`) are hardcoded as banned substrings.
- Configuration can be overridden via environment variables using `__` as the nesting delimiter (e.g., `ID_GENERATOR__POOL_MIN_THRESHOLD=5000`).
- The public API surface is 5 endpoints: issue ID, validate ID, health, version, config.

## Terminology introduced

- **ID type** — a named category of IDs (e.g., `farmer`, `household`), each with its own pool table and length setting.
- **Verhoeff checksum** — the error-detecting algorithm used for the final digit of every generated ID.
- **Pool** — the pre-generated set of AVAILABLE IDs per ID type stored in PostgreSQL, replenished by a background process.
- **`pool_min_threshold`** — the AVAILABLE-count floor that triggers pool replenishment.
- **`pool_generation_batch_size`** — the number of IDs generated per replenishment cycle.
- **`exhaustion_max_attempts`** — the number of random generation attempts made before declaring the ID space exhausted.
- **IDG-001** — error code for a temporarily empty pool (HTTP 503).
- **IDG-002** — error code for a permanently exhausted ID space (HTTP 410).
- **IDG-003** — error code for an unknown or removed ID type.
- **Cyclic numbers** — 9 hardcoded mathematical cyclic-number patterns that are banned from appearing in any generated ID.

## Cross-references

- MOSIP UIN Generator — the source of inspiration for the 10 ID generation filters.
- OpenG2P ID Generator repository (`github.com/OpenG2P/id-generator`) — referenced for [`scripts/space_estimator.py`](https://github.com/OpenG2P/id-generator/blob/main/scripts/space_estimator.py).
- ID Generator API Reference — companion page listed as `api-reference.md` in the same GitBook section.

## Notes for synthesis

- The functional spec is self-contained and unambiguous; no contradictions observed.
- The database schema section shows a per-ID-type table with a partial index on `status = 'AVAILABLE'` — useful context for entity pages covering the ID Generator's data model.
- The space estimator table (6–16 digit lengths, estimated valid IDs) is worth surfacing in an entity page when characterising practical sizing limits for deployments.
- Filter rules are described as "inspired by MOSIP UIN generation filters" — the relationship is inspirational, not a strict dependency; the implementation may diverge from MOSIP's.
