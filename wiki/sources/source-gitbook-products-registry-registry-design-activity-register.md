---
title: Activity Register Design
type: source
slug: source-gitbook-products-registry-registry-design-activity-register
sources:
  - gitbook/products/registry/registry/design/activity-register.md
related: []
tags:
  - registry
  - activity-register
  - design
  - write-path
  - background-processing
  - partner-api
  - odk
  - aggregates
  - outbox
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 148aabeaef7553e73d6837c73dd9430b35134587ea2019575c531913e794e2c1
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/activity-register
---
## Origin

GitBook page at `gitbook/products/registry/registry/design/activity-register.md`, part of the OpenG2P Registry product documentation under the design section.

## Summary

An activity register is a `g2p_register_definitions` row with `register_purpose = ACTIVITY`. Extensions provide per-register activity tables (range-partitioned by year) and optional current-state projection tables; the platform provides shared infrastructure tables, the transactional write path, a Celery-based background worker, and staff and partner APIs. The write path is fully transactional: it performs idempotency checks, payload validation against a JSON Schema, reference rule checks, context locking, business rule evaluation, and an outbox write in one database transaction. Background workers process outbox events asynchronously to publish, enrich, aggregate, and trigger hooks — no event is lost because the outbox row is committed with the activity. Aggregates become "final" only when a full period lock is active, all outbox events for that period have been processed, and the aggregate value was last changed before the lock was taken.

## Key claims

- An activity register is identified by `register_purpose = ACTIVITY` in `g2p_register_definitions`; it cannot be created from the UI, renamed, or deleted while it holds data.
- The activity table is range-partitioned by `occurred_at`, one partition per year; `G2PActivityPartitionService` manages partitions idempotently and adds an immutability trigger (DELETE and most UPDATEs are rejected).
- The write path runs in one transaction: duplicate check → payload enrichment and validation → reference rule checks → context acquire-with-lock → business rules → location → insert activity + idempotency key + participants + recompute current state + write outbox row.
- Corrections (supersede/void) and verification (verify/reject) are allowed only on `ACTIVE` activities, refused inside a closed period, and each recomputes the current state and writes an outbox event; `context_fields` cannot change on a supersede.
- The outbox worker (`activity_outbox_worker`) claims batches with `SKIP LOCKED` so multiple workers can run; each event is processed in its own savepoint (publish → enrich → aggregate → hook), failed events are retried up to `activity_outbox_max_attempts` times, and every step must be idempotent.
- An aggregate becomes final when its type is listed in `final_on_period_lock`, the period has an active lock covering all activity types, its value was last changed before the lock, and no outbox event for that period is pending or failed; reopening the lock makes it provisional again.
- ODK Central pull maps form submissions to activities via a JSON `mapping` descriptor; ODK instance IDs serve as `source_record_id` and form the idempotency key so a repeated page read adds nothing.
- DCI partner search on an activity register returns one of three record kinds based on `reg_record_type`: current activities, context current state, or aggregates — each shaped by configurable Jinja output templates.
- Bulk aggregate searches (no consented subject) are gated behind an explicit `dci_bulk_aggregate_partners` allowlist; any other subjectless search is refused.
- Activity type management (create, change types, indicators, ODK form mappings) is not available via any API — these come only from seed data.
- Five background tasks run on Celery beat: outbox worker (default 20 s), reconcile worker (1 day), partition worker (1 day), ODK pull worker (300 s), and sample data worker (120 s).
- The `IMPORT_FILE` and `AGENT_PORTAL` channels exist in the data model but nothing currently writes them.
- A `belongs_to` reference rule mismatch (a field belonging to a different record) is rejected or warned depending on `mode`; `temporary_prefix` values are accepted with a warning and recorded for later resolution.
- Indicators are computed on demand from the current-state table; they apply the requesting user's data policy and are intentionally scoped to day-to-day staff work — trend analysis belongs in Superset.
- The `/partner/ingest_data` record ingestion pipeline explicitly refuses activity registers.

## Terminology introduced

- **Activity register** — a register whose `register_purpose` is `ACTIVITY`; stores append-only event records about subjects rather than mutable registration records.
- **Activity table** (`G2PActivity<Mnemonic>`) — per-register, year-partitioned table holding individual activity rows; subclassed by extensions to add typed promoted columns.
- **Current-state table / projection table** (`G2PActivityProjection<Mnemonic>`) — per-register table with one row per context, recomputed from all `ACTIVE` non-rejected activities; optional extension subclass.
- **Context** — a grouping unit for activities about one subject (e.g. a crop season); has lifecycle `OPEN`/`CLOSED` and can be replaced by a successor context.
- **Outbox** (`g2p_activity_outbox`) — transactional outbox table; events committed with the activity and processed asynchronously by the worker.
- **Aggregate** — a computed summary value (sum, count, avg, etc.) per register × subject × aggregate type × period, stored in `g2p_activity_aggregates` with history in `g2p_activity_aggregate_history`.
- **Final aggregate** — an aggregate whose period is fully locked, all relevant outbox events processed, and computed value guaranteed not to change unless the lock is reopened.
- **Period lock** (`g2p_activity_period_locks`) — a closed date range per register (optionally per type) that blocks new activity writes in that range and enables aggregate finalisation.
- **Idempotency key** (`g2p_activity_idempotency_keys`) — a per-activity dedup key stored separately from the partitioned table to allow cross-partition uniqueness enforcement.
- **Reference rule** — a rule on an activity type that validates payload fields against ATTRIBUTE, GEO, LOCAL_RECORD, or EXTERNAL sources, with STRICT/LENIENT/NONE modes.
- **Temporary reference** — an offline-created ID with a configured prefix; accepted with a warning and recorded in `g2p_activity_temporary_references` for later staff resolution.
- **Domain service** (`G2PActivityDomainService<Mnemonic>`) — extension class providing named hooks (build_context, enrich_payload, validate, project, aggregate, etc.) that override platform defaults.
- **Mnemonic** — the short identifier for a register; also serves as the suffix for all extension class names and the filename for the config file.
- **channel** — the source of an activity write: `STAFF_PORTAL`, `AGENT_PORTAL`, `PARTNER`, `ODK`, `IMPORT_FILE`, `SYSTEM`.
- **Promoted column** — a typed column in the activity table that mirrors a payload field, making it addressable in searches, data policies, indicators, and data scopes.
- **Bulk aggregate search** — a DCI aggregate search without a consented subject, available only to explicitly allowlisted partners.

## Cross-references

- Registry platform (platform layer providing shared tables, write path, background worker, APIs, and staff portal pages)
- Partner Management (JWS signature verification for partner API calls)
- ODK Central (external form-submission system; pull integration via OData API)
- DCI search (partner search protocol used for sharing activity data; expression query syntax and consent enforcement)
- Data Scopes (consent enforcement mechanism filtering activity, context, and aggregate records by scope)
- Master Data (provides geography levels and attribute lists for reference rules)
- Observations design (earlier design document describing the same concept under a different name; activity registers are the platform implementation)
- Activity Register features page (companion page explaining what an activity register is and when to use one)
- Partner APIs documentation (DCI envelope format for `append_activities` and `correct_activities`)
- Activity Register UI Configuration Proposal (future work for per-register staff portal configuration)
- Superset (recommended tool for trends, cross-region comparisons, and management reports — explicitly not indicators)
- Helm (deployment mechanism; `dbSeed.optionalSeeds` value enables optional register seeds; a Helm hook Job loads sample data)
- Celery (background task scheduling and execution framework)
- JSON Logic (rule evaluation language used for plausibility rules in the configuration file)

## Notes for synthesis

- The **"Not built"** section is authoritative about intentional gaps and should be captured in the entity page as known limitations: no API for type/indicator management, no agent portal or file import writes, no bulk export, no calendar periods from the platform, no per-type processing switches, no GPS standard fields, no beneficiary API.
- The **relation to Observations design** section provides a precise diff between the design intent and the current implementation; the entity page should cross-reference both and document what is still missing.
- The `IMPORT_FILE` and `AGENT_PORTAL` channels exist in the schema but are dead code — a future synthesis pass should check whether downstream code references them and flag accordingly.
- Configuration is fragmented across four sources (extension classes, seed data, JSON config file per mnemonic, environment variables); the entity page should characterise this split rather than enumerate every setting.
- The document references several sibling design pages (`dci-search.md`, `data-scopes.md`, `partner-apis.md`, `observations-design.md`, `activity-register.md` features page) that have not yet been ingested; the entity page for the registry activity subsystem will be incomplete until they are.
- The staff API uses `POST /activity/<action>` RPC-style naming, consistent with the broader registry staff API pattern; this is worth noting in the entity page as a surface characterisation.
- Aggregate finalisation logic is subtle: a lock covering *all* activity types is required; a lock for one type never finalises. This is a non-obvious invariant worth preserving explicitly.
