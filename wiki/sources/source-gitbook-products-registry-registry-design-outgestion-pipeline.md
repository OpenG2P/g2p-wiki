---
title: Outgestion Pipeline (Registry Design)
type: source
slug: source-gitbook-products-registry-registry-design-outgestion-pipeline
sources:
  - gitbook/products/registry/registry/design/outgestion-pipeline.md
related: []
tags:
  - registry
  - outgestion
  - websub
  - celery
  - jinja2
  - async
  - pipeline
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 69ac96d2908f1a8378ac7a9d3dcd888d5b845ebf8725409d9b2d691ba5a6629d
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/outgestion-pipeline
---
## Origin

GitBook page at `gitbook/products/registry/registry/design/outgestion-pipeline.md`, part of the OpenG2P Registry design documentation.

## Summary

The outgestion pipeline is the registry's mechanism for pushing approved change data outward to partner systems and downstream consumers. It is fully asynchronous, built on Celery workers with Redis as the message broker, and uses the WebSub protocol for delivery. Data flows through three sequential stages — topic registration, template-based transformation (Jinja2 templates fetched from MinIO), and publishing — each driven by a beat producer polling for `PENDING` records. Two topic types exist: `REGISTER` topics fan out approved register changes through the full three-stage pipeline, while `PARTNER` topics serve asynchronous DCI `on-search` responses directly without using the transformation pipeline. The system is designed for fault tolerance via per-stage retry counters and terminal `FAILED` states after a configurable `worker_max_attempts` threshold.

## Key claims

- The outgestion pipeline is the counterpart to the ingestion pipeline: ingestion brings data in, outgestion pushes data out.
- The pipeline is asynchronous, built on Celery workers with Redis as the message broker.
- Approved change requests trigger outgestion; a change request approval writes a row to `outgoing_raw_data` with `transformation_status = PENDING`.
- Two outgestion topic types exist: `REGISTER` (unique per `register_id` + `data_model_id`) and `PARTNER` (unique per `partner_id`).
- Topic lifecycle has four states: `PENDING → PROCESSING → PROCESSED | FAILED`.
- Outgestion templates are Jinja2 files stored in MinIO, bound one-per `(register_id, data_model_id)` pair.
- The transformation worker optionally applies JSON-LD expansion before rendering the Jinja2 template.
- The three pipeline stages are: (1) topic registration with the WebSub hub, (2) data transformation, (3) data publishing via WebSub `hub.mode=publish`.
- `PARTNER` topics bypass stages 2 and 3 of the register pipeline; instead a FastAPI background task executes the DCI search and publishes directly to the partner topic.
- Every stage tracks retries independently; after `worker_max_attempts` (default: 5) the record moves to `FAILED` for manual inspection.
- The staff portal API exposes outgestion configuration under `/outgestion-config` using RPC-style `POST` endpoints with `outgestTopic:*` and `outgestTemplate:*` permissions.
- `partner_name` is resolved at display time from Partner Management and is not stored in the topic row; it must not be sent in update requests.
- Raw and transformed payloads are stored in separate tables (`outgoing_raw_data_payloads` and `outgoing_transformed_data_payloads`) keyed by `change_request_id`.

## Terminology introduced

- **Outgestion pipeline** — the registry subsystem that pushes approved change data to external partner systems, as opposed to the ingestion pipeline that pulls data in.
- **Outgestion topic** — a WebSub delivery channel; either `REGISTER` type (fan-out of register changes) or `PARTNER` type (async DCI search results).
- **Outgestion template** — a Jinja2 template stored in MinIO that transforms internal registry data into a partner-specific schema.
- **Beat producer** — a Celery beat task that polls for `PENDING` records and dispatches workers; one per pipeline stage.
- **`REGISTER` topic** — outgestion topic type that publishes approved register changes through the full three-stage pipeline.
- **`PARTNER` topic** — outgestion topic type used exclusively for asynchronous DCI `on-search` delivery; bypasses transformation and uses a FastAPI background task instead.
- **`worker_max_attempts`** — configurable retry limit per pipeline stage; records that exhaust retries move to `FAILED`.
- **`on-search`** — DCI protocol action for asynchronous search results pushed back to a partner after an initial ACK.

## Cross-references

- Registry (Social Registry / OpenG2P Registry) — the system whose change requests trigger the outgestion pipeline.
- WebSub protocol (W3C) — the publish-subscribe protocol used for topic registration and content delivery to subscribers.
- Celery — the distributed task queue framework powering the asynchronous workers.
- Redis — the message broker backing Celery workers.
- MinIO — object storage where Jinja2 outgestion templates are stored.
- Partner Management — the service from which `partner_name` is resolved for display in topic responses.
- DCI (Data-sharing and Credential Interoperability) — the protocol standard for async search (`on-search`) used by `PARTNER` topics.
- Ingestion pipeline — the complementary pipeline that brings external data into the registry.
- Staff portal API — the management interface under `/outgestion-config` for topic and template CRUD.

## Notes for synthesis

- The source contains detailed column-level tables for `outgoing_topics`, `outgoing_templates`, `outgoing_raw_data`, `outgoing_raw_data_payloads`, and `outgoing_transformed_data_payloads`. Entity synthesis should characterise these tables' roles and relationships without mirroring the column lists; migration files are the authoritative schema source.
- The source does not explicitly describe how the initial `outgoing_raw_data` row is created when a change request is approved — it implies the approval workflow writes this row but does not show the code path. This is a gap worth noting in the registry entity page's state machine section.
- The asynchronous DCI search path (via FastAPI background task) is architecturally distinct from the three-stage Celery pipeline; this distinction is important for entity pages covering registry-partner interaction and should not be conflated with the main outgestion flow.
- The source references companion docs (`partner-register-search/dci-search.md` and `platform/platform-services/websub/subscription.md`) that likely contain additional detail on the DCI envelope format and WebSub subscription/callback signature verification.
