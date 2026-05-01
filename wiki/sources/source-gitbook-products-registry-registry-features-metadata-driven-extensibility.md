---
title: Metadata-Driven Extensibility in the Registry Platform
type: source
slug: >-
  source-gitbook-products-registry-registry-features-metadata-driven-extensibility
sources:
  - gitbook/products/registry/registry/features/metadata-driven-extensibility.md
related: []
tags:
  - registry
  - extensibility
  - metadata
  - low-code
  - ingestion
  - orm
  - pydantic
  - json-schema
created: 2026-05-01T00:00:00.000Z
updated: 2026-05-01T00:00:00.000Z
confidence: high
source_hash: b4a673531a4961667077efed336da08462622114a493d7911d40e8dfe5959d8c
---
## Origin

This source is from the OpenG2P GitBook documentation at `gitbook/products/registry/registry/features/metadata-driven-extensibility.md`, describing the low-code extensibility architecture of the Base Registry platform.

## Summary

The registry platform is built as a general-purpose engine whose domain-specific behaviour is expressed entirely through configuration and lightweight extensions rather than changes to core code. A Registry deployment consists of one or more Registers, each backed by a physical database table, with accompanying metadata entries that drive UI form rendering, change operations, ingestion patterns, and payload transformation. UI forms are described by JSON Schema (enabling screen construction without React coding), while persistence and API validation boundaries are defined by manually written ORM models and Pydantic schemas that inherit shared behaviours from the Base Registry. The ingestion pipeline is equally metadata-driven, using signature matching, semantic mapping templates (Jinja/JSONPath), payload enrichment logic, and routing rules to transform external event payloads into register change operations executed asynchronously via Celery workers.

## Key claims

- The Base Registry provides a minimalist, stable runtime; all domain diversity is expressed through low-code extensions.
- A **Registry** is the overall deployment; a **Register** is an individual physical table (e.g., `farmer_register`, `crop_register`, `land_register`).
- Metadata entries stored in database tables define form layouts, register operations, change operations, ingestion patterns, and payload transformation templates for each Register.
- JSON Schema is the low-code entry point for UI development, controlling layout, grouping, validation rules, and custom widgets without React coding.
- ORM models (persistence) and Pydantic schemas (API validation) are written manually by implementers, not auto-generated; they inherit shared behaviours (change logging, versioning, consent checks) from the Base Registry.
- Custom business validation rules (attribute cross-checks, field dependencies, ID proofing) are written in the service layer without modifying core logic.
- Custom UI widgets (lookup selectors, evidence upload controls, relation pickers, autocomplete dropdowns) are registered once and referenced by name in JSON Schema, reusable across registers.
- Ingestion metadata defines signature matching patterns, semantic mapping templates, payload enrichment logic, and routing rules to handle payloads from diverse external systems (Civil Registries, DCI-based exchanges, UNDP standards).
- Celery workers execute ingestion asynchronously; raw payloads with verified signatures are stored first, then metadata-defined mappings transform them into change operations fed through the global Change Log engine.
- Core capabilities — change logging, approvals, consent enforcement, versioning, deduplication pre-checks, event publication — are implemented once in the base layer.

## Terminology introduced

- **Registry** — the overall deployment of the registry platform, comprising one or more Registers.
- **Register** — an individual physical database table within a Registry (e.g., `farmer_register`, `crop_register`).
- **Base Registry** — the minimalist, stable runtime layer that implements all shared core capabilities.
- **Metadata entries** — database-stored records that drive UI forms, register operations, change operations, ingestion, and payload transformation for each Register.
- **JSON Schema (UI form)** — the low-code descriptor for form layout, grouping, validation, and widget configuration for each Register's UI.
- **Change Log engine** — the global engine through which all change operations flow, triggering approval workflows and version updates.
- **Semantic mapping templates** — Jinja/JSONPath-based templates used in ingestion metadata to convert incoming payloads into register change operations.
- **Signature matching patterns** — ingestion metadata that identifies the sender, event type, and data model of an incoming payload.
- **Payload enrichment logic** — ingestion metadata specifying whether follow-up external calls are needed before a payload can be mapped.

## Cross-references

- Agriculture Registry (example domain implementation with Farmer, Crop, Land, and Vehicle Registers)
- Civil Registries (external systems sending event payloads)
- DCI-based exchanges (external interoperability standard referenced as an ingestion source)
- UNDP standards (external data standard referenced as an ingestion source)
- Celery (task queue used for asynchronous ingestion workers)
- Social Registry (implied peer domain implementation)

## Notes for synthesis

- The document does not name the specific database technology backing Register tables; synthesis should not assume relational-only.
- "Low-code" is used loosely: ORM and Pydantic classes still require Python authoring; the claim is that core logic is untouched, not that no coding is needed.
- The relationship between the Change Log engine and approval workflows is asserted but not detailed; synthesis of the change-management and approval-workflow sources should be used to fill this gap.
- Jinja and JSONPath are listed as example template engines for semantic mapping but the source does not indicate which is primary or whether both are always available.
- No versioning scheme for metadata entries themselves is mentioned; it is unclear how metadata migrations are managed when register schemas evolve.
