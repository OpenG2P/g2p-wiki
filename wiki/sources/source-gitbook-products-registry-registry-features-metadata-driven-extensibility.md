---
title: Metadata-Driven Extensibility in OpenG2P Registry
type: source
slug: >-
  source-gitbook-products-registry-registry-features-metadata-driven-extensibility
sources:
  - gitbook/products/registry/registry/features/metadata-driven-extensibility.md
related:
  - concept-registry-data-model
tags:
  - registry
  - extensibility
  - metadata
  - low-code
  - ingestion
  - json-schema
  - orm
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: b4a673531a4961667077efed336da08462622114a493d7911d40e8dfe5959d8c
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/features/metadata-driven-extensibility
---
## Origin

GitBook page at `gitbook/products/registry/registry/features/metadata-driven-extensibility.md`, part of the OpenG2P Registry product documentation.

## Summary

The OpenG2P Registry platform is designed around metadata-driven, low-code extensibility: domain-specific registry implementations (e.g., an Agriculture Registry with Farmer, Crop, Land, and Vehicle Registers) add only ORM models, Pydantic schemas, business validation logic, and JSON UI schemas on top of a stable Base Registry runtime. Each Register corresponds to a physical database table, and accompanying metadata entries stored in database tables define form layouts, register operations, change operations, ingestion patterns, and payload transformation templates. The ingestion pipeline is also metadata-driven, using signature matching, Jinja/JSONPath semantic mapping templates, enrichment logic, and routing rules to transform incoming external payloads (from Civil Registries, DCI exchanges, UNDP standards) into register change operations, executed asynchronously by Celery workers. Core cross-cutting capabilities — change logging, approvals, consent enforcement, versioning, deduplication pre-checks, and event publication — are implemented once in the base layer; all domain diversity is expressed through editable metadata and lightweight Python extensions without touching core code.

## Key claims

- The Base Registry is a general-purpose registry engine; domain implementations express diversity through configuration and lightweight extensions, not core code changes.
- A **Registry** is the overall deployment; a **Register** is an individual physical database table within it (e.g., `farmer_register`, `crop_register`).
- Each Register is accompanied by metadata entries (stored in database tables) that define form layouts, register operations, change operations, ingestion patterns, and payload transformation templates.
- JSON Schema defines the UI form for each register — layout, grouping, validation rules, and custom widgets — enabling screen development without React coding.
- ORM models (persistence) and Pydantic schemas (API boundary) are defined manually by implementers as minimal Python classes; they inherit shared behaviors (change logging, versioning, consent checks) from the Base Registry.
- Custom business validation rules can be written in the service layer to support domain needs (attribute cross-checks, field dependencies, ID proofing) without modifying core logic.
- Custom UI widgets (lookup selectors, evidence upload controls, relation pickers, autocomplete dropdowns) can be registered once and referenced by name in JSON Schema.
- The ingestion pipeline uses metadata to define: signature matching patterns, semantic mapping templates (Jinja, JSONPath), payload enrichment logic, and routing rules.
- Celery workers execute ingestion asynchronously; incoming data is stored as raw payloads with verified signatures before mappings are applied.
- Ingested payloads flow through the global Change Log engine, triggering approval workflows and version updates.

## Terminology introduced

- **Registry** — the overall deployment unit comprising one or more Registers.
- **Register** — an individual physical database table within a Registry (e.g., `farmer_register`, `crop_register`, `land_register`).
- **Base Registry** — the minimalist, stable runtime layer providing shared cross-cutting capabilities.
- **Metadata entries** — database-stored configuration records that define form layouts, operations, ingestion patterns, and transformation templates for each Register.
- **Change Log engine** — the global mechanism through which change operations (including ingested payloads) flow, triggering approvals and version updates.
- **Low-code extensibility** — the design principle that new registers, operations, and integrations are added via configuration and minimal Python classes rather than core code changes.

## Cross-references

- Base Registry (the runtime layer providing shared capabilities)
- Celery workers (asynchronous ingestion execution)
- Civil Registries, DCI-based exchanges, UNDP standards (external systems whose payloads the ingestion pipeline handles)
- JSON Schema (UI form definition mechanism)
- Jinja, JSONPath (templating/mapping languages used in semantic mapping templates)
- Agriculture Registry with Farmer, Crop, Land, and Vehicle Registers (example domain implementation)
- Change Log / approval workflows (referenced as the downstream of ingestion)
- Consent enforcement, versioning, deduplication pre-checks, event publication (shared capabilities in the base layer)

## Notes for synthesis

- The source does not specify which database is used to store metadata entries or raw ingestion payloads — this detail is absent.
- The distinction between "register operations" and "change operations" in metadata is mentioned but not fully elaborated; the synthesis pass should seek clarification from other sources.
- The claim that ORM models and Pydantic schemas are "defined manually" (rather than auto-generated) is stated explicitly as a design choice — worth surfacing in any entity or concept page about the registry data model.
- The source does not describe the deduplication pre-check mechanism beyond naming it as a base-layer capability.
