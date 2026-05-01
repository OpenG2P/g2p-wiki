---
title: "Metadata-Driven Extensibility in the Registry Platform"
type: source
slug: source-gitbook-metadata-driven-extensibility
sources: [gitbook/products/registry/registry/features/metadata-driven-extensibility.md]
related: []
tags: [registry, low-code, metadata, extensibility, ingestion, orm, pydantic, json-schema, celery]
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook documentation page at `gitbook/products/registry/registry/features/metadata-driven-extensibility.md`, part of the OpenG2P Registry product documentation.

## Summary

The Registry platform is designed as a general-purpose registry engine that achieves domain extensibility through configuration and lightweight code rather than changes to its core. A Registry deployment is composed of named Registers — individual physical database tables — each accompanied by metadata entries that govern UI form layout, register operations, change operations, ingestion patterns, and payload transformation. Core capabilities (change logging, approvals, consent, versioning, deduplication, event publication) are implemented once in the Base Registry; domain-specific logic is expressed through JSON Schema UI definitions, ORM models, Pydantic schemas, custom validation rules, and custom UI widgets. The ingestion pipeline is equally metadata-driven: incoming payloads from external systems are matched, mapped, enriched, and routed via metadata templates, then processed asynchronously by Celery workers through the global Change Log engine.

## Key claims

- The Base Registry is a stable, minimalist runtime; domain implementations (e.g., an Agriculture Registry with Farmer, Crop, Land, Vehicle Registers) add only extensions without touching core code.
- Each Register corresponds to a single physical database table (e.g., `farmer_register`, `crop_register`, `land_register`).
- JSON Schema is the low-code entry point for UI development: it defines form layout, grouping, validation rules, and custom widget references, removing the need for React coding.
- ORM models (persistence) and Pydantic schemas (API boundary) are written manually by implementers as minimal Python classes; they are not auto-generated.
- Implementers inherit shared behavior — change logging, versioning, consent checks — from the Base Registry by extending its base classes.
- Custom business validation rules (cross-checks, field dependencies, ID proofing) are written in the service layer without modifying core logic.
- Custom UI widgets (lookup selectors, evidence upload controls, relation pickers, autocomplete dropdowns) are registered once and referenced by name in JSON Schema.
- Ingestion metadata defines: signature matching patterns, semantic mapping templates (Jinja / JSONPath), payload enrichment logic (e.g., follow-up calls when only a Person ID is present), and routing rules.
- Celery workers execute ingestion asynchronously; raw payloads are stored with verified signatures before mapping is applied.
- Mapped payloads flow through the global Change Log engine, triggering approval workflows and version updates.

## Terminology introduced

- **Registry** — the overall deployment comprising one or more Registers.
- **Register** — a single physical database table within a Registry (e.g., `farmer_register`).
- **Base Registry** — the core, domain-agnostic runtime providing shared capabilities.
- **Metadata entries** — database-stored records that define form layouts, register operations, change operations, ingestion patterns, and transformation templates for each Register.
- **JSON Schema (UI)** — the low-code form-definition mechanism used in place of hand-written React components.
- **Custom widgets** — reusable UI components registered once and referenced by name in JSON Schema.
- **Change Log engine** — the global mechanism through which all register mutations pass, triggering approvals and versioning.
- **Ingestion metadata** — configuration specifying how to match, map, enrich, and route external event payloads into register change operations.
- **Signature matching patterns** — metadata rules used to identify the sender and event type of an incoming payload.
- **Semantic mapping templates** — Jinja or JSONPath templates that transform incoming payloads into register change operations.

## Cross-references

- Social Registry / Agriculture Registry — example domain implementations built on the Base Registry.
- Civil Registries, DCI-based exchanges, UNDP standards — external systems whose payloads the ingestion pipeline must handle.
- Celery — asynchronous task queue used to execute ingestion workers.
- Change Log engine — core Base Registry component invoked by ingestion and direct register operations.
- Approval workflows — triggered by the Change Log engine after a change operation is applied.

## Notes for synthesis

- The page does not specify which database engine backs the Register tables; the entity synthesis pass should cross-reference deployment/helm sources.
- "Verified signatures" on raw ingestion payloads is mentioned but the signature scheme (HMAC, asymmetric, etc.) is not defined here.
- The distinction between "register operations" and "change operations" in metadata is implied but not formally defined in this document; synthesis should look for a complementary source that formalises these terms.
- No version or release tag is cited; confidence in implementation details (e.g., exact Celery integration) should remain high only if corroborated by repository sources.
