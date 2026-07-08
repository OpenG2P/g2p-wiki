---
title: Audit Manager — README (GitBook)
type: source
slug: source-gitbook-platform-platform-services-audit-manager-readme
sources:
  - gitbook/platform/platform-services/audit-manager/README.md
related:
  - concept-openg2p-stack
  - entity-openg2p-deployment
tags:
  - audit
  - kafka
  - postgresql
  - fastapi
  - cloudevents
  - platform-services
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: d66c0f6bc2ed0094e09cdbc16583dfd2b5fac166dce1e779011279afe41e6b90
source_urls:
  - 'https://docs.openg2p.org/latest/platform/platform-services/audit-manager'
---
## Origin

GitBook documentation page at `gitbook/platform/platform-services/audit-manager/README.md`, the top-level README for the OpenG2P Audit Manager service.

## Summary

The Audit Manager is a centralised audit-event service for the OpenG2P stack, built to record who did what, when, and whether it succeeded across logins, permission checks, beneficiary updates, payment approvals, admin actions, and system reversals. It accepts structured CloudEvents 1.0 events via a single HTTP POST endpoint, buffers them through an in-process asyncio queue and an Apache Kafka topic (12 partitions), and persists them to a monthly-partitioned PostgreSQL table designed for 7-year retention. Callers always receive HTTP 202 immediately; Kafka and Postgres latency are fully hidden. The service is designed for horizontal scaling on Kubernetes, with every replica running both ingest and consumer roles, coordinated via Kafka consumer groups. At-least-once delivery with idempotent inserts (`ON CONFLICT DO NOTHING`) ensures replay safety.

## Key claims

- Single ingest endpoint: `POST /v1/auditmanager/events`, always returns `202 Accepted`.
- In-process `asyncio.Queue` is bounded; overflow returns `503` rather than silently dropping events.
- Kafka topic `openg2p.audit.events` uses 12 partitions; messages are keyed by subject.
- Bad messages are routed to a dead-letter queue: `openg2p.audit.dlq`.
- PostgreSQL table `audit_events` is range-partitioned by month; dropping old partitions is "effectively instant."
- Retention target is 7 years.
- All dependencies use permissive open-source licenses; no GPL/copyleft components.
- Technology stack: Python 3.11+, FastAPI, Uvicorn, aiokafka, asyncpg, SQLAlchemy 2.x (async), Pydantic Settings, CloudEvents 1.0.
- The service is explicitly **not** a replacement for application logs — events are "few, structured, long-lived, and authoritative."
- Active development is on the `develop` branch; Helm chart version `0.0.0-develop`, Docker image `openg2p/openg2p-audit-manager:develop`.

## Terminology introduced

- **Audit Manager** — the OpenG2P centralised audit-event service; distinct from application logs.
- **CloudEvents 1.0** — CNCF envelope standard used for all audit event payloads.
- **`openg2p.audit.events`** — Kafka topic name for inbound audit events.
- **`openg2p.audit.dlq`** — Kafka dead-letter queue topic for unprocessable messages.
- **`audit_events`** — PostgreSQL table, monthly range-partitioned, holding persisted audit records.

## Cross-references

- OpenG2P Registry Staff Portal API (used as the reference integration in the "Integration with Registry" sub-page).
- Apache Kafka (message bus dependency).
- PostgreSQL (persistence layer).
- Kubernetes and Helm (deployment target).
- CNCF CloudEvents 1.0 specification.

## Notes for synthesis

- The README links to five sub-pages (Functional Specifications, API Reference, Technical Architecture, Deployment, Testing, Integration with Registry) that contain deeper detail — notably the full CloudEvents schema, DB column mapping, PII handling rules, scalability rationale, and Helm configuration reference. Entity synthesis should draw on those pages, not just this README.
- The service is in active development (`0.0.0-develop`); no stable release is documented. Confidence in the deployment shape is medium until a stable Helm chart version exists.
- The source explicitly scopes this as a platform service (not module-specific), implying it is intended to be shared across the entire OpenG2P stack.
