---
title: Unified Registry Model
type: source
slug: source-gitbook-products-registry-registry-features-unified-registry-model
sources:
  - gitbook/products/registry/registry/features/unified-registry-model.md
related:
  - entity-farmer-registry
tags:
  - registry
  - data-model
  - extensibility
  - low-code
  - metadata-driven
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 37e8032476c51a8501d42c3db440ec9eadc639da766091ba9e4ec8fc77d66774
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/features/unified-registry-model
---
## Origin

GitBook page at `gitbook/products/registry/registry/features/unified-registry-model.md` in the OpenG2P documentation repository.

## Summary

The Base Registry implements a generic, extensible model that can represent any domain entity (farmers, workers, students, land records, institutions) without requiring code changes. The core concepts are a **Registry** (the deployed domain context, e.g., Agriculture) and a **Register** (a persisted dataset within that context, e.g., Farmer Register). Data model definitions are metadata-driven and materialised simultaneously across three layers: a JSON Schema for UI form rendering, an ORM model for PostgreSQL persistence, and a Pydantic schema for validation and API representation. The platform supports hierarchical and relational records — a farmer may own multiple land holdings, vehicles, or crop records — exposed through nested-tab UI patterns. The entire approach is designed to keep the core platform consistent while enabling a low-code configuration experience for domain implementers.

## Key claims

- The Base Registry is a generic, reusable registry platform; each deployment is called a **Registry** and each dataset within it is called a **Register**.
- A single Registry may contain multiple Registers with distinct schemas (e.g., an Agriculture Registry containing Farmer, Crop, Land, and Vehicle Registers).
- Each Register maintains its own schema, version history, and change workflow while inheriting uniform governance and lifecycle management from the parent Registry.
- Data models are defined once in metadata and materialised across three layers simultaneously: JSON Schema (UI forms), ORM model (PostgreSQL persistence), and Pydantic schema (API validation).
- No application source-code changes are required to define or extend a Register's data model; implementers declare attributes and constraints in metadata only.
- The framework supports hierarchical and relational data modeling — records can reference child registers — exposed through linked IDs and dynamic nested-tab UI patterns.
- The low-code extensibility model uses metadata-driven configuration rather than hard-coded logic, ensuring consistency across all registry manifestations.

## Terminology introduced

- **Registry** — the deployed domain-level instance of the Base Registry platform (e.g., Agriculture Registry, Social Protection Registry).
- **Register** — a persisted dataset of a specific entity type within a Registry (e.g., Farmer Register, Land Register).
- **Unified model** — the design principle that a single metadata definition drives JSON Schema, ORM, and Pydantic layers simultaneously.
- **Dynamic Data Model Definition** — the capability to define and alter Register schemas through metadata without modifying source code.
- **Hierarchical relationships** — the ability for a registry record to own or reference child records from other Registers.

## Cross-references

- Base Registry platform (the product this model is part of)
- PostgreSQL (persistence layer for ORM models)
- JSON Schema (used for dynamic UI form rendering)
- Pydantic (used for API validation and serialisation)
- Farmer Registry (cited as an example Agriculture Registry with Farmer, Crop, Land, and Vehicle Registers)

## Notes for synthesis

- The source does not reference specific table names, migration files, or code paths — entity synthesis should cross-reference repo migration files to ground the ORM claims.
- "Version history" and "change workflow" per Register are mentioned but not elaborated here; deeper detail may be in other features pages (e.g., change-management or audit-trail pages).
- The phrase "low-code configuration" is used but the exact mechanism for declaring metadata (config files, admin UI, API) is not specified in this page.
