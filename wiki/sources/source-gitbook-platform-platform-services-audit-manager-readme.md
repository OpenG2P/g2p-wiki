---
title: Audit Manager README
type: source
slug: source-gitbook-platform-platform-services-audit-manager-readme
sources:
  - gitbook/platform/platform-services/audit-manager/README.md
related: []
tags:
  - audit
  - kafka
  - postgresql
  - cloudevents
  - platform-services
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 6ac2aa5fa4c4bb42ddf516880b1a97ad21d6a2ad60db730c175d8d74f4e4ba37
source_urls:
  - https://docs.openg2p.org/platform/platform-services/audit-manager
---
## Origin

GitBook page at `platform/platform-services/audit-manager/README.md` in the OpenG2P documentation repo, covering the Audit Manager service overview, architecture, technology stack, and documentation index.

## Summary

The Audit Manager is OpenG2P's centralised audit-event service — the authoritative record of who did what, when, and with what result across the entire platform. It is intentionally distinct from application logs: its events are few, structured, long-lived, and forensic-grade. Callers POST events to a FastAPI ingest layer that returns `202 Accepted` immediately; events are buffered through an in-process asyncio queue, forwarded to a Kafka topic (`openg2p.audit.events`, 12 partitions), consumed by the same process, and persisted to a range-partitioned PostgreSQL table (`audit_events`, monthly partitions, 7-year retention). The design guarantees at-least-once delivery with idempotent inserts (ON CONFLICT DO NOTHING), so replays are safe. All components use permissive open-source licences; no copyleft dependencies.

## Key claims

- Returns HTTP `202 Accepted` immediately; Kafka and Postgres latency are fully hidden from callers.
- Every event follows the CNCF CloudEvents 1.0 envelope, allowing any language to emit by POSTing JSON.
- Each replica runs both ingest and consumer; horizontal scaling is coordinated via Kafka consumer groups — no separate worker tier.
- If Kafka or Postgres is unavailable, callers still get `202`; events pile up in Kafka's durable log and drain when downstream recovers.
- On pod shutdown (scale-down, upgrade, node drain), the pod refuses new events, flushes its in-process queue to Kafka, and commits consumed offsets before exiting — no in-flight events are lost.
- `audit_events` is range-partitioned by month; retiring old data is instant (drop partition).
- Bad messages that cannot be processed are routed to a dead-letter queue (`openg2p.audit.dlq`), not silently dropped.
- In-process asyncio queue is bounded — overflow returns `503`, never a silent drop.
- Version 1.0.1 is explicitly stale and should not be used.
- Source code is at https://github.com/OpenG2P/audit-manager.

## Terminology introduced

- **Audit Manager** — the OpenG2P service that is the authoritative record of platform-wide actions; distinct from application/operational logs.
- **CloudEvents 1.0** — CNCF envelope standard used for every audit event emitted to or stored by the service.
- **openg2p.audit.events** — the Kafka topic (12 partitions) used as the durable ingest buffer.
- **openg2p.audit.dlq** — the Kafka dead-letter queue for messages that cannot be processed.
- **audit_events** — the PostgreSQL table that holds persisted audit events, range-partitioned by month.
- **at-least-once delivery** — the delivery guarantee: events may be replayed; idempotent inserts prevent duplicates.

## Cross-references

- Registry Staff Portal API (referenced as the reference integration for Audit Manager emitters)
- OpenG2P Helm & Docker Versioning Strategy and CI (governs chart and image versioning)
- Kafka (Apache Kafka as message bus)
- PostgreSQL (persistence layer)
- FastAPI / Uvicorn (web framework and ASGI server)
- Kubernetes + Helm (deployment platform)

## Notes for synthesis

The README explicitly states this service is not a replacement for application logs — synthesis passes should capture that distinction when writing concept or entity pages about observability or audit. The seven-year retention figure is stated without citing a legal or regulatory source; flag as medium confidence if surfaced in an entity page. Sub-pages (Functional Specifications, API Reference, Technical Architecture, Deployment, Testing, Integration with Registry) each have a dedicated GitBook page and should be ingested as separate sources for deeper coverage.

## Links in the source

- [https://github.com/OpenG2P/audit-manager](https://github.com/OpenG2P/audit-manager)
