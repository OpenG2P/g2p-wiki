---
title: Unified Registry Model
type: source
slug: source-gitbook-products-registry-registry-features-unified-registry-model
sources:
  - gitbook/products/registry/registry/features/unified-registry-model.md
related: []
tags:
  - registry
  - data-model
  - base-registry
  - extensibility
created: 2026-05-01T00:00:00.000Z
updated: 2026-05-01T00:00:00.000Z
confidence: high
source_hash: 37e8032476c51a8501d42c3db440ec9eadc639da766091ba9e4ec8fc77d66774
---
## Origin

GitBook page at `gitbook/products/registry/registry/features/unified-registry-model.md` describing the unified registry model in the OpenG2P Base Registry product.

## Summary

The Base Registry implements a generic, extensible registry model that can be instantiated for any domain (farmers, students, land records, institutions, etc.). A deployed instance is called a **Registry** and holds multiple **Registers**, each storing structured records for a distinct entity type. The data model for each Register is defined dynamically through metadata that is materialised simultaneously as a JSON Schema (UI forms), an ORM model (PostgreSQL persistence), and a Pydantic schema (validation and API). This low-code approach lets implementers declare attributes and constraints in metadata rather than writing code. Registers also support hierarchical relationships, allowing a parent record to link to multiple child registers via linked IDs and nested UI tabs.

## Key claims

- The Base Registry uses a single core architecture that can represent any domain entity type without changes to application source code.
- A **Registry** is the deployed domain-level instance (e.g., Agriculture Registry); a **Register** is a specific dataset within that instance (e.g., Farmer Register, Crop Register).
- Data model definition is metadata-driven and materialised across three layers: JSON Schema (UI), ORM model (PostgreSQL), and Pydantic schema (API/validation).
- When a new Registry instance is created, the platform interprets model metadata and automatically exposes the required APIs and change-request interfaces consistently across all Registers.
- Each Register maintains its own schema, version history, and change workflow while inheriting uniform governance and lifecycle management from the parent Registry.
- Hierarchical relationships are supported: a registry record can link to multiple child registers, expressed via linked IDs and surfaced in the UI as nested tabs.

## Terminology introduced

- **Registry** — the deployed domain-level instance of the Base Registry platform (e.g., Agriculture Registry, Social Protection Registry).
- **Register** — a specific persisted dataset within a Registry, representing one entity type with its own schema and workflow (e.g., Farmer Register, Land Register).
- **Dynamic Data Model Definition** — the metadata-driven mechanism by which Register structure is declared once and materialised across JSON Schema, ORM, and Pydantic layers without code changes.

## Cross-references

- Base Registry platform (the product this feature belongs to)
- PostgreSQL (persistence layer for ORM models)
- Pydantic (used for API validation schemas)
- OpenG2P Social Registry (a domain-specific instantiation of the Registry model)

## Notes for synthesis

- The source describes the model but does not reference specific file paths for the ORM definitions, migration files, or metadata configuration format — entity synthesis should locate these in the repository source.
- The phrase "low-code extensibility model" is used but the exact configuration interface (UI or file-based) is not described in this source; further sources may clarify.
