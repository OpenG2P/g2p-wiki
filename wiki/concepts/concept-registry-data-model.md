---
title: Registry Data Model
type: concept
slug: concept-registry-data-model
sources:
  - source-gitbook-products-registry-registry-concepts
  - source-gitbook-products-registry-registry-design-data-model
  - >-
    source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-base-models
  - >-
    source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-and-register-metadata-g2pregisterdefinition
  - >-
    source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-and-register-metadata-g2pregisterschema
  - >-
    source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-and-register-metadata-g2pregistersection
  - >-
    source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-and-register-metadata-g2pregisteruitab
  - >-
    source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-configuration-g2pregistryconfiguration
related:
  - concept-change-management
  - concept-functional-id-generation
  - concept-registry-gen2-architecture
  - entity-openg2p-registry-gen2-core
  - entity-openg2p-registry-gen2-apis
tags:
  - data-model
  - register
  - orm
  - g2pregisterdefinition
  - metadata
  - registry
  - dynamic-config
created: 2026-05-06T00:00:00.000Z
updated: 2026-05-06T00:00:00.000Z
confidence: high
source_urls:
  - null
  - null
  - null
  - null
  - null
  - null
  - null
  - null
---
## Definition

The OpenG2P Registry Gen2 data model is built on a small hierarchy of abstract base ORM classes that every domain register extends. At the top is `G2PRegister` (individual records — persons, farmers), `G2PTable` (supporting lookup/configuration datasets), and `G2PProgramRegister` (programme-enrolment records linking registrants to programmes). Above the ORM layer sits a parallel **metadata table layer** that drives all dynamic platform behaviour: register discovery, UI rendering, API routing, and functional ID assignment. `g2p_register_definitions` is the principal metadata table — every dataset (REGISTER, TABLE, or PROGRAM_REGISTER) must have a row there before it is visible to the platform. UI configuration is layered as tabs (`g2p_register_ui_tabs`) → sections (`g2p_register_sections`) → widgets (JSON schema, per section), so a register's form layout can be changed by editing metadata rows without code deployment. Registry instance identity and branding live in `g2p_registry_configuration`. This metadata-first design means new domain models can be added by supplying extension Python packages and seeding metadata rows — the pattern exploited by the thin-wrapper registries.

## Where it appears

- [[source-gitbook-products-registry-registry-concepts]] — defines the foundational vocabulary: Registry (a deployed platform instance), Register (a formally managed dataset with functional IDs), Table (supporting dataset), ProgramRegister (programme-enrolment link)
- [[source-gitbook-products-registry-registry-design-data-model]] — specifies abstract base class hierarchy (`G2PRegister`, `G2PTable`, `G2PProgramRegister`) and the metadata tables
- [[source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-base-models]] — documents the three primary base ORM models and their core attributes (internal ID, functional ID, lifecycle state, programme linkage)
- [[source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-and-register-metadata-g2pregisterdefinition]] — `g2p_register_definitions`: principal metadata store; every dataset must have a row; register type (`REGISTER`/`TABLE`/`PROGRAM_REGISTER`) and parent-child relationships defined here
- [[source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-and-register-metadata-g2pregisteruitab]] — `g2p_register_ui_tabs`: tab definitions; only applicable to REGISTER and PROGRAM_REGISTER types
- [[source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-and-register-metadata-g2pregistersection]] — `g2p_register_sections`: one section = one logical group of attributes; only one section modified at a time in change requests
- [[source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-and-register-metadata-g2pregisterschema]] — `G2PRegisterSchema`: JSON-based dynamic configuration schemas for registers; separate from ORM models
- [[source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-configuration-g2pregistryconfiguration]] — `g2p_registry_configuration`: high-level identity and branding per registry instance; consumed by the Staff Portal UI for theming and labelling

## Variants and decisions

- **Metadata-driven UI** — the tab/section/widget configuration stored in metadata tables drives the Staff Portal UI rendering via the `@openg2p/registry-widgets` library ([[entity-openg2p-registry-gen2-ui-widgets]]). Changing a form layout is an admin operation (editing metadata rows), not a code deployment.
- **Three dataset types** — REGISTER (primary domain records, has functional IDs), TABLE (supporting lookup data, no functional IDs), PROGRAM_REGISTER (enrolment records linking registrants to programmes). Domain extensions choose the appropriate base class.
- **Section-level mutation granularity** — change requests operate at the section level, not the record level. A section update replaces all fields within that section atomically. This simplifies conflict resolution and audit trail granularity.
- **`g2p_register_definitions` as registry discovery** — the platform discovers all available registers by querying this table at runtime, not by inspecting Python class definitions or migration files. This enables dynamic register registration at install time via the db-seed job.

## Related concepts

- [[concept-change-management]] — change requests reference registers and sections from this data model
- [[concept-functional-id-generation]] — functional IDs are an attribute of REGISTER-type records
- [[entity-openg2p-registry-gen2-ui-widgets]] — the widget library renders sections and their JSON-schema widget configs from this metadata layer
