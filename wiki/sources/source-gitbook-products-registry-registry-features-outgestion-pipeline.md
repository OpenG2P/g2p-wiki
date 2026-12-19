---
title: Outgestion Pipeline
type: source
slug: source-gitbook-products-registry-registry-features-outgestion-pipeline
sources:
  - gitbook/products/registry/registry/features/outgestion-pipeline.md
related: []
tags:
  - registry
  - outgestion
  - websub
  - pipeline
  - celery
  - jinja2
  - data-delivery
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 00e394d29eeead49164620a5a62ef5e342931073c6d4ebcffc8c42aa7b03fbfb
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/features/outgestion-pipeline
---
## Origin

GitBook page at `gitbook/products/registry/registry/features/outgestion-pipeline.md`, part of the Base Registry features documentation.

## Summary

The outgestion pipeline is a fully asynchronous mechanism in the Base Registry that pushes approved change-request data to external partner systems. It is event-driven: approval of a change request triggers the pipeline, which transforms registry data via Jinja2 templates stored in MinIO and delivers it to subscribers via the WebSub protocol. The pipeline is split into three independent Celery-worker phases — topic registration, data transformation, and data publishing — enabling independent scaling, fault isolation, and per-stage automatic retries. Two topic kinds exist: register-based topics (tied to a register and data model combination) and partner topics (used by the asynchronous partner register search callback flow). Every outgoing record carries full traceability metadata including change origin, transformation state, publishing state, and partner attribution.

## Key claims

- Outgestion is triggered by change-request approval, not by polling; it uses WebSub topic publication to push data to subscribers.
- Three processing phases run independently via Celery workers: topic registration, data transformation, and data publishing.
- Jinja2 templates stored in MinIO control the transformation from registry-internal format to partner schema; templates can be updated without code changes.
- Templates support JSON-LD expansion to enable interoperability with linked data standards such as DCI.
- Two topic kinds exist: `REGISTER`-based topics (tied to a register and data model) and `PARTNER` topics (used by the async partner register search callback, which bypasses the change-event transformation stages).
- Topics are activated/deactivated without deletion, and can be re-registered with the WebSub hub if needed.
- Each outgoing record tracks status (`PENDING`, `PROCESSING`, `PROCESSED`, `FAILED`), attempt count, last error, and `changed_by_partner_id` for partner-originated changes.
- Outgestion is the mirror image of ingestion: ingestion maps external schema → registry format; outgestion maps registry format → external schema.

## Terminology introduced

- **Outgestion pipeline** — the registry's push-based mechanism for delivering approved change data to external systems via WebSub.
- **Outgestion topic** — a configuration object pairing a register, a data model, and a WebSub topic URL; acts as a named delivery channel.
- **PARTNER topic** — a topic kind belonging to a single partner, used for async partner register search callbacks; does not pass through change-event transformation stages.
- **WebSub** — the W3C publish/subscribe protocol used for event delivery; the registry publishes to a hub, which distributes to subscribed partners.
- **Jinja2 outgestion template** — a template stored in MinIO that maps registry change payload fields to a partner's expected schema, with optional JSON-LD expansion.

## Cross-references

- Base Registry (the system that owns the outgestion pipeline)
- Partner register search (async variant publishes its callback on a PARTNER topic)
- WebSub hub (external infrastructure the pipeline registers topics with and publishes to)
- MinIO object storage (stores Jinja2 transformation templates)
- Celery workers (execute the three pipeline phases asynchronously)
- Staff portal API (manages topic and template CRUD with role-based permissions)
- DCI (linked data standard supported via JSON-LD expansion in templates)

## Notes for synthesis

- The design page at `../design/outgestion-pipeline.md` is cross-referenced and likely contains deeper architectural detail; that page should be ingested to complement this features-level summary.
- The relationship between outgestion topics and the ingestion pipeline's incoming partner/template configuration is symmetric by design — the ingestion vs. outgestion comparison table in the source is a useful artefact for a future comparison page.
- It is not stated whether the WebSub hub is an OpenG2P-managed component or a third-party service; this is worth clarifying.
