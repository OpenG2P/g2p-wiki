---
title: 'Audit Manager: Functional Specifications'
type: source
slug: >-
  source-gitbook-platform-platform-services-audit-manager-functional-specifications
sources:
  - >-
    gitbook/platform/platform-services/audit-manager/functional-specifications.md
related: []
tags:
  - audit
  - cloudevents
  - event-schema
  - pii
  - postgres
  - platform-services
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: a5352d8a6029a7756f41003b8108f4af9c3adfa91016ac204311a6e220ce7999
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/audit-manager/functional-specifications
---
## Origin

GitBook documentation page at `gitbook/platform/platform-services/audit-manager/functional-specifications.md`, covering the Audit Manager's event schema, Postgres persistence mapping, emit conventions, naming rules, and PII handling.

## Summary

The Audit Manager uses CloudEvents v1.0 as its canonical event envelope across all OpenG2P services. Every event carries a mandatory `data` block with three required fields — `actor`, `action`, and `outcome` — forming a "who did what, and did it work" triple. The service validates incoming events and persists a flat 15-column row in a Postgres `audit_events` table, dropping two envelope fields (`specversion`, `datacontenttype`) that carry no forensic signal and promoting selected nested fields into indexed columns for query performance. The primary integration pattern is one audit event per HTTP handler call, emittable from FastAPI middleware with a single call. Event type strings follow a lowercase reverse-DNS convention (`org.openg2p.<domain>.<past_participle_verb>`) and are treated as immutable schemas — evolution requires a new versioned type. PII must never appear in indexed fields; it belongs inside `data.resource` or `data.changes` within the `details` JSONB column, which carries access restrictions in production.

## Key claims

- All events follow **CloudEvents v1.0** (CNCF graduated standard); the envelope is canonical across all OpenG2P services.
- The required `data` block fields are `actor` (who), `action` (verb), and `outcome` (`success` | `failure` | `denied`).
- `actor.type` can be `user`, `system`, `service`, or `anonymous`.
- The `audit_events` table has exactly **15 columns**; `specversion` and `datacontenttype` are validated but not stored.
- `occurred_at` maps from `time`; `ingested_at` is server-assigned via `DEFAULT now()` and is distinct from `occurred_at` for "recent arrivals" queries.
- Only `actor.type` and `actor.id` are promoted to flat indexed columns; remaining actor fields (`name`, `roles`, `ip`, `session_id`) are stored under `details.actor.*`.
- `subject` (CloudEvents string) and `data.resource` (structured object) both reference the primary entity but serve different consumers: `subject` is for event-bus routing; `data.resource.type`/`id` land in indexed DB columns used by forensic SQL.
- Outcome is derived from HTTP status: `2xx` → `success`, `401/403` → `denied`, other `4xx/5xx` → `failure`; `reason` is required on denied/failure.
- `data.changes` (field diffs) is explicitly **out of scope** for audit events — data-version tracking lives elsewhere; audit records only that a call happened.
- Event type strings are immutable once in production; evolution requires a new versioned type (e.g. `org.openg2p.beneficiary.updated.v2`).
- Duplicate events on replay are silently absorbed via `ON CONFLICT (id, occurred_at) DO NOTHING`.
- Keycloak login events are **not** captured by this service's middleware path; three approaches are documented for login data, ranging from session-id approximation to a future Keycloak Event Listener SPI.
- Audit data is intentionally not exposed via a UI in this release; investigators query Postgres directly.
- Odoo integration uses HTTP POST to `/v1/auditmanager/events`, with `queue_job` (OCA) recommended for async/retry.

## Terminology introduced

- **CloudEvents v1.0** — the CNCF event envelope standard used as the wire format for all audit events.
- **`actor`** — the structured object identifying who triggered an event (`type`, `id`, `name`, `roles`, `ip`, `session_id`).
- **`action`** — the verb field in `data`; canonical values include `created`, `updated`, `deleted`, `viewed`, `login`, `logout`, `login_failed`, `approved`, `rejected`, `reversed`, `enrolled`.
- **`outcome`** — the enum in `data`; values `success`, `failure`, `denied`.
- **`subject`** — optional CloudEvents envelope field (string) naming the primary object, used for event-bus routing.
- **`data.resource`** — structured `{ type, id, ...extras }` object whose `type` and `id` are indexed as flat DB columns.
- **`details`** — the JSONB column that stores all non-promoted fields from `data` (actor extras, resource extras, changes, context); access-restricted in production due to potential PII.
- **`ingested_at`** — server-assigned `DEFAULT now()` timestamp distinct from the emitter-supplied `occurred_at`.
- **`traceparent`** / **`trace_id`** — W3C trace-context header; only the 16-byte trace id is extracted and stored.
- **ULID / UUIDv7** — recommended formats for the event `id` field (dedup key).

## Cross-references

- Audit Manager service (platform service that owns the `audit_events` table and the ingest endpoint)
- Keycloak (IdP whose login events are not natively captured; requires separate SPI for full login audit)
- FastAPI middleware pattern (idiomatic emit approach for Python services)
- Kafka / DLQ (replay / dead-letter handling referenced in FAQ)
- Odoo integration via `queue_job` (OCA)
- W3C Trace Context / `traceparent` header
- OpenG2P IAM / RBAC (roles carried in `actor.roles`, permission checks driving `denied` outcome)

## Notes for synthesis

- The audit_events schema (15 columns, field mappings) is precisely specified here and should be surfaced in any entity page for the Audit Manager rather than duplicated — point at this source.
- The distinction between `subject` (routing) and `data.resource` (forensic queries) is a non-obvious design decision worth capturing in the entity page rationale.
- Keycloak login capture is explicitly a **future enhancement** (Keycloak Event Listener SPI); any entity page should flag this gap rather than implying login events are fully audited today.
- The explicit statement that `data.changes` / field diffs are out of scope for audit (tracked separately) means a synthesis pass should not conflate the Audit Manager with a change-data-capture or event-sourcing system.
- PII handling rules are load-bearing operational constraints and should propagate to any concept page on PII or data governance.
