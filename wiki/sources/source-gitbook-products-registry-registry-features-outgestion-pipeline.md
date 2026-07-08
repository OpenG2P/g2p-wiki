---
title: Outgestion Pipeline
type: source
slug: source-gitbook-products-registry-registry-features-outgestion-pipeline
sources:
  - gitbook/products/registry/registry/features/outgestion-pipeline.md
related:
  - concept-openg2p-security
tags:
  - registry
  - outgestion
  - websub
  - celery
  - pipeline
  - data-delivery
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 4fb1b81d9a09056d16b992d6a946a912f528dfde44f6567284dee0cf265a522c
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/features/outgestion-pipeline
---
## Origin

GitBook page at `gitbook/products/registry/registry/features/outgestion-pipeline.md`, part of the Base Registry product documentation under Features.

## Summary

The Base Registry outgestion pipeline is a fully asynchronous, event-driven mechanism that pushes registry data changes to external partner systems. It is triggered when a change request is approved, and operates in three independent Celery-worker phases: topic registration with a WebSub hub, Jinja2-template-based data transformation (with optional JSON-LD expansion), and publication to the WebSub hub for fan-out to subscribers. Templates are stored in MinIO and managed via the staff portal API without requiring code changes. Every outgoing record carries per-stage status tracking (PENDING → PROCESSING → PROCESSED → FAILED) with attempt counts and last-error fields for observability.

## Key claims

- The outgestion pipeline is triggered by change-request approval in the registry — it does not require external systems to poll.
- Delivery uses the W3C WebSub protocol; the registry publishes to a hub which distributes to subscribers.
- Data transformation uses Jinja2 templates stored in MinIO; templates are decoupled from code and can be updated at runtime.
- JSON-LD expansion can be applied to input data before Jinja2 rendering, enabling DCI and linked-data interoperability.
- The three pipeline stages (topic registration, transformation, publishing) run independently via Celery workers, enabling independent scaling, fault isolation, and per-stage automatic retries.
- Each outgestion topic pairs a register (e.g., Farmer Register) with a data model (e.g., DCI v1) and a WebSub topic URL.
- Topics can be activated, deactivated, re-registered, or deleted through the staff portal with role-based permissions.
- Per-record traceability includes: originating user and change request, transformation stage state, publishing stage state, and partner attribution (`changed_by_partner_id`).
- Outgestion is the mirror of ingestion: ingestion maps external schema → registry format; outgestion maps registry format → external schema.

## Terminology introduced

- **Outgestion pipeline** — the registry's push mechanism for delivering change data to external partner systems.
- **Outgestion topic** — a configuration object pairing a register, a data model, and a WebSub topic URL; acts as a delivery channel.
- **WebSub** — W3C publish/subscribe protocol used for event delivery from the registry hub to partner subscribers.
- **Jinja2 outgestion template** — a template file stored in MinIO that maps registry internal format to a partner's expected schema.
- **JSON-LD expansion** — optional pre-processing of registry data to linked-data format before template rendering, used for DCI interoperability.
- **changed_by_partner_id** — field on outgestion records that attributes an outgoing change to the originating partner, when applicable.

## Cross-references

- Base Registry (the system owning this pipeline)
- WebSub hub (external protocol infrastructure)
- Celery workers (async task processing layer)
- MinIO (object storage for Jinja2 templates)
- Staff Portal API (management surface for topics and templates)
- DCI (Digital Convergence Initiative) — referenced as a linked-data standard for JSON-LD interoperability
- Farmer Register — cited as an example register in topic configuration
- Ingestion pipeline — the symmetric inbound counterpart to outgestion

## Notes for synthesis

- The source references a sibling design page at `../design/outgestion-pipeline.md` — that page likely contains lower-level architectural detail worth ingesting separately.
- The source does not name the specific Celery task names or queue configuration; those details should be sourced from code.
- No explicit mention of authentication/authorization between the registry and the WebSub hub — worth flagging as a gap if security posture of the hub connection is needed.
- The outgestion record status enum (PENDING, PROCESSING, PROCESSED, FAILED) is stated but the retry limit is described only as "configurable" — the default or range is not given in this source.
