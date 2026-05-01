---
title: "Unified Registry Model"
type: source
slug: source-gitbook-unified-registry-model
sources: [gitbook/products/registry/registry/features/unified-registry-model.md]
related: []
tags: [registry, data-model, extensibility, low-code]
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook documentation page at `gitbook/products/registry/registry/features/unified-registry-model.md`, part of the OpenG2P Registry product documentation.

## Summary

The Base Registry implements a generic, extensible registry model designed to represent any domain entity — farmers, workers, students, land records, or institutions. A deployed instance is called a Registry and represents a domain context (e.g., Agriculture, Social Protection); within it, individual persisted datasets are called Registers, each with its own schema and change workflow but sharing uniform governance from the parent Registry. Data models are defined dynamically through metadata, materialised simultaneously as a JSON Schema (for UI form rendering), an ORM model (for PostgreSQL persistence), and a Pydantic schema (for validation and API representation). This three-layer unified model enables a low-code configuration experience where implementers declare attributes and constraints in metadata rather than writing code. The framework also supports hierarchical and relational data modeling, allowing a Registry record to reference child Registers via linked IDs.

## Key claims

- The Base Registry is domain-agnostic and can represent any entity type through metadata-driven configuration rather than hard-coded logic.
- A **Registry** is the deployed domain context; a **Register** is a specific persisted dataset (entity type) within that Registry.
- An Agriculture Registry example would contain a Farmer Register, a Crop Register, a Land Register, and a Vehicle Register.
- Each Register maintains its own schema, version history, and change workflow while inheriting lifecycle management from the parent Registry.
- The dynamic data model is expressed once and materialised across three layers: JSON Schema (UI forms), ORM model (PostgreSQL persistence), and Pydantic schema (validation and API).
- When a new Registry instance is created, the platform interprets the model metadata and automatically exposes the required APIs and change-request interfaces.
- Hierarchical relationships (e.g., a farmer with multiple land holdings, vehicles, or crop records) are expressed using linked IDs and surfaced in the UI via nested tabs.

## Terminology introduced

- **Registry** — the deployed domain-level instance (e.g., Agriculture Registry, Social Protection Registry).
- **Register** — a single structured dataset within a Registry, representing one entity type (e.g., Farmer Register, Crop Register).
- **Unified model / three-layer model** — the pattern of expressing a data model once and materialising it as JSON Schema, ORM model, and Pydantic schema simultaneously.
- **Low-code extensibility model** — metadata-driven configuration approach where domain fields, validation, and workflow rules are declared without modifying source code.

## Cross-references

- Base Registry platform
- PostgreSQL (persistence layer)
- Pydantic (validation and API schema library)
- JSON Schema (UI form rendering)
- ORM (object-relational mapping for PostgreSQL persistence)

## Notes for synthesis

- The source does not name the specific ORM framework used (e.g., SQLAlchemy); the entity page for the Registry should verify this from repository code.
- "Change request interfaces" are mentioned but not defined here; other sources in the Registry feature set likely explain the change-request workflow in detail.
- The three-layer materialisation pattern (JSON Schema + ORM + Pydantic) is a central architectural claim worth verifying against the codebase.
