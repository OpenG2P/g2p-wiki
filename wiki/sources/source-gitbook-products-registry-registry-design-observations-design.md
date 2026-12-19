---
title: Observations Feature Design — OpenG2P Registry
type: source
slug: source-gitbook-products-registry-registry-design-observations-design
sources:
  - gitbook/products/registry/registry/design/observations-design.md
related: []
tags:
  - registry
  - observations
  - design
  - celery
  - data-model
  - field-recording
  - aggregates
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: bfedc31b4a87df69cbc9fc6648347b54155091eab27ad08d5143fd315aa80db5
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/observations-design
---
## Origin

GitBook page at `products/registry/registry/design/observations-design.md` — a pre-implementation feature design document for the Observations subsystem of the OpenG2P Registry.

## Summary

This document specifies the full design for capturing high-frequency, semi-structured field observations (e.g. crop sowing/harvest events, livestock health checks) as a separate store from versioned register data. Observations are stored in an envelope table (`g2p_observations`) split from a payload table (`g2p_observations_payload`) to avoid JSONB IO on lightweight reads. Each observation type is defined per `register_mnemonic` via `G2PObservationTypeDefinition`, which carries a JSON Schema for payload validation and flags controlling whether enrichment and/or computation workers apply. Async processing runs through Celery Beat dispatching to `ENRICHMENT_WORKER` and `COMPUTATION_WORKER`, which write enriched payloads and rolled-up aggregates respectively. A schema-driven mobile/web UX supports offline capture, `VOIDS`-based correction, and `FOLLOWS`-based lifecycle linking, all without hardcoding per-type logic in the client.

## Key claims

- Observations are stored across two tables: `g2p_observations` (envelope, indexed metadata) and `g2p_observations_payload` (JSONB payload, write-once, 1:1). The split prevents payload IO on timeline listing, hierarchy walks, and void/follow resolution.
- Observation types are scoped per `register_mnemonic`; a `(register_mnemonic, observation_type)` pair is valid if and only if a `G2PObservationTypeDefinition` row exists for it — there is no separate allow-list table.
- The `source` field on an observation is validated against the Partner Management Service at application level; it is not a DB enum and does not reference the local `g2p_partners` table.
- `G2PObservationProcessingQueue` rows are created only when `enrichment_applicable` or `computation_applicable` is true for the observation's type. At enqueue, `enrichment_applicable = false` → `enrichment_status = NOT_APPLICABLE`; enrichment-only or computation-only combinations exist but the design notes an open item around `computation_applicable = false` not being explicitly handled.
- Beat always dispatches enrichment before computation on the same queue row; a row becomes computation-eligible only after enrichment reaches `COMPLETED` or `NOT_APPLICABLE`.
- `COMPUTATION_WORKER` resolves `geo_dimensions` itself from `internal_record_id`/`register_mnemonic`; adapters must never populate geo resolution — it is a worker-owned generic step applied uniformly regardless of `aggregate_type`.
- Adapter resolution uses naming convention only (`G2PObservationComputer{TitleCase(observation_type)}` in `openg2p_registry_extensions.observation_compute.services`); if the same `observation_type` string is used under two different `register_mnemonics` with different behaviour, this scheme resolves both to the same class — acknowledged as a known caveat with no current catalogue collision.
- Five initial observation types are defined (Section 5): `CROP_SOWING_EVENT` and `CROP_HARVEST_EVENT` under `IndividualLand`, `LIVESTOCK_HEALTH_EVENT` under `IndividualLivestock`, `HOUSEHOLD_FOOD_SECURITY_SURVEY` under `Household`, and `WEATHER_OBSERVATION` under `IndividualLand`. `CROP_HARVEST_EVENT` declares `follows_observation_type = CROP_SOWING_EVENT`.
- The unique key on `g2p_register_observation_aggregates` is `(internal_record_id, aggregate_type, period_key)`; `register_mnemonic` is not part of the key because `internal_record_id` values are platform-wide `uuid4`.
- APIs are exposed identically across `partner-api`, `staff-api`, and `bene-api`; all endpoints are `POST`, including fetch operations (prefixed `get_`). Caller-supplied envelope fields on `POST /record_observation` are `observation_type`, `internal_record_id`, `register_mnemonic`, `observed_at`, `latitude`/`longitude`, and optional relation fields; the server fills `observation_id`, `created_at`, `created_by`, `source`, `schema_version`.
- The mobile client's FOLLOWS-link step is fully generic: it reads `follows_observation_type` from the type definition at runtime; no client code is hardcoded per observation type pair.
- Offline sync uses batch `POST /record_observations`; the timeline badges sync status per observation.
- Aggregate history is append-only (`g2p_register_observation_aggregate_history`); only `COMPUTATION_WORKER` writes to aggregates — no API write path exists.

## Terminology introduced

- **Observation** — a captured field event tied to a register subject (`internal_record_id`/`register_mnemonic`), stored with structured envelope metadata and a type-validated JSONB payload.
- **Observation type** — a `(register_mnemonic, observation_type)` pair backed by a `G2PObservationTypeDefinition` row carrying a JSON Schema and processing flags.
- **Envelope** — the non-payload columns of `g2p_observations`: identity, classification, subject linkage, timing, provenance, location, and lifecycle.
- **`VOIDS`** — relation type meaning this observation replaces and supersedes another.
- **`FOLLOWS`** — relation type meaning this observation is the next lifecycle step after another (e.g. harvest follows sowing).
- **`ENRICHMENT_WORKER`** — Celery task that calls the per-type enricher adapter and writes `payload_enriched`.
- **`COMPUTATION_WORKER`** — Celery task that calls the per-type computation adapter and upserts aggregate rows.
- **`G2PObservationAdapterFactory`** — factory resolving enricher and computer implementations by naming convention off `observation_type`.
- **`ObservationAggregationResult`** — frozen dataclass returned by computation adapters; excludes `geo_dimensions` (worker-resolved).
- **`period_key`** — adapter-defined string label for the aggregate period (e.g. `2018_SUMMER_IRRIGATED`); format is not enforced by the platform.
- **`register_mnemonic`** — string identifier for the register/table type a subject belongs to (e.g. `IndividualLand`, `IndividualLivestock`, `Household`).
- **Open observation** — an `ACTIVE` observation not yet referenced by any other observation's `related_observation_id` with `relation_type = FOLLOWS`; the FOLLOWS-candidate query.

## Cross-references

- OpenG2P Registry core (`openg2p-registry-core`) — houses the interfaces, enums, models, and factory.
- OpenG2P Registry extensions (`openg2p-registry-extensions`) — target module for computation and enrichment adapter implementations.
- Partner Management Service (`partner_mgmt_api_url`) — used for runtime validation of `PARTNER_{partner_mnemonic}` source values.
- `G2PRegisterHierarchicalService` — used by `COMPUTATION_WORKER` to walk `master_register_id` chains (e.g. `IndividualLand` → `Individual`).
- Farmer Registry reporting views (`farmer-registry/docker/db-seed/reporting_views.sql`, `reporting.yaml`) — where `fr_rpt_observation_crop_performance` materialised view is defined.
- `G2PScoreComputeFactory` — cited as the existing pattern the adapter factory naming convention follows.
- `G2PAttribute`/`G2PAttributeValue` datasets (`core/.../models/g2p_attributes.py`) — reused for enumerated payload fields where equivalent datasets already exist.

## Notes for synthesis

- The document status is **Design / Pre-implementation** — none of these tables, workers, or APIs exist in code yet; confidence is high for the design intent but nothing can be verified against implementation.
- Open item acknowledged in Section 2.3: when `enrichment_applicable = true` but `computation_applicable = false`, the queue row's `computation_status` handling is unconfirmed — by symmetry it should be `NOT_APPLICABLE` but this is explicitly flagged as not yet confirmed.
- The adapter factory is keyed solely on `observation_type`, not on `(register_mnemonic, observation_type)`. The design acknowledges this breaks if the same `observation_type` name is ever reused across `register_mnemonics` with different behaviour, and suggests folding `register_mnemonic` into the class name as a future mitigation.
- The region-level rollup in Section 9 reads `g2p_observations` + `g2p_observations_payload` directly via a materialised view rather than querying `g2p_register_observation_aggregates` — the two aggregation paths (worker-computed farmer-level, view-computed region-level) are parallel and independent.
- Enumerated payload fields reference `G2PAttribute`/`G2PAttributeValue` where equivalent datasets exist, but the mechanism for keeping these in sync is not specified.
