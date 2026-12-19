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
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 71b4ea9addbd59d7368e9c134c7cce267b34bf0b0b95f77e2d06c2aa7efbb0cf
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/audit-manager/functional-specifications
---
## Origin

GitBook page at `gitbook/platform/platform-services/audit-manager/functional-specifications.md`, part of the OpenG2P platform services documentation.

## Summary

This document specifies the full event schema used by Audit Manager, grounded in the CloudEvents v1.0 CNCF standard. Every audit event carries a canonical envelope (specversion, id, source, type, time, datacontenttype, data) plus an OpenG2P `data` block requiring actor, action, and outcome. The service flattens the CloudEvents input into a 15-column `audit_events` Postgres table, dropping constant fields (specversion, datacontenttype) and promoting frequently-queried fields to indexed columns while routing remaining attributes into a `details` JSONB column. PII must never appear in indexed fields; it belongs in `data.resource` or `data.changes` within `details`. Event types follow a reverse-DNS, immutable-shape convention (`org.openg2p.<domain>.<past_participle_verb>`), and schema evolution is handled by creating a new type rather than mutating an existing one.

## Key claims

- All OpenG2P audit events use CloudEvents v1.0 as the envelope; the `data` block is OpenG2P-specific.
- Three `data` sub-fields are always required: `actor` (who), `action` (verb), and `outcome` (`success | failure | denied`).
- The `audit_events` table has exactly 15 columns; `specversion` and `datacontenttype` are validated on ingest but not stored because they carry no forensic signal.
- `time` is stored as `occurred_at`; a server-assigned `ingested_at` column records insert time via Postgres `DEFAULT now()`.
- `traceparent` (W3C trace-context) is stored as `trace_id` with only the 16-byte trace id extracted.
- Both `subject` (CloudEvents envelope string) and `data.resource` (structured object) refer to the primary entity; `resource_type` and `resource_id` are flat indexed columns used by SQL queries; `subject` is used by event-bus tooling.
- Outcome mapping: 2xx → `success`; 401/403 → `denied` (+ `reason`); other 4xx/5xx → `failure` (+ `reason`).
- The `reason` field is promoted to a flat indexed column specifically to support fast queries on failure/denied outcomes.
- PII belongs in `data.resource` / `data.changes` (stored in `details` JSONB), never in `type`, `subject`, or `actor.id`.
- Event type strings are immutable once in production; to change the payload shape, create a new versioned type (e.g. `org.openg2p.beneficiary.updated.v2`).
- Idiomatic emit pattern is a FastAPI middleware that fires one event per HTTP call; hand-written emits are only needed for non-HTTP-driven events (e.g. scheduled jobs).
- Deduplication on replay uses `ON CONFLICT (id, occurred_at) DO NOTHING`.
- Keycloak login events are not automatically captured; three options are described: approximate from session_id in audit data, Keycloak's built-in event log, or a Keycloak Event Listener SPI posting to Audit Manager (planned future enhancement).
- Audit data is intentionally not exposed via a UI in this release; investigators query Postgres directly.

## Terminology introduced

- **CloudEvents v1.0** — CNCF graduated standard envelope used for all OpenG2P audit events.
- **`actor`** — the OpenG2P-specific `data` sub-field describing who triggered an event; shape includes `type`, `id`, `name`, `roles`, `ip`, `session_id`.
- **`action`** — canonical verb in `data` (e.g. `login`, `read`, `update`, `approve`).
- **`outcome`** — enum in `data`: `success | failure | denied`.
- **`resource`** — optional structured `data` sub-field for the primary object acted on; `type` and `id` map to flat DB columns.
- **`details`** — JSONB column in `audit_events` holding all event-type-specific extras, remaining actor/resource attributes, and any `changes` or `context` fields.
- **`occurred_at`** — DB column mapped from CloudEvents `time`; when the event happened as seen by the emitter.
- **`ingested_at`** — server-assigned DB column; set by Postgres `DEFAULT now()` at insert time.
- **`reason`** — flat indexed DB column for failure/denied outcomes; promoted from `data.reason`.
- **Keycloak Event Listener SPI** — planned Java integration to emit Keycloak login/logout/MFA events as CloudEvents into `audit_events`.

## Cross-references

- Audit Manager service (OpenG2P platform services)
- Keycloak (identity provider for actor authentication and session tracking)
- Agents Registry staff portal (example consumer referenced in FAQ)
- Master Data API (example service referenced in FAQ)
- Kafka (mentioned as a message replay scenario)
- Odoo (explicitly supported via HTTP POST to `/v1/auditmanager/events` with `queue_job` for async retry)
- FastAPI (reference implementation language for the emit pattern)

## Notes for synthesis

- The document states the `audit_events` table has "exactly 15 columns" but the mapping table counts 15 target columns (id, source, type, occurred_at, subject, trace_id, actor_type, actor_id, action, outcome, reason, resource_type, resource_id, details, ingested_at) — synthesis of the entity page should verify this count against migration files.
- The claim that audit data is not exposed via UI "in this release" suggests a future `audit-query` service is planned; this is a known gap worth tracking.
- Login event capture via Keycloak SPI is described as a "planned future enhancement" — not yet implemented; entity synthesis should flag this as aspirational rather than current capability.
- The document is explicit that audit records *what happened* (call-level), not *what changed* (data diffs); data-version tracking is described as a separate concern handled elsewhere — the "elsewhere" is not named and warrants a research queue entry.
