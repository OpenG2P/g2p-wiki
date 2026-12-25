---
title: Registry Connector
type: entity
slug: entity-registry-connector
commit_sha: 8f4eb9722b9b3c6351371822458241092f51214e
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
  - registry
  - etl
  - celery
  - fastapi
  - polling
  - webhook
  - dlq
  - ingestion
created: 2026-12-25T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/registry-connector/blob/8f4eb9722b9b3c6351371822458241092f51214e/README.md
  - >-
    https://github.com/OpenG2P/registry-connector/blob/8f4eb9722b9b3c6351371822458241092f51214e/api/src/openg2p_connector_service/controllers/__init__.py
  - >-
    https://github.com/OpenG2P/registry-connector/blob/8f4eb9722b9b3c6351371822458241092f51214e/api/src/openg2p_connector_service/controllers/connectors.py
  - >-
    https://github.com/OpenG2P/registry-connector/blob/8f4eb9722b9b3c6351371822458241092f51214e/api/src/openg2p_connector_service/controllers/health.py
  - >-
    https://github.com/OpenG2P/registry-connector/blob/8f4eb9722b9b3c6351371822458241092f51214e/api/src/openg2p_connector_service/controllers/metadata.py
  - >-
    https://github.com/OpenG2P/registry-connector/blob/8f4eb9722b9b3c6351371822458241092f51214e/api/src/openg2p_connector_service/controllers/runs.py
  - >-
    https://github.com/OpenG2P/registry-connector/blob/8f4eb9722b9b3c6351371822458241092f51214e/api/src/openg2p_connector_service/controllers/webhook.py
input_hash: 5b47cd3feedacf2f5d9edd0dea325a329bd855b3a92df7a11f8af4fa4cfa385d
---
## Purpose

Registry Connector is an ETL pipeline gateway that moves records from external data sources into the OpenG2P Registry. It abstracts over heterogeneous source systems — ODK Central survey platforms, webhooks, WebSub subscriptions, Kafka/RabbitMQ/SQS message streams — behind a uniform connector-definition model. Each connector definition carries transport configuration, authentication credentials, and poll-state; the service handles scheduling, deduplication, failure tracking, and dead-letter management so the registry-side ingestion concern is cleanly separated from the data-collection concern.

## Public surface

Five controller groups are registered: `health`, `connectors`, `metadata`, `webhook`, and `runs`. The API is a conventional REST+RPC mix (not pure REST, not pure RPC).

**`/health`** — standard liveness (`/health`) and DB-readiness (`/health/ready`) probes.

**`/connectors`** — full CRUD for connector definitions plus six operational actions: `GET /connectors/{id}/stats` (operational snapshot), `POST /connectors/{id}/poll` (immediate on-demand poll, enqueued to Celery), `POST /connectors/{id}/reset-cursor` (wipe incremental poll state so next poll re-fetches from the start), `POST /connectors/{id}/clear-idempotency` (allow re-ingestion of previously-seen `source_event_id`s, useful for retesting), `POST /connectors/{id}/dlq/{dl_id}/replay` (re-enqueue a dead-letter entry), and `DELETE /connectors/{id}/dlq` (bulk-clear DLQ). These operational actions are the most semantically significant part of the surface — they expose the lifecycle controls operators use to recover from failures or reconfigure connectors without deleting and re-creating them. `GET /connectors/meta` returns machine-readable lists of valid transport types, auth types, and webhook verifiers for form population.

**`/metadata`** — read-only helper endpoints for the Admin UI: partners (from master-data-service DB), registers (from registry DB), and transport capabilities with global `strict_incremental` policy. These cross-database reads use separate DSNs (`CONNECTOR_MASTER_DATA_DB_DSN`, `CONNECTOR_REGISTRY_DB_DSN`); if either is unset the endpoint degrades to `{"configured": false, "items": []}` and the UI falls back to free-text input.

**`/webhook/{connector_id}`** — dual-method: `POST` receives webhook payloads, `GET` handles WebSub hub challenge verification. Also available at `/webhook/by-slug/{slug}` for human-friendly addressing. Payloads are verified via a pluggable verifier registry (HMAC, etc.), a JMESPath `data_path` extracts the record from the envelope, and processing is queued to Celery with inline fallback if Celery is unavailable.

**`/runs`** and **`/dlq`** — paginated, filterable observability endpoints. Runs can be filtered by connector, status, free-text search across `run_id`/`source_event_id`/`registry_correlation_id`, and date range. DLQ entries support per-connector and error-category filtering. Both support `order_by=connector` grouping for the Admin UI list view.

No OpenAPI spec file was present in the structural inputs; the FastAPI app auto-generates one at `/docs` / `/openapi.json`.

## Data model

Four primary tables, all owned by this service:

- **`ConnectorDefinition`** — one row per configured pipeline. Carries transport type, source config JSON (transport-specific: poll interval, ODK credentials, broker topic, webhook envelope path, etc.), auth config JSON, `is_active` flag, `webhook_path_slug` (alternative routing key), `poll_state_json` (cursor for incremental polling — nullable; `NULL` means "start from beginning"), and last-poll metadata (timestamp, status, error, record count, duration). The `source_config` and `auth_config` are intentionally untyped JSON columns that the transport layer interprets — this is how the service avoids schema migrations when adding transport types.

- **`IngestionRun`** — one row per record-ingestion attempt. Carries `run_id`, `connector_id` (FK), `status` (enum), `source_event_id` (the external system's record identifier), `registry_correlation_id` (ID returned by the registry on successful submission), `run_payload_json` (optional, stored for replay), `last_error`, and timestamps. This is the primary audit trail.

- **`DeadLetterEntry`** — records that exhausted retries or encountered unrecoverable errors. Carries `dl_id`, `connector_id`, `source_event_id`, the raw payload, `error`, and `error_category`. Entries here can be replayed via the `POST /connectors/{id}/dlq/{dl_id}/replay` endpoint, which re-enqueues the original payload as if it had just arrived.

- **`IdempotencyKey`** — a deduplication ledger keyed on `(connector_id, source_event_id)`. Prevents the same external record from being submitted to the registry twice across polling cycles. Can be cleared per-connector by operators for retesting.

Relationships: `IngestionRun` and `DeadLetterEntry` both FK to `ConnectorDefinition`; `IdempotencyKey` is a pure deduplication table with no FK constraint enforced at the application layer.

No migration file was present in the structural inputs; schema DDL should be in `api/alembic/` or similar.

## Rationale

**Single image, four roles** — the same Docker image is started with different command-line arguments to act as the API server, Celery worker, Celery beat (scheduler), or Celery consumer. This avoids image drift between roles and simplifies deployment, at the cost of needing container-arg discipline in the helm values.

**Transport registry pattern** — transports (ODK Central, Kafka, webhook, etc.) are registered by name in `transport_registry`; auth strategies in `auth_registry`; webhook verifiers in `verifier_registry`. The connector definition stores only the type key plus opaque JSON config. This makes adding a new transport a matter of registering a class, not migrating a schema or modifying controller code.

**Celery with inline fallback for webhooks** — the webhook controller attempts to `process_webhook_task.delay(...)` and falls back to synchronous inline processing if Celery is unavailable. This design keeps the webhook endpoint responsive even during broker outages, accepting a tradeoff against backpressure guarantees. The fallback is logged at DEBUG level, which may make it invisible in production logs without log-level adjustment.

**Idempotency as a table** — rather than relying on the registry's dedup, the connector maintains its own `IdempotencyKey` table. This is necessary because poll-based connectors may fetch overlapping windows across intervals, and because the registry may not expose a stable per-record dedup surface. The clearable design (`clear-idempotency`) acknowledges that test/reset scenarios require bypassing this guard.

**Separate DSNs for metadata** — the `/metadata` endpoints read directly from the master-data and registry databases rather than calling their APIs. This is pragmatic (avoids a service-to-service auth loop for form population) but creates a hidden coupling: the connector service must have read access to the internal schemas of two other services.

## State and lifecycle

**IngestionRun status** — the `RunStatus` enum is defined in `models.py` (not in the structural inputs), but usage across the codebase implies at least: `PENDING` → `PROCESSING` → `SUCCESS` | `FAILED` → (on failure) `DEAD_LETTERED`. The stats endpoint groups counts by every RunStatus value, confirming this is a multi-state enum. The exact values require `api/src/openg2p_connector_service/models.py`.

**ConnectorDefinition poll cursor** — `poll_state_json` is `NULL` (start of time) → populated JSON cursor after each successful poll → `NULL` again after `reset-cursor` is called. The semantics of the JSON structure are transport-specific.

**ConnectorDefinition activation** — `is_active` bool gates both polling (beat skips inactive connectors) and webhook reception (endpoint returns 404 for inactive connectors). No approval workflow is visible in the structural files — activation appears to be a direct PATCH.

## Dependencies

**Internal (OpenG2P)**:
- OpenG2P Registry — submission target for processed records
- master-data-service — provides partner/mnemonic list for connector form dropdowns (read via direct DB DSN)

**External**:
- PostgreSQL — connector state, run audit trail, DLQ, idempotency ledger
- Celery + message broker (Redis or RabbitMQ) — async task queue for poll and webhook processing
- Source systems (depending on configured transport): ODK Central, Kafka, RabbitMQ, AWS SQS, arbitrary webhook senders

## Cross-layer flows

- External source → Registry Connector webhook reception → Celery task → Registry ingestion — no flow page exists yet
- Celery beat scheduled poll → Registry Connector poll task → source system → Registry ingestion — no flow page exists yet
- DLQ replay → Registry ingestion retry — no flow page exists yet

## Deployment shape

Four runtime roles from one API image (`openg2p/registry-connector-api`), plus a separate Admin UI image (`openg2p/registry-connector-ui`). Roles are distinguished by the container command argument. Typical deployment: one API pod, one or more worker pods, one beat pod, optionally one consumer pod for broker-based transports.

Helm chart at `deployments/charts/registry-connector`. See `api/README.md` and `api/DEPLOYMENT.md` for environment variable surface and role configuration.

The UI runs on a separate port (default dev: `npm run dev`; prod: Nginx in the UI Docker image). It communicates with the API service for all data.

## Where to read deeper

- `raw/repos/registry-connector/api/src/openg2p_connector_service/models.py` — `RunStatus` enum values, full column definitions for all four tables
- `raw/repos/registry-connector/api/src/openg2p_connector_service/transports/` — transport plugin implementations (ODK Central, Kafka, webhook, SQS); each defines capability flags including `supports_strict_incremental`
- `raw/repos/registry-connector/api/src/openg2p_connector_service/worker.py` — `poll_connector_task` and `process_webhook_task` Celery task bodies; the core ingestion pipeline logic
- `raw/repos/registry-connector/api/src/openg2p_connector_service/services/` — `ConnectorService` and `IngestionService`; the business logic layer between controllers and models
- `raw/repos/registry-connector/api/DEPLOYMENT.md` — full environment variable reference
- `raw/repos/registry-connector/deployments/charts/registry-connector/` — Helm values and resource templates
- `raw/repos/registry-connector/api/src/openg2p_connector_service/webhooks/verifiers.py` — webhook HMAC/signature verifier registry
