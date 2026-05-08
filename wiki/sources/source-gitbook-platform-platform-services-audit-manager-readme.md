---
title: Audit Manager — README
type: source
slug: source-gitbook-platform-platform-services-audit-manager-readme
sources:
  - gitbook/platform/platform-services/audit-manager/README.md
related:
  - concept-openg2p-stack
tags:
  - audit
  - kafka
  - postgresql
  - fastapi
  - cloudEvents
  - platform-services
created: 2026-05-07T00:00:00.000Z
updated: 2026-05-07T00:00:00.000Z
confidence: high
source_hash: d66c0f6bc2ed0094e09cdbc16583dfd2b5fac166dce1e779011279afe41e6b90
source_urls:
  - 'https://docs.openg2p.org/latest/platform/platform-services/audit-manager'
---
## Origin

GitBook page at `gitbook/platform/platform-services/audit-manager/README.md` — the top-level overview of the OpenG2P Audit Manager platform service.

## Summary

The Audit Manager is a centralised, structured audit-event service for the OpenG2P stack. It accepts HTTP POST events from any service, queues them in-process, forwards them through Kafka, and persists them to a monthly-partitioned PostgreSQL table designed for 7-year retention. Callers always receive HTTP 202 immediately, fully decoupling ingest latency from Kafka and Postgres performance. It is built with FastAPI and aiokafka, follows the CNCF CloudEvents 1.0 envelope standard, and is designed for horizontal scaling on Kubernetes. Bad messages are routed to a dead-letter queue (`openg2p.audit.dlq`) rather than silently dropped.

## Key claims

- The Audit Manager is the authoritative record of who did what, when, and whether it succeeded across OpenG2P — covering logins, permission checks, beneficiary updates, payment approvals, admin actions, and system reversals.
- It is explicitly NOT a replacement for application logs; its audits are "few, structured, long-lived, and authoritative."
- Ingest endpoint is `POST /v1/auditmanager/events`; returns `202 Accepted` immediately via an in-process `asyncio.Queue` — Kafka and Postgres latency are fully hidden from callers.
- If the in-process queue overflows, the service returns `503` — it never silently drops events.
- Events conform to the CNCF CloudEvents 1.0 envelope; any service in any language can emit by POSTing JSON.
- The Kafka topic is `openg2p.audit.events` with 12 partitions; events are keyed by subject.
- PostgreSQL `audit_events` table is range-partitioned by month with a 7-year retention target; dropping old partitions is near-instant.
- Inserts use `ON CONFLICT DO NOTHING` for idempotency — at-least-once delivery with safe replays and no duplicate rows.
- Every replica runs both ingest and consumer in the same process, coordinated via Kafka consumer groups.
- All components use permissive open-source licenses (no GPL).
- Currently at version `0.0.0-develop` (active development); Helm chart and Docker image both target the `develop` branch.

## Terminology introduced

- **Audit Manager** — the OpenG2P platform service responsible for collecting, buffering, and persisting structured audit events.
- **CloudEvents 1.0** — the CNCF event envelope standard used for all audit event payloads.
- **openg2p.audit.events** — the Kafka topic used to buffer audit events (12 partitions).
- **openg2p.audit.dlq** — the Kafka dead-letter queue for malformed or unprocessable audit events.
- **audit_events** — the PostgreSQL table (monthly range-partitioned) where events are persisted.
- **at-least-once delivery** — the delivery guarantee: events may be replayed but idempotent inserts prevent duplicates.

## Cross-references

- OpenG2P Registry Staff Portal API (referenced as the primary integration example in the "Integration with Registry" sub-section)
- Apache Kafka (message bus)
- PostgreSQL (persistent store)
- FastAPI / Uvicorn / aiokafka / asyncpg / SQLAlchemy 2.x / Pydantic Settings (technology stack)
- Kubernetes + Helm (deployment target)
- CNCF CloudEvents 1.0 (event envelope standard)

## Notes for synthesis

- Sub-pages exist for functional specifications, API reference, technical architecture, deployment, testing, and Registry integration — each covers a distinct layer; entity synthesis should pull from those pages for detail rather than this README.
- The Helm chart version is `0.0.0-develop`, indicating this service is not yet production-released; confidence in stability claims should be treated as medium until a stable release is tagged.
- The architecture diagram embedded in the source is a text-art ASCII diagram — the data flow is: caller → FastAPI ingest → asyncio.Queue → Kafka producer → Kafka topic → Kafka consumer → batched PostgreSQL insert. This pipeline is all within a single horizontally-scaled service.
