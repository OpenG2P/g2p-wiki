---
title: Registry Connector
type: entity
slug: entity-registry-connector
commit_sha: 38332e8e5320d4651e511a123997018157d194be
sources:
  - raw/repos/registry-connector/README.md
  - >-
    raw/repos/registry-connector/api/src/openg2p_connector_service/controllers/__init__.py
  - >-
    raw/repos/registry-connector/api/src/openg2p_connector_service/controllers/connectors.py
  - >-
    raw/repos/registry-connector/api/src/openg2p_connector_service/controllers/health.py
  - >-
    raw/repos/registry-connector/api/src/openg2p_connector_service/controllers/metadata.py
  - >-
    raw/repos/registry-connector/api/src/openg2p_connector_service/controllers/runs.py
  - >-
    raw/repos/registry-connector/api/src/openg2p_connector_service/controllers/webhook.py
related: []
tags:
  - connector
  - ingestion
  - registry
  - celery
  - webhook
  - polling
  - dlq
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/registry-connector/blob/38332e8e5320d4651e511a123997018157d194be/README.md
  - >-
    https://github.com/OpenG2P/registry-connector/blob/38332e8e5320d4651e511a123997018157d194be/api/src/openg2p_connector_service/controllers/__init__.py
  - >-
    https://github.com/OpenG2P/registry-connector/blob/38332e8e5320d4651e511a123997018157d194be/api/src/openg2p_connector_service/controllers/connectors.py
  - >-
    https://github.com/OpenG2P/registry-connector/blob/38332e8e5320d4651e511a123997018157d194be/api/src/openg2p_connector_service/controllers/health.py
  - >-
    https://github.com/OpenG2P/registry-connector/blob/38332e8e5320d4651e511a123997018157d194be/api/src/openg2p_connector_service/controllers/metadata.py
  - >-
    https://github.com/OpenG2P/registry-connector/blob/38332e8e5320d4651e511a123997018157d194be/api/src/openg2p_connector_service/controllers/runs.py
  - >-
    https://github.com/OpenG2P/registry-connector/blob/38332e8e5320d4651e511a123997018157d194be/api/src/openg2p_connector_service/controllers/webhook.py
input_hash: 875cabc66bff3dbc87372b1635858f71fef7d79a794d5e94684f0b3c7321b055
---
## Purpose

Registry Connector is an integration gateway that moves records from external data sources into the OpenG2P Registry. It handles the full ingestion lifecycle: receiving events (via webhook push or scheduled polling), deduplicating records by idempotency key, forwarding payloads to the registry, and tracking each attempt as an observable run with a dead-letter queue for failures. The service is source-agnostic — the same runtime handles webhooks (GitHub-style HMAC, WebSub), ODK Central, and message-queue consumers (Kafka, RabbitMQ, SQS) through a pluggable transport registry. An admin UI covers pipeline configuration, run observability, and DLQ management.

## Public surface

Five controller groups registered in `controllers/__init__.py`:

- **health** — standard liveness (`/health`) and DB-verified readiness (`/health/ready`) probes.
- **connectors** — CRUD for connector definitions plus operational actions: `GET /connectors/{id}/stats` returns a live operational snapshot (last poll time, run counts by status, DLQ count, next-poll ETA); `POST /connectors/{id}/poll` queues an immediate out-of-schedule poll; `POST /connectors/{id}/reset-cursor` clears incremental poll state so the next poll re-fetches from the beginning; `POST /connectors/{id}/clear-idempotency` wipes stored deduplication keys (intended for retesting). The `GET /connectors/meta` endpoint exposes machine-readable options for building the create/edit form in the UI.
- **metadata** — read-only lookups that populate UI dropdowns: active partners from master-data DB, register definitions from registry DB, and transport capability metadata. Each gracefully degrades to `{"configured": false, "items": []}` when the corresponding DSN env var is unset, so the UI can fall back to free-text input.
- **webhook** — receives push events from external systems. Routes by connector UUID (`/webhook/{connector_id}`) or by human-readable slug (`/webhook/by-slug/{slug}`). GET on the same paths handles WebSub hub challenge/verification. Signature verification is pluggable via a `verifier_registry`; payload extraction uses a JMESPath expression configured per connector (`webhook_payload_envelope`). After verification, the payload is dispatched to Celery; if Celery is unavailable the endpoint falls back to synchronous inline processing.
- **runs / dlq** — observability endpoints: paginated, filterable listing of `IngestionRun` records with optional payload inclusion; per-run detail; paginated DLQ listing with per-entry replay and bulk-replay by connector.

No OpenAPI spec file was present in the provided structural files. For the full path list, see the router definitions in `api/src/openg2p_connector_service/controllers/`.

## Data model

Four core entities inferred from controller imports and query patterns:

- **ConnectorDefinition** — the pipeline configuration record. Owns transport type, auth config, webhook path slug, webhook secret, verifier choice, source config (including `poll_interval_seconds`, `webhook_payload_envelope`, `data_path`), active/inactive flag, `last_poll_at`, `last_poll_status`, `last_poll_error`, `last_poll_fetched`, `last_poll_duration_ms`, and `poll_state_json` (the incremental cursor). One connector → many runs and many DLQ entries.
- **IngestionRun** — a single attempt to ingest one source event. Carries `run_id`, `source_event_id`, `registry_correlation_id`, `status`, `run_payload_json`, `last_error`, and timestamps. The correlation ID links a run back to the registry-side record.
- **DeadLetterEntry** — permanently failed records ejected from the run pipeline. Carries `dl_id`, `source_event_id`, `error`, `error_category`, and the original payload. Supports replay back into the pipeline.
- **IdempotencyKey** — per-connector deduplication guard. Prevents the same `source_event_id` from being processed more than once. Deleted by the `clear-idempotency` action when retesting.

Migration files were not included in the provided structural files. See the alembic or migration directory in `api/` for column-level detail.

## Rationale

Three design decisions are visible in the structural files:

1. **Same Docker image, multiple roles** — the API, worker, beat scheduler, and queue consumer all run from the same container image (`registry-connector-api`), differentiated only by container startup arguments. This reduces image maintenance and keeps transport logic co-located with the ingestion service, at the cost of a larger image. It mirrors the pattern used in `master-data-service` (noted in the README).

2. **Incremental polling with an explicit cursor reset** — `poll_state_json` stores per-connector incremental state rather than re-fetching full source data on every beat. The cursor-reset endpoint exists as an operator escape hatch. The `strict_incremental` and `full_scan_on_incremental_unsupported` policies (surfaced on the `/metadata/transports` endpoint) let operators control whether a transport that can't do strict incremental polling is blocked or allowed to full-scan.

3. **Celery-with-inline-fallback for webhooks** — webhook handlers try to dispatch to Celery and silently fall back to synchronous processing if the broker is unreachable. This makes local development and testing possible without a running broker, while keeping the production path non-blocking.

## State and lifecycle

**IngestionRun** carries the core lifecycle. The `RunStatus` enum is iterated in the stats endpoint to populate a count-by-status map; the actual state values are defined in `api/src/openg2p_connector_service/models.py` (not provided). What is visible: `last_poll_status` on ConnectorDefinition is a string field (not the same enum), suggesting success/error strings from the transport layer. Failed runs that exhaust retries are moved to `DeadLetterEntry`. DLQ entries can be replayed, re-entering the IngestionRun lifecycle.

**ConnectorDefinition active/inactive** is a simple boolean gate: inactive connectors return 404 from the webhook endpoint, preventing new events from landing.

## Dependencies

**Internal (OpenG2P stack):**
- OpenG2P Registry — the target that receives ingested records; the connector holds a `CONNECTOR_REGISTRY_DB_DSN` read connection for register-definition lookups.
- master-data-service — provides the partner list; connector reads `g2p_partners` via `CONNECTOR_MASTER_DATA_DB_DSN`.

**External:**
- PostgreSQL — primary data store for all four core entities.
- Celery — async task queue for poll and webhook processing. Requires a broker (Redis, RabbitMQ, or SQS depending on deployment).
- Kafka, RabbitMQ, SQS — optional source systems consumed via the `kafka_consumer`, `rabbit_consumer`, and `sqs` transport plugins.
- ODK Central — source system consumed via the `odk_central` poll transport.
- WebSub hubs — push sources using the WebSub protocol; the connector handles hub challenge verification.

## Cross-layer flows

- External source → webhook receive → Celery dispatch → process_record → Registry write — no flow page exists yet.
- Beat scheduler → poll connector task → transport fetch → process_record → Registry write — no flow page exists yet.
- DLQ replay → re-enter IngestionRun pipeline → Registry write — no flow page exists yet.

## Deployment shape

Four logical roles, one Docker image (`registry-connector-api`): the FastAPI HTTP process, a Celery worker, a Celery beat scheduler, and an optional queue consumer process. A separate image (`registry-connector-ui`) serves the admin UI. The Helm chart at `deployments/charts/registry-connector` orchestrates all roles. Config surface includes `CONNECTOR_MASTER_DATA_DB_DSN`, `CONNECTOR_REGISTRY_DB_DSN`, the Celery broker URL, `strict_incremental`, `full_scan_on_incremental_unsupported`, and per-connector secrets. See `api/README.md`, `api/DEPLOYMENT.md`, and `deployments/charts/registry-connector` for the full values surface.

## Where to read deeper

- `raw/repos/registry-connector/api/src/openg2p_connector_service/controllers/connectors.py` — connector CRUD, stats snapshot, and operational action endpoints.
- `raw/repos/registry-connector/api/src/openg2p_connector_service/controllers/webhook.py` — webhook ingestion, WebSub challenge flow, slug-based routing, and inline fallback.
- `raw/repos/registry-connector/api/src/openg2p_connector_service/controllers/runs.py` — run and DLQ observability, replay logic.
- `raw/repos/registry-connector/api/src/openg2p_connector_service/controllers/metadata.py` — transport capability metadata and graceful degradation pattern.
- `api/src/openg2p_connector_service/models.py` — `RunStatus` enum values and full column definitions (not provided in structural files).
- `api/src/openg2p_connector_service/transports/` — pluggable transport implementations (poll, webhook, consumer modes).
- `deployments/charts/registry-connector` — Helm chart and values for production config surface.
