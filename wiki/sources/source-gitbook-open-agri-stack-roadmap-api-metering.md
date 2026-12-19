---
title: 'OpenAgriStack Roadmap: API Metering and Billing'
type: source
slug: source-gitbook-open-agri-stack-roadmap-api-metering
sources:
  - gitbook/open-agri-stack/roadmap/api-metering.md
related: []
tags:
  - agri-stack
  - metering
  - billing
  - roadmap
  - api-gateway
  - composite
  - proposal
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: medium
source_hash: 2b126ad7affb644e7237fa65ca22d29658ae5823ad98b8bb4aef9df7d6d1d1c3
source_urls:
  - 'https://docs.openg2p.org/latest/open-agri-stack/roadmap/api-metering'
---
## Origin

GitBook page at `gitbook/open-agri-stack/roadmap/api-metering.md`, part of the OpenAgriStack roadmap section, targeted at the planned 1.2.0 release.

## Summary

This document is an unbuilt proposal for per-call billing of partners (banks, insurers, agritechs) who consume the OpenAgriStack Composite. It explains why the existing Audit Manager events and Composite call log are both unfit for billing — the former drops events under load, the latter expires after 90 days — and lays out a metering design using an outbox pattern, a durable queue (Kafka or NATS JetStream), OpenMeter with ClickHouse for aggregation, and Lago for price plans and invoicing. The design separates counting, pricing, and invoicing to allow re-pricing without touching usage counts, and adds a daily reconciliation job against Audit Manager records. Three implementation phases are proposed: manual billing via PostgreSQL summaries, then OpenMeter-based quotas and a partner usage API, then full Lago billing with revenue-share reporting for departments.

## Key claims

- The Exchange currently enforces rate limits on partners but does not count calls for charging; metering is explicitly not yet built as of the proposal date.
- Audit Manager events are fire-and-forget and are dropped when 1,000 events are queued — an audit event loss is an unbilled call that cannot be proven.
- The Composite call log is authoritative (one row per request) but expires after 90 days (`activity_retention_days`) and records no billable-unit semantics.
- Metering should be emitted at the Composite layer, not the Istio gateway, because only the Composite knows partner identity, use case, and whether the response was usable.
- The usage event must be written in the same database transaction as the call log entry (outbox pattern) to guarantee no loss; the event `id` equals the request ID, making re-sends idempotent.
- Quota enforcement and billing should read the same meter so a partner's allowed and charged quantities never diverge.
- Revenue sharing with data-providing departments (by registry answer frequency) is a stated goal of the billing design.
- Billable scope is unresolved: whether partial responses, repeated queries for the same farmer, and per-registry pricing are billable is listed as an open question.

## Terminology introduced

- **Metering** — counting partner calls for charging and quota purposes, explicitly distinguished from rate limiting (which blocks calls but keeps no record).
- **Usage outbox** — a PostgreSQL table in the Composite's database written in the same transaction as the call, relayed to a queue; ensures no event is lost even if the queue is unavailable.
- **Usage event** — a CloudEvents-format record (one per partner request, no personal data) carrying partner subject, use case, outcome, billable flag, units, and per-source status.
- **Meter** — an aggregated usage count per partner, use case, and registry (hourly/daily/monthly), produced by OpenMeter from the usage event stream.
- **Reconciliation job** — a scheduled process comparing usage meter counts against Audit Manager events per partner per day, reporting any difference.
- **Revenue sharing** — the departments providing registry data may receive a portion of the Exchange's billing revenue proportional to how often their registry answered.

## Cross-references

- Composite (OpenAgriStack) — the service that emits usage events and owns the outbox table
- Audit Manager (OpenG2P platform services) — existing audit pipeline that metering reconciles against
- Partner Management (OpenG2P platform services) — stores partner IDs; price plan assignment is part of partner onboarding
- Partner Consent Portal — where partners view their usage page and monthly statement
- OpenMeter — proposed open-source metering component (Kafka + ClickHouse)
- Lago / Kill Bill — proposed open-source billing components for price plans and invoicing
- Apache Kafka / NATS JetStream — proposed queue options (Kafka already present in commons base chart)
- Redis (commons) — proposed quota store, reusing existing rate-limit buckets
- Apache Superset (commons) — proposed dashboarding layer on ClickHouse for departments and Exchange operators

## Notes for synthesis

- The entire document is explicitly a proposal for OpenAgriStack 1.2.0; confidence is set medium because the design is detailed but nothing is built. Any entity page for the Composite or for OpenAgriStack should note that metering/billing is roadmap, not current capability.
- Several billable-unit decisions remain open (partial responses, repeated queries, per-registry pricing, who sets prices). These are suitable candidates for the research queue.
- The 90-day call log retention figure (`activity_retention_days`) is a concrete operational parameter surfaced here but not defined here — synthesis should check if the Composite entity or deployment documentation carries this value.
- The design assumes Kafka is already available as an option in the commons base chart; this claim should be cross-checked against the commons/infrastructure entity when written.
