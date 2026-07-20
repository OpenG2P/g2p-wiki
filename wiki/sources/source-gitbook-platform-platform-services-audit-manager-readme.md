---
title: Audit Manager — README (GitBook)
type: source
slug: source-gitbook-platform-platform-services-audit-manager-readme
sources:
  - gitbook/platform/platform-services/audit-manager/README.md
related:
  - entity-audit-manager
tags:
  - audit
  - kafka
  - postgresql
  - cloudEvents
  - fastapi
  - platform-services
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: be7238be7cc7a74e9d1716cbc2cf4c3dc7cdcb0c8eabf6b185c31ac60c04c391
source_urls:
  - 'https://docs.openg2p.org/latest/platform/platform-services/audit-manager'
---
## Origin

GitBook page at `gitbook/platform/platform-services/audit-manager/README.md` — the top-level README for the OpenG2P Audit Manager platform service.

## Summary

The Audit Manager is a centralised, structured audit-event service for the OpenG2P stack. It accepts events over HTTP (`POST /v1/auditmanager/events`), returns `202 Accepted` immediately, buffers through an in-process `asyncio.Queue` and then an Apache Kafka topic (`openg2p.audit.events`, 12 partitions), and persists events to a monthly range-partitioned PostgreSQL table (`audit_events`) with a seven-year retention policy. The service is built with FastAPI and aiokafka, runs both ingest and consumer roles in the same process, and is designed for horizontal scaling on Kubernetes via Kafka consumer groups. At-least-once delivery is guaranteed with idempotent `ON CONFLICT DO NOTHING` inserts; a dead-letter queue (`openg2p.audit.dlq`) captures unparseable messages. The project has moved to GitLab; the GitHub repository is archived and read-only.

## Key claims

- The Audit Manager returns HTTP `202 Accepted` the instant an event is enqueued in-process — Kafka and Postgres latency are fully hidden from callers.
- Every event follows the CNCF CloudEvents 1.0 envelope, enabling any language to emit events by POSTing JSON.
- The Kafka topic `openg2p.audit.events` has 12 partitions; keys are the event `subject`, enabling ordered delivery per subject.
- A bounded `asyncio.Queue` sits between HTTP ingest and the Kafka producer; overflow returns `503` rather than silently dropping events.
- The `audit_events` table is range-partitioned by month; retiring old data is an instant partition drop, making seven-year retention cheap.
- At-least-once delivery is guaranteed; replays are safe because inserts use `ON CONFLICT DO NOTHING`.
- Bad/unparseable messages are routed to `openg2p.audit.dlq` rather than being discarded or retried indefinitely.
- The service has migrated from GitHub to GitLab (`https://gitlab.com/openg2p/audit-manager`); Docker images publish to GitLab Container Registry and the Helm chart to the shared `openg2p/charts` catalogue.
- The active Docker image tag is `registry.gitlab.com/openg2p/audit-manager/openg2p-audit-manager:develop`; Helm chart version is `0.0.0-develop`.
- The entire dependency stack uses permissive open-source licenses (MIT, Apache 2.0, BSD-3-Clause, PSF, PostgreSQL) — no GPL dependencies.

## Terminology introduced

- **Audit Manager** — OpenG2P's authoritative, structured audit-event service; distinct from application logs (few, long-lived, investigator-facing records).
- **`openg2p.audit.events`** — the Kafka topic through which audit events are buffered before DB persistence.
- **`openg2p.audit.dlq`** — the Kafka dead-letter queue for messages the consumer cannot parse.
- **`audit_events`** — the monthly-partitioned PostgreSQL table that stores persisted audit events.
- **CloudEvents 1.0** — the CNCF event envelope standard adopted for all audit event payloads.

## Cross-references

- OpenG2P Registry Staff Portal API (reference integration for emitting audit events)
- Apache Kafka (message bus / durable buffer)
- PostgreSQL (partitioned persistent store)
- Kubernetes / Helm (`openg2p/charts` GitLab catalogue)
- OpenG2P GitLab Repositories (`operations/deployment/gitlab-repositories`)
- Audit Manager Functional Specifications, API Reference, Technical Architecture, Deployment, Testing, and Integration with Registry sub-pages (all under the same GitBook section)

## Notes for synthesis

- The source explicitly states the GitHub repository is archived and no longer built or released; any entity page for Audit Manager must reflect the GitLab-primary status.
- The `0.0.0-develop` Helm chart version signals this is pre-release; confidence in stability claims should be tempered accordingly.
- Sub-pages (functional-specifications, api-reference, technical-architecture, deployment, testing, integration-with-registry) each carry significant detail not present in this README — entity synthesis should ingest those pages before finalising the entity page.
