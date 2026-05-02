---
title: "Registry vs Register"
type: concept
slug: concept-registry-vs-register
sources:
  - raw/gitbook/products/registry/registry-developer-zone/building-a-registry/concepts/registry-vs-register.md
  - raw/gitbook/products/registry/registry-concepts.md
  - raw/gitbook/products/registry/registry-features/unified-registry-model.md
  - raw/gitbook/products/registry/registry-developer-zone/building-a-registry/concepts/registry-and-register-metadata/g2pregisterdefinition.md
  - raw/gitbook/products/registry/registry-developer-zone/building-a-registry/deployment-design.md
related:
  - source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-vs-register
  - source-gitbook-products-registry-registry-concepts
  - source-gitbook-products-registry-registry-features-unified-registry-model
  - source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-and-register-metadata-g2pregisterdefinition
  - source-gitbook-products-registry-registry-developer-zone-building-a-registry-deployment-design
  - entity-farmer-registry
  - entity-national-social-registry
  - entity-openg2p-registry-gen2-core
  - entity-openg2p-registry-gen2-deployment
  - concept-metadata-driven-extensibility
  - concept-functional-id-generation
  - concept-change-management
tags:
  - registry
  - concept
  - data-model
  - terminology
created: 2026-05-02
updated: 2026-05-02
confidence: high
---

## Definition

In OpenG2P, a **Registry** is the deployed platform instance — the running system that hosts one or more domain-specific datasets, provides the staff and partner API surfaces, manages authentication, and enforces governance rules. A **Register** is an individual, formally managed dataset within that Registry instance: it has a defined schema, issues foundational IDs to its records, and participates in change-request governance. The distinction matters because a single Registry deployment (e.g., a national social registry) can host multiple Registers (e.g., an Individual Register and a Household Register), each with its own lifecycle, schema, UI configuration, and ID sequence, while sharing all infrastructure. Three enumerated register categories further refine this: `REGISTER` (entities that receive a functional ID and participate in full change-request governance), `TABLE` (peripheral supporting data such as lookup values or geographic references, without functional IDs), and `PROGRAM_REGISTER` (a join that links a Register to a specific programme, enabling programme-scoped enrolment tracking).

## Where it appears

- [[entity-farmer-registry]] — deploys one Registry containing a Farmer Register and a Household Register, both typed `REGISTER`, each with distinct functional ID sequences.
- [[entity-national-social-registry]] — deploys one Registry containing an Individual Register and a Household Register.
- [[entity-openg2p-registry-gen2-core]] — the ingestion pipeline routes data to a specific Register within the hosting Registry, identified by `register_id` derived from `IncomingModelSemanticPatterns`.
- [[entity-openg2p-registry-gen2-deployment]] — the DB Seed job populates the `g2p_register_definitions` table, which is the canonical metadata store for all Registers within a deployed Registry.
- [[source-gitbook-products-registry-registry-concepts]] — defines the full vocabulary: Registry, Register, Table, Program Register, functional IDs.
- [[source-gitbook-products-registry-registry-features-unified-registry-model]] — describes the generic extensible model that represents any domain entity without code changes; the core concepts are Registry (the domain context) and Register (the dataset within it).
- [[source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-vs-register]] — the authoritative developer-facing definition of the distinction.
- [[source-gitbook-products-registry-registry-developer-zone-building-a-registry-deployment-design]] — works through a Household Registry example, distinguishing which entities should be typed as REGISTER (receives functional ID) vs TABLE (peripheral supporting data).
- [[source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-and-register-metadata-g2pregisterdefinition]] — documents the `g2p_register_definitions` table that persists the metadata for every Register (and Table and Program Register) in the system.

## Variants and decisions

**REGISTER vs TABLE:** Domain implementers must decide, for each dataset they add, whether it warrants a functional ID and full change-request governance (→ REGISTER) or whether it is reference/lookup data that does not need its own identity (→ TABLE). Land parcels and crop records in the Farmer Registry are associated with a Farmer or Household Register record; whether they are themselves typed REGISTER or TABLE depends on whether they should receive independent functional IDs. This decision affects storage schema, ID generator configuration, and the UI tab structure rendered by the Staff Portal.

**PROGRAM_REGISTER:** A PROGRAM_REGISTER links an existing Register to a social programme. The same Individual Register can be linked to multiple programmes via multiple PROGRAM_REGISTER records. Implementers must decide which programmes are tracked in the registry vs tracked in a separate programme management system.

**Multiple Registers per deployment:** A single Registry deployment can host many Registers. The seed SQL loaded by the DB Seed job at install time determines which Registers and Tables are present. Domain extensions (e.g., `farmer-extension`, `nsr-extension`) supply this seed SQL. Adding a new Register to an existing deployment requires a new seed SQL run and potentially an ID Generator type declaration; it does not require redeploying the base platform.

**Parent-child Register relationships:** The `g2p_register_definitions` table carries a parent-child relationship field, allowing hierarchical Register structures (e.g., Household as a parent of Individual records). The exact semantics of this relationship are not fully documented in available sources.

## Related concepts

- [[concept-metadata-driven-extensibility]] — the platform's ability to add new Registers by supplying metadata (ORM models + seed SQL) rather than modifying core code is the mechanism that makes the Registry vs Register distinction practically useful.
- [[concept-functional-id-generation]] — functional IDs are issued per Register type; the Register category (REGISTER vs TABLE) determines whether a dataset participates in ID generation.
- [[concept-change-management]] — change requests are scoped to a specific Register; the REGISTER category is what enables change-request governance for a dataset.
