---
title: "Registry vs Register"
type: concept
slug: concept-registry-vs-register
sources:
  - raw/gitbook/products/registry/registry/concepts.md
  - raw/gitbook/products/registry/registry/design/data-model.md
  - raw/gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/registry-vs-register.md
  - raw/gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/g2pregisterdefinition.md
  - raw/gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/base-models.md
related:
  - entity-openg2p-registry-gen2-core
  - entity-openg2p-registry-gen2-apis
  - entity-openg2p-registry-gen2-deployment
  - entity-farmer-registry
  - entity-national-social-registry
  - source-gitbook-products-registry-registry-concepts
  - source-gitbook-products-registry-registry-design-data-model
  - source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-and-register-metadata-g2pregisterdefinition
  - source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-base-models
  - source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-and-register-metadata-readme
  - concept-functional-id-generation
  - concept-change-management
  - concept-ingestion-pipeline
tags:
  - registry
  - gen2
  - data-model
  - concepts
  - terminology
created: 2026-05-02
updated: 2026-05-02
confidence: high
---

## Definition

In the OpenG2P Registry platform, a **Registry** is the deployed platform instance — the entire system including its API services, database, and UI. A **Register** is a formally managed dataset hosted within a Registry: it has its own identity, its own functional IDs for records, its own UI tabs and sections, and its own change-management workflow. A single Registry instance can host multiple Registers simultaneously. This distinction is foundational: configuration, ingestion, change management, and ID generation all operate at the Register level, not the Registry level. The `g2p_register_definitions` metadata table is the authoritative source of truth for what Registers (and related dataset types) exist within a Registry instance.

## Where it appears

- [[entity-openg2p-registry-gen2-core]] — the ingestion pipeline resolves a `register_id` during Stage 1 classification; every incoming payload targets a specific Register.
- [[entity-openg2p-registry-gen2-apis]] — the Staff Portal API exposes register-scoped endpoints (get/create/update register configuration, get pending request counts). The Beneficiary Portal API lets users retrieve registers and register sections by ID.
- [[entity-farmer-registry]] — ships two Registers: Farmer Register and Household Register, each with its own functional ID type and domain data model.
- [[entity-national-social-registry]] — ships two Registers: Individual Register and Household Register.
- [[source-gitbook-products-registry-registry-concepts]] — defines Registry, Register, Table, and Program Register at the platform level.
- [[source-gitbook-products-registry-registry-design-data-model]] — documents the abstract base class hierarchy that all domain Register models extend.
- [[source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-and-register-metadata-g2pregisterdefinition]] — documents the `g2p_register_definitions` table that stores all Register metadata.
- [[source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-base-models]] — documents the three primary ORM base classes (`G2PRegister`, `G2PTable`, `G2PProgramRegister`) that domain models must extend.

## Variants and decisions

The platform defines three dataset types, all declared in `g2p_register_definitions`:

| Type | Purpose | Functional IDs | UI tabs |
|---|---|---|---|
| `REGISTER` | Primary managed dataset (e.g. Farmer Register) | Yes — issued by ID Generator | Yes — rendered in Staff Portal |
| `TABLE` | Supporting lookup or reference data | No | No |
| `PROGRAM_REGISTER` | A Register linked to a programme context | Yes | Yes |

**Register vs Table choice:** When a domain designer needs structured reference data (e.g. crop types, livestock breeds) that records are linked to, they declare it as a `TABLE`. Only datasets with records that need foundational IDs and their own change-management lifecycle should be declared as `REGISTER` or `PROGRAM_REGISTER`.

**Registry configuration:** Each Registry instance has one record in `g2p_registry_configuration` (the `G2PRegistryConfiguration` table) that stores its name, branding, and theme — consumed by the Staff Portal UI for display. This is distinct from Register-level configuration.

**Parent-child register relationships:** The `g2p_register_definitions` table supports parent-child relationships between Registers (e.g. a Household Register may be the parent of an Individual Register), enabling hierarchical data structures within a single Registry.

**Meta-data seeding:** Register definitions, UI tabs, sections, attribute lookups, and data-model definitions are not created at runtime — they are loaded by the DB Seed Job from the domain extension package's SQL scripts before the Registry is operational. See [[source-gitbook-products-registry-registry-design-meta-data-seeding]].

## Related concepts

- [[concept-functional-id-generation]] — ID types are configured per Register; the ID Generator issues distinct ID series for each Register declared in `g2p_register_definitions`.
- [[concept-change-management]] — the change-request workflow operates at the Register level; each change request references a specific Register record.
- [[concept-ingestion-pipeline]] — Stage 1 classification maps incoming partner payloads to a specific `register_id`, routing data to the correct Register.
