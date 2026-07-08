---
title: 'Source: Metadata-Driven Extensibility (Registry Features)'
type: source
slug: >-
  source-gitbook-products-registry-registry-features-metadata-driven-extensibility
sources:
  - gitbook/products/registry/registry/features/metadata-driven-extensibility.md
related:
  - entity-openg2p-deployment
  - entity-registry-platform
tags:
  - registry
  - extensibility
  - metadata
  - low-code
  - ingestion
  - configuration
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: b4a673531a4961667077efed336da08462622114a493d7911d40e8dfe5959d8c
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/features/metadata-driven-extensibility
---
## Origin

GitBook documentation page at `gitbook/products/registry/registry/features/metadata-driven-extensibility.md`, part of the OpenG2P Registry product documentation.

## Summary

The OpenG2P Registry platform achieves extensibility through metadata and lightweight Python classes rather than core code changes. A Registry is composed of Registers — individual physical database tables — each accompanied by database-stored metadata entries that drive UI form rendering, ingestion behaviour, payload transformation, and routing. Implementers define ORM models and Pydantic schemas for each Register, inherit shared capabilities (change logging, versioning, consent, approvals) from the Base Registry, and express all domain variation through JSON Schema for UI and metadata templates for ingestion. The ingestion pipeline is asynchronous (Celery workers), signature-matched, and mapping-driven, converting external payloads into change operations that flow through the global Change Log engine.

## Key claims

- A **Registry** is the overall deployment; a **Register** is a single physical table within it (e.g., `farmer_register`, `crop_register`).
- Low-code UI is achieved via JSON Schema stored as metadata, which defines form layout, field grouping, validation rules, and custom widget references — no React coding required.
- ORM models (persistence) and Pydantic schemas (API boundary) are written manually by implementers as minimal Python classes; they are not auto-generated.
- Shared cross-cutting behaviour — change logging, versioning, consent enforcement, deduplication pre-checks, approval workflows, event publication — is implemented once in the Base Registry and inherited by all domain extensions.
- Custom business validation rules (attribute cross-checks, field dependencies, ID proofing) live in the service layer without touching core logic.
- Custom UI widgets (lookup selectors, evidence upload, relation pickers, autocomplete) are registered once and referenced by name in JSON Schema.
- Ingestion metadata defines: signature matching patterns (sender/event/model identification), semantic mapping templates (Jinja/JSONPath transforms), payload enrichment logic (follow-up calls for partial payloads), and routing rules to register operations.
- Celery workers execute ingestion asynchronously; raw payloads with verified signatures are stored first, then metadata-defined mappings are applied to produce change operations.
- The Base Registry is described as a general-purpose registry engine; all domain diversity is expressed as low-code extensions.

## Terminology introduced

- **Registry** — the overall deployment instance (the full system for a domain such as Agriculture).
- **Register** — a single physical table within a Registry (e.g., `farmer_register`, `land_register`).
- **Metadata entries** — database-stored configuration rows that govern UI forms, register operations, change operations, ingestion patterns, and payload transformation templates for a given Register.
- **Base Registry** — the minimalist, stable runtime layer implementing shared capabilities inherited by all domain extensions.
- **JSON Schema (for UI)** — the low-code entry point for UI form definition; stored as metadata, not as front-end code.
- **Change Log engine** — the global mechanism through which all data mutations (including ingested changes) flow, triggering approvals and version updates.
- **Signature matching patterns** — ingestion metadata rules that identify the sender, event type, and data model of an incoming payload.
- **Semantic mapping templates** — Jinja/JSONPath transform definitions that convert incoming external payloads into Register change operations.

## Cross-references

- OpenG2P Registry (Gen2) core / Base Registry module
- OpenG2P Registry Gen2 Celery worker service
- Agriculture Registry (example domain implementation with Farmer, Crop, Land, Vehicle Registers)
- Civil Registry (cited as an example external ingestion source)
- DCI-based exchange standards (ingestion source type)
- UNDP standards (ingestion source type)
- Change Log / approval workflow engine
- Consent enforcement subsystem
- Deduplication subsystem

## Notes for synthesis

- The document does not distinguish clearly between "metadata entries" stored in application database tables vs. configuration files — the synthesis pass should verify the physical storage mechanism (DB tables vs. YAML/JSON config files) from the codebase.
- "Deduplication pre-checks" are mentioned as a base-layer capability but the document gives no detail on the algorithm or trigger point; flag as a gap.
- The document implies but does not state that JSON Schema is persisted in the database (vs. loaded from files at startup); the entity synthesis pass should confirm this from the ORM/migration sources.
- The relationship between "register operations" and "change operations" is used but not precisely distinguished — worth capturing in the glossary once clarified from code.
