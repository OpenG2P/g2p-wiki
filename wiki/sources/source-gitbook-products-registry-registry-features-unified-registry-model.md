---
title: Unified Registry Model
type: source
slug: source-gitbook-products-registry-registry-features-unified-registry-model
sources:
  - gitbook/products/registry/registry/features/unified-registry-model.md
related:
  - entity-registry-platform
tags:
  - registry
  - data-model
  - extensibility
  - low-code
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 37e8032476c51a8501d42c3db440ec9eadc639da766091ba9e4ec8fc77d66774
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/features/unified-registry-model
---
## Origin

GitBook page at `products/registry/registry/features/unified-registry-model.md` in the OpenG2P documentation repository.

## Summary

The Base Registry implements a generic, extensible registry model that can represent any domain entity (farmers, students, land records, institutions) through metadata-driven configuration rather than hard-coded logic. A deployed instance is called a **Registry** (representing a domain context), and each persisted dataset within it is a **Register** (a specific entity type). The dynamic data model is expressed once in metadata and materialised across three layers simultaneously: a JSON Schema for UI form rendering, an ORM model for PostgreSQL persistence, and a Pydantic schema for validation and API representation. The framework also supports hierarchical and relational data modelling, allowing a registry record to reference one or more child registers through linked IDs exposed via nested UI tabs.

## Key claims

- The Base Registry is a generic, domain-agnostic platform; domain specificity is achieved by instantiating a registry instance with metadata configuration, not by modifying application source code.
- A **Registry** is the deployed domain context (e.g., Agriculture Registry); a **Register** is a specific data table within it (e.g., Farmer Register, Crop Register).
- Each Register maintains its own schema, version history, and change workflow, but inherits governance and lifecycle management from the parent Registry.
- Data models are defined once in metadata and materialised across three layers: JSON Schema (UI forms), ORM model (PostgreSQL persistence), and Pydantic schema (validation and API representations).
- Creating a new Registry instance automatically interprets the model metadata and exposes the required APIs and change-request interfaces consistently.
- Registry records support hierarchical relationships — a parent record can link to multiple child registers (e.g., farmer → land holdings, vehicles, family members, crop records).
- Relationships between records are expressed using linked IDs and surfaced in the UI as nested tabs.

## Terminology introduced

- **Registry** — a deployed domain context (e.g., Agriculture Registry, Social Protection Registry) that contains one or more Registers.
- **Register** — a persisted dataset within a Registry representing a distinct entity type, with its own schema and version history.
- **Dynamic Data Model** — metadata-driven definition of a Register's structure, eliminating the need for source code changes when modelling new domains.
- **Three-layer materialisation** — the pattern of expressing a data model once and instantiating it as JSON Schema, ORM model, and Pydantic schema simultaneously.
- **Low-code extensibility model** — the approach of configuring domain logic through metadata rather than writing business logic or CRUD operations.

## Cross-references

- Base Registry platform
- OpenG2P Registry product
- PostgreSQL (persistence layer)
- Change request interface (referenced as part of the automatically exposed surface when a Registry instance is created)

## Notes for synthesis

- The three-layer materialisation pattern (JSON Schema / ORM / Pydantic) is a key architectural invariant; entity pages for registry components should reference it.
- The Registry vs Register terminology distinction is operationally important and frequently confused — the glossary should capture it.
- The source does not name the specific metadata format used to declare data models; synthesis should cross-reference repository sources to identify whether this is YAML, JSON, or another format.
- The claim that "APIs and change request interfaces" are automatically exposed when a new Registry instance is created implies a registry-as-a-service provisioning pattern; this warrants investigation in the entity synthesis pass.
