---
title: Outgestion Pipeline — Registry Design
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
  - pipeline
  - async
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: b9a24f2d41bdc43012ad7e522a4d85e27500197708f56aa597fd34452176051c
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/outgestion-pipeline
---
## Origin

GitBook page at `gitbook/products/registry/registry/design/outgestion-pipeline.md`, part of the OpenG2P Registry product documentation under the Design section.

## Summary

The outgestion pipeline is the counterpart to the ingestion pipeline: it propagates approved registry changes outward to partner systems and downstream consumers. The pipeline is fully asynchronous, built on Celery workers with Redis as the message broker, and uses the WebSub (W3C) pub-sub protocol for delivery. Data is routed through three sequential stages — topic registration, Jinja2 template-based transformation, and WebSub publication — each driven by an independent beat producer that polls for `PENDING` records and dispatches workers. Templates are stored in MinIO and keyed to `(register_id, data_model_id)` pairs, allowing the same registry data to be delivered in different schemas to different partners. Every stage tracks retry state independently, with configurable `worker_max_attempts` (default 5) before terminal `FAILED` status.

## Key claims

- Outgestion is triggered when a change request is approved in the registry; it operates entirely outside the approval workflow to avoid blocking it.
- Topics are uniquely constrained by `(register_id, data_model_id)`; a topic defines a WebSub delivery channel and must be registered with the WebSub hub before it can publish.
- Topic lifecycle states: `PENDING → PROCESSING → PROCESSED | FAILED`; topics can be toggled inactive without deletion.
- Three-stage pipeline: (1) topic registration via `outgest_topic_register_worker`, (2) Jinja2 transformation via `outgest_data_transformation_worker` writing to `outgoing_transformed_data_payloads`, (3) WebSub publication via `outgest_data_publish_worker`.
- Stage 2 sets `publish_status = PENDING` on success, which is the trigger for Stage 3 — the stages chain through status fields rather than direct invocation.
- Transformation optionally applies JSON-LD expansion before rendering the Jinja2 template, enabling linked-data interoperability.
- Each stage has its own attempt counter, last error field, and status reset to `PENDING` on non-terminal failure, allowing the beat producer to re-dispatch.
- Raw payloads and transformed payloads are stored in separate tables (`outgoing_raw_data_payloads`, `outgoing_transformed_data_payloads`), preserving the original data independently of the transformed output.
- The staff portal API exposes outgestion configuration under the `/outgestion-config` prefix with RPC-style POST-only endpoints; topic management includes a `re_register_topic` endpoint to re-trigger WebSub registration without deleting and recreating.

## Terminology introduced

- **Outgestion pipeline** — the asynchronous pipeline that pushes approved registry change data to external partner systems; the counterpart to the ingestion pipeline.
- **Outgestion topic** — a WebSub delivery channel scoped to a `(register_id, data_model_id)` combination; must be registered with a WebSub hub before data can be published.
- **Beat producer** — a Celery periodic task that polls for `PENDING` records in a given stage and dispatches per-record workers; the scheduling backbone of the pipeline.
- **Outgoing template** — a Jinja2 template file stored in MinIO, bound to a `(register_id, data_model_id)` pair, used to render registry data into a partner's expected schema.
- **WebSub** — W3C pub-sub protocol used for topic registration (`hub.mode=register`) and content publication (`hub.mode=publish`); the hub handles fan-out to all subscribers.
- **JSON-LD expansion** — optional pre-render step during transformation that expands registry data using JSON-LD semantics for linked-data interoperability.
- **worker_max_attempts** — configurable retry threshold (default 5); once reached, a record's status moves to `FAILED` for manual inspection.

## Cross-references

- OpenG2P Registry — the parent system whose approved change requests trigger the pipeline.
- Celery — distributed task queue used for beat producers and workers across all three stages.
- Redis — message broker for Celery.
- MinIO — object storage for Jinja2 template files referenced by `OutgoingTemplate`.
- WebSub — W3C protocol for topic registration and content delivery to subscribers.
- Staff portal API — management surface for outgestion topic and template configuration.
- Change request approval workflow — upstream trigger; outgestion fires after a change request reaches approved state.
- Ingestion pipeline — architectural counterpart; both use the beat-producer + worker pattern with the same stage-status state machine.

## Notes for synthesis

- The `(register_id, data_model_id)` uniqueness constraint appears identically in both `outgoing_topics` and `outgoing_templates` — this pairing is a fundamental architectural invariant of the outgestion subsystem and should be surfaced in the registry entity page.
- The beat-producer + per-record-worker + status-field-chaining pattern is used identically in ingestion; this is a registry-wide async processing pattern worth capturing in a concept or comparison page.
- The source is internally consistent and detailed; no ambiguities detected. However, the relationship between outgestion and the ingestion pipeline (whether they share worker infrastructure or are independently deployed) is not stated and warrants investigation in the entity pages.
- The `re_register_topic` endpoint implies topics can enter a broken registration state post-creation (e.g., hub unreachable); this operational recovery path is worth noting in the registry entity's state-and-lifecycle section.
