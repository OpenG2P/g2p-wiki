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
  - fastapi
  - cloudevents
  - platform-services
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 6a70d73029f37d7b8d8982810ab6b5cda32b1867037fcc6a497c17af527591ff
source_urls:
  - 'https://docs.openg2p.org/latest/platform/platform-services/audit-manager'
---
## Origin

GitBook page at `gitbook/platform/platform-services/audit-manager/README.md` — the top-level README for the OpenG2P Audit Manager service.

## Summary

The Audit Manager is a centralised, structured audit-event service for the OpenG2P platform. It accepts CloudEvents 1.0-compliant HTTP POST requests from any OpenG2P service, buffers them through a Kafka topic (`openg2p.audit.events`, 12 partitions), and persists them via batched, idempotent inserts into a monthly-partitioned PostgreSQL table (`audit_events`) with a seven-year retention target. The ingest path returns HTTP 202 immediately, decoupling callers from Kafka and Postgres latency. Each replica runs both the ingest (FastAPI + asyncio.Queue + aiokafka producer) and the consumer side within the same process, coordinated via Kafka consumer groups. Bad messages are routed to a dead-letter queue (`openg2p.audit.dlq`). The service is built for horizontal scaling on Kubernetes and carries a stable 1.0.0 Helm chart release (2026-07-13); version 1.0.1 is explicitly marked stale.

## Key claims

- HTTP `202 Accepted` is returned as soon as an event lands in an in-process asyncio.Queue; Kafka and Postgres latency are hidden from callers.
- Every event follows the CNCF CloudEvents 1.0 envelope, allowing any language/service to emit by POSTing JSON.
- The Kafka topic is `openg2p.audit.events` with 12 partitions; events are keyed by subject.
- PostgreSQL `audit_events` table is range-partitioned by month; dropping a partition is near-instant, making long retention cheap.
- Stated retention target is seven years.
- At-least-once delivery with idempotent inserts (`ON CONFLICT DO NOTHING`) makes replays safe.
- The asyncio.Queue is bounded; overflow returns 503 — events are never silently dropped.
- Bad messages route to dead-letter topic `openg2p.audit.dlq`.
- Helm chart 1.0.0 (Docker image `openg2p/openg2p-audit-manager:1.0.0`, 2026-07-13) is the stable release; 1.0.1 is explicitly marked stale and must not be used.
- All dependencies use permissive open-source licenses (no GPL).
- Technology stack: Python 3.11+, FastAPI, Uvicorn, aiokafka, asyncpg, SQLAlchemy 2.x (async), Pydantic Settings, CloudEvents 1.0, Apache Kafka, PostgreSQL, Kubernetes + Helm.

## Terminology introduced

- **Audit Manager** — the OpenG2P service that is the authoritative record of who did what, when, and whether it succeeded across the stack; explicitly not a replacement for application logs.
- **`openg2p.audit.events`** — the Kafka topic used as durable buffer between ingest and persistence.
- **`openg2p.audit.dlq`** — the Kafka dead-letter queue for messages that fail processing.
- **`audit_events`** — the PostgreSQL table, range-partitioned by month, where events are persisted.
- **CloudEvents 1.0** — the CNCF event envelope standard used for every audit event.

## Cross-references

- OpenG2P Registry Staff Portal API (referenced as a concrete integration example, with a dedicated sub-section "Integration with Registry")
- Apache Kafka (message bus)
- PostgreSQL (persistence layer)
- FastAPI / Uvicorn (web framework and ASGI server)
- Kubernetes + Helm (deployment platform)
- CNCF CloudEvents 1.0 standard

## Notes for synthesis

- Sub-pages exist for Functional Specifications, API Reference, Technical Architecture, Deployment, Testing, and Registry integration — each carries significant additional detail not summarised here; synthesis should treat this README as an overview and pull from those pages for specifics.
- Version 1.0.1 is explicitly flagged stale ("do not use") while 1.0.0 is stable — worth surfacing if an entity page is written for Audit Manager to prevent operators from deploying the wrong image.
- The design choice to run both producer and consumer in the same process is architecturally notable; the Technical Architecture sub-page is cited as the place where alternative designs are explained.
