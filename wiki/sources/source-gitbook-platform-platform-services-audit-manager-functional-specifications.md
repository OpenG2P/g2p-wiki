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
  - platform-services
  - event-schema
  - pii
  - postgres
created: 2026-05-07T00:00:00.000Z
updated: 2026-05-07T00:00:00.000Z
confidence: high
source_hash: a5352d8a6029a7756f41003b8108f4af9c3adfa91016ac204311a6e220ce7999
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/audit-manager/functional-specifications
---
## Origin

GitBook page at `gitbook/platform/platform-services/audit-manager/functional-specifications.md`, covering the Audit Manager event schema, Postgres persistence mapping, emit patterns, naming conventions, and PII handling.

## Summary

The document specifies the Audit Manager service's complete technical contract. All audit events are framed as CloudEvents v1.0 envelopes with a canonical set of required envelope fields; the `data` block always carries three required sub-fields: `actor`, `action`, and `outcome`. The CloudEvents input is validated and then flattened into a 15-column `audit_events` Postgres table; two envelope fields (`specversion`, `datacontenttype`) are validated but dropped because they carry no forensic signal. The service is designed around a "one audit event per REST API call" model, with a defined outcome rule mapping HTTP status codes to `success`, `failure`, or `denied`. Event type names follow a lowercase reverse-DNS convention and are treated as immutable — schema evolution requires a new type, not in-place mutation. PII must stay in `data.resource` or `data.changes` and never in indexed fields; access to the `details` JSONB column should be restricted in production. Login events are explicitly out of scope for this service's middleware emit path; capturing them requires Keycloak's built-in event log or a planned Keycloak Event Listener SPI integration.

## Key claims

- All audit events follow **CloudEvents v1.0** (CNCF graduated standard); the envelope is canonical across all OpenG2P services.
- The `data` block always requires `actor`, `action`, and `outcome`; `outcome` is the enum `success | failure | denied`.
- The `audit_events` Postgres table has exactly **15 columns**; `specversion` and `datacontenttype` are validated but not persisted.
- `ingested_at` is the only column not derived from the CloudEvents input — set by Postgres `DEFAULT now()` at insert time.
- `time` maps to `occurred_at`; `traceparent` maps to `trace_id` (only the 16-byte trace id is extracted from the W3C header).
- **Outcome rule:** HTTP `2xx` → `success`; `401/403` → `denied` (+ `reason`); other `4xx/5xx` → `failure` (+ `reason`).
- `subject` (single string in the CloudEvents envelope) and `data.resource` (structured object) both reference the primary entity but serve different consumers: `subject` is for generic event-bus routing and filtering; `data.resource.type` and `.id` land in flat indexed columns used by forensic SQL queries.
- Event type naming: lowercase reverse-DNS, `org.openg2p.<domain>.<past_participle_verb>`; one type = one fixed `data` shape; evolution requires a new type (e.g. `.v2`), never in-place mutation.
- PII must never appear in `type`, `subject`, `actor.id` prefix, or any indexed field; it belongs in `data.resource` / `data.changes` where it can be redacted or encrypted per field.
- Access to the `details` JSONB column should be restricted in production because it may carry PII from `changes[]`.
- Inserts use `ON CONFLICT (id, occurred_at) DO NOTHING` — replay-safe deduplication.
- The service has **no UI query surface** in this release; investigators query Postgres directly. A separate read-only `audit-query` service is a planned future enhancement.
- The audit log captures **post-login API calls only**; login events are not emitted by service middleware — they require Keycloak's built-in event log or a planned Keycloak Event Listener SPI.
- Odoo integrates by making an HTTP POST to `/v1/auditmanager/events`, using Odoo's `queue_job` (OCA) for async retry.

## Terminology introduced

- **CloudEvents v1.0** — CNCF graduated standard used as the audit event envelope across all OpenG2P services.
- **`actor`** — structured object capturing who triggered an event; type values are `user`, `system`, `service`, `anonymous`.
- **`action`** — verb describing the operation; canonical set includes `created`, `updated`, `deleted`, `viewed`, `login`, `logout`, `login_failed`, `approved`, `rejected`, `reversed`, `enrolled`.
- **`outcome`** — enum: `success | failure | denied`; driven by HTTP response status code in the API-call pattern.
- **`resource`** — structured object representing the primary entity acted upon; `type` and `id` are indexed flat columns; extras flow into `details`.
- **`details`** — JSONB column storing event-type-specific extras (remaining actor fields, resource extras, `changes`, `context`).
- **`occurred_at`** — persisted timestamp derived from the CloudEvents `time` field.
- **`ingested_at`** — server-assigned insert timestamp; useful for "recent arrivals" queries distinct from `occurred_at`.
- **`traceparent` / `trace_id`** — W3C trace-context header; only the 16-byte trace id is extracted and stored.
- **`subject`** — CloudEvents envelope field (single string) pointing at the primary entity; used by generic event-bus tooling for routing and filtering.
- **Reverse-DNS event type** — naming convention `org.openg2p.<domain>.<past_participle_verb>`; treated as immutable in production.
- **Keycloak Event Listener SPI** — a planned Java extension that would subscribe to Keycloak LOGIN/LOGOUT events and forward them as CloudEvents to Audit Manager.
- **`queue_job` (OCA)** — Odoo Community Association async job queue; recommended for Odoo → Audit Manager HTTP calls.

## Cross-references

- Audit Manager (OpenG2P platform service — the service this spec defines)
- Keycloak (external IdP; owns login events; planned SPI integration)
- Odoo (referenced as an audit event emitter client)
- FastAPI (Python web framework shown in the idiomatic middleware example)
- Kafka (referenced in context of replay deduplication via `ON CONFLICT`)
- Postgres (`audit_events` table is the audit store)
- CloudEvents (CNCF standard, not an OpenG2P component)
- W3C Trace Context (standard for `traceparent` field)

## Notes for synthesis

- The `audit_events` table structure (15 columns) is described in prose here; the entity page for Audit Manager should check whether a migration file exists in the repo and point there rather than re-enumerate columns.
- The architectural distinction between `subject` (envelope, routing) and `data.resource` (indexed DB columns, forensic queries) is non-obvious and worth surfacing in the entity page.
- Login event coverage is explicitly a gap: the current middleware-only emit pattern misses authentication events. The Keycloak Event Listener SPI is a planned but unimplemented enhancement — the entity page should flag this as an open capability boundary.
- No retention, archival, or deletion policy is mentioned anywhere in this document; this is a notable gap for a forensic audit store.
- The service deliberately does not log audit payloads to its own operational logs to avoid duplicating the audit store into the regular log pipeline — worth noting in the entity's rationale section.
- The planned `audit-query` service (separate auth boundary for UI access) is mentioned but has no spec or timeline here.
