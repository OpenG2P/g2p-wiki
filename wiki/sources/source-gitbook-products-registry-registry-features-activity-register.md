---
title: Activity Register — Registry Feature
type: source
slug: source-gitbook-products-registry-registry-features-activity-register
sources:
  - gitbook/products/registry/registry/features/activity-register.md
related: []
tags:
  - registry
  - activity-register
  - append-only
  - crop-sown-registry
  - odk
  - partner-api
  - consent
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 79ec4e4c9a6d2b096252132162b8f003a00839edb545feff749193b20557ff21
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/features/activity-register
---
## Origin

GitBook documentation page at `gitbook/products/registry/registry/features/activity-register.md`, part of the OpenG2P Registry product documentation under Features.

## Summary

Activity registers are an append-only platform feature any registry can enable, designed to record discrete events (visits, sowings, attendances) rather than maintain a mutable subject record. Unlike standard registers — which hold current truth about a subject and are edited via change requests — activity registers grow by appending new rows; corrections are achieved by superseding or voiding prior activities, never by editing them. Current state is derived as a projection (one row per context, recomputed in the same transaction as each write), and aggregates are computed in the background from that projection. Activities are submitted via the staff portal, a Partner API, or pulled from ODK Central form submissions. Access by partners is mediated by consent enforcement and data-scope filters.

## Key claims

- A registry can hold both a standard register and an activity register simultaneously; activities can reference records in the same registry.
- Activity rows are immutable: the database rejects deletes and edits; corrections work through superseding (new row replaces old) or voiding (old row marked did not happen), each requiring a reason.
- Current state (a context-scoped projection) is updated in the same database transaction as each activity write, so it is never stale; aggregates are computed asynchronously by a background worker within ~20 seconds.
- Activity types are configured with: JSON Schema payload validation, schema versioning, reference rules (strict/lenient/off), repeatability, uniqueness fields, prior-type ordering, due rules, date constraints, verification requirements, and participant roles.
- Contexts are keyed derivations of the activity (e.g. "this plot, this season, this crop") and can be open or closed; writes to a closed context are rejected; each close/reopen is audited.
- Aggregates can be marked final when their period closes, making them reliable for payment or official statistics; they revert to provisional if the period is reopened.
- ODK Central pull runs every five minutes via a Celery worker; each ODK instance ID is the idempotency key; failed submissions are held in `g2p_activity_odk_failures` and retried without blocking others.
- Partners access activities, current state, or aggregates through partner search; consent enforcement filters to data scopes named `<Register>.activity|context|aggregate.<field>`.
- A partner listed by the registry operator can fetch aggregates for all subjects (e.g. for bulk payment) without per-person consent.
- Governance permissions are five discrete strings: `activity:view`, `activity:create`, `activity:correct`, `activity:verify`, `activity:configure`.
- Features not yet built: activity type management via API, file import, agent portal entry, failed ODK submission review, bulk export and archiving.

## Terminology introduced

- **Activity register** — an append-only event log attached to a registry, contrasted with a standard register (mutable subject record).
- **Context** — a derived grouping key for activities (e.g. one plot in one season); carries open/closed status and a current-state projection.
- **Current state** — a per-context projection row recomputed synchronously with each write; not the same as an aggregate.
- **Aggregate** — an asynchronously computed value per subject per period; can be marked final when a period closes.
- **Indicators** — cross-subject statistics derived on demand from current state; not shared with partners.
- **Supersede** — a correction model: a new activity replaces an old one, leaving the old row marked superseded.
- **Void** — marks an activity as having not happened; the row remains.
- **Idempotency key** — a caller-supplied key preventing duplicate activity creation (ODK instance ID used for ODK pull).
- **Due rule** — per-type configuration for when an activity falls due after a prior type, feeding the staff work list.
- **Schema version** — integer incremented when an activity type's JSON Schema changes; each activity record stores the version it was validated against.
- **Closed period** — a date-range lock preventing writes, corrections, and verification changes within that range.

## Cross-references

- Crop Sown Registry — the named production example of an activity register.
- Activity register design page (`registry/design/activity-register.md`) — holds technical detail on Partner API envelopes, sharing through partner search, and unbuilt items.
- ODK Central — external form-submission platform; pulled by the registry Celery worker.
- Registry Connector (`<release>-connector`) — separate component that reads ODK Central but writes entity records via partner API `ingest_data`; does not write activities yet.
- Consent-Aware Data Sharing feature page — governs partner access to activity data.
- Data scopes design page (`registry/design/data-scopes.md`) — defines the `<Register>.activity|context|aggregate.<field>` scope strings.
- Verification and Correction (Proposal) — a proposed unified verification model for both register kinds.
- Activity Register UI Configuration (Proposal) — proposed staff UI configurability per register.

## Notes for synthesis

- The distinction between current state (synchronous, per-context projection) and aggregates (asynchronous, per-subject-per-period) is architecturally significant and easy to conflate; entity pages covering the registry should preserve this distinction.
- The ODK pull integration is noted as "on in every install" and not surfaced in the Rancher configuration form; operators must set a YAML env var to disable it — this is a hidden default worth flagging in deployment guidance.
- The statement that "the database rejects deletes and edits" implies a database-level constraint (trigger or row-security policy), not just application-layer enforcement; the design page would be the place to verify this.
- The five-minute ODK poll interval and twenty-second aggregate worker interval are stated as defaults, not locked values; synthesis passes for deployment or operations pages should note they are configurable.
