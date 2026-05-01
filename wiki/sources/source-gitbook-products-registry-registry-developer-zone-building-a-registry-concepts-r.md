---
title: 'Registry vs Register: Base Registry Models'
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-r
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/registry-vs-register.md
related: []
tags:
  - registry
  - register
  - data-model
  - pbms
  - openg2p-registry-core
created: 2026-05-01T00:00:00.000Z
updated: 2026-05-01T00:00:00.000Z
confidence: high
source_hash: 74fc51977da92dc1e5e676414e887b2652b199ff14ead37d3df2f8148f88f289
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/registry-vs-register.md`, part of the OpenG2P Registry developer documentation.

## Summary

This source defines the terminology distinction between a **Registry** (a deployed instance) and a **Register** (an individual data store within that instance). It classifies registers into three enumerated categories — REGISTER, TABLE, and PROGRAM_REGISTER — as defined in `g2p_register_metadata.py` within the `openg2p-registry-core` module. REGISTERs are formally managed record sets with functional identifiers and approval workflows. TABLEs are supporting structures for one-to-many attributes without functional identifiers. PROGRAM_REGISTERs collect benefit program applications and serve as the base dataset for PBMS eligibility evaluation. A single registry instance may contain multiple registers of different types.

## Key claims

- A deployed instance is called a **Registry**; individual data stores within it are called **Registers**.
- Register categories are defined as enumerations in `g2p_register_metadata.py` in the `openg2p-registry-core` module: `REGISTER`, `TABLE`, and `PROGRAM_REGISTER`.
- A REGISTER assigns a **functional identifier** to every record (e.g., Farmer ID, Household ID, Vehicle ID).
- Changes to REGISTER records are treated as **claims** and must go through verification and approval workflows.
- A TABLE stores supporting or repeating attributes linked to a parent REGISTER and never has a functional identifier of its own.
- TABLEs cannot exist independently — they are always linked to a parent register.
- A PROGRAM_REGISTER collects applications for a specific benefit program within a defined date range.
- PROGRAM_REGISTER records undergo verification and approval workflows before eligibility determination.
- PROGRAM_REGISTER commonly serves as the **base register for PBMS** eligibility rule evaluation.
- A single registry instance may contain multiple registers (e.g., a Household Registry may include both a Household Register and an Individual Register).

## Terminology introduced

- **Registry** — a deployed registry instance in the OpenG2P platform.
- **Register** — an individual data store (table or model) within a Registry that holds records.
- **REGISTER** — enumerated category: a formally managed record set defining the core purpose of a registry, with functional identifiers and approval workflows.
- **TABLE** — enumerated category: a supporting data structure for one-to-many attributes linked to a REGISTER record; no functional identifier.
- **PROGRAM_REGISTER** — enumerated category: a data store for collecting benefit program applications; used as the base for PBMS eligibility evaluation.
- **Functional identifier** — a domain-specific ID assigned to each record in a REGISTER (e.g., Farmer ID, Household ID).
- **Claim** — a modification to a register record that requires supporting documentation and undergoes approval.

## Cross-references

- `openg2p-registry-core` module (GitHub: `OpenG2P/openg2p-registry-gen2-core`)
- `g2p_register_metadata.py` — canonical definition of register category enumerations
- Program and Benefit Management System (PBMS) — consumes PROGRAM_REGISTER as base dataset for eligibility evaluation

## Notes for synthesis

- The source is developer-facing documentation; it describes the data model layer rather than the UI or API surface.
- The distinction between REGISTER and TABLE (functional ID vs. none; independent vs. dependent) is a key design invariant worth surfacing in entity pages for the registry core module.
- PROGRAM_REGISTER's dual role — as an application intake mechanism and as a PBMS base dataset — is an important integration point between the Registry and PBMS subsystems.
