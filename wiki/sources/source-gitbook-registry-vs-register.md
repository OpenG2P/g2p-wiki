---
title: "Registry vs Register — Terminology and Register Categories"
type: source
slug: source-gitbook-registry-vs-register
sources: [gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/registry-vs-register.md]
related: []
tags: [registry, register, pbms, terminology, data-model]
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/registry-vs-register.md`, part of the OpenG2P Registry developer-zone documentation.

## Summary

This source defines the terminology distinction between a **Registry** (a deployed instance) and a **Register** (an individual data store within that instance). The platform enumerates three register categories — REGISTER, TABLE, and PROGRAM_REGISTER — as defined in `g2p_register_metadata.py` inside the `openg2p-registry-core` module. A REGISTER is a formally governed record set that assigns functional identifiers and drives the core purpose of a registry; a TABLE is a supporting structure for one-to-many attributes of register records and carries no functional identifier; a PROGRAM_REGISTER captures applications for a specific benefit program and typically serves as the base dataset for eligibility evaluation by the Program and Benefit Management System (PBMS). All three categories are summarised in a comparison table covering purpose, functional ID assignment, approval workflows, and relationship to the broader registry and PBMS.

## Key claims

- A deployed instance of the registry platform is called a **Registry**; the individual data stores within it are called **Registers**.
- Register categories are defined as enumerations in `openg2p-registry-core/src/openg2p_registry_core/models/g2p_register_metadata.py` in the `openg2p-registry-gen2-core` repository.
- The three register categories are: `REGISTER`, `TABLE`, and `PROGRAM_REGISTER`.
- A REGISTER assigns a functional identifier to every record (e.g., Farmer ID, Household ID, Vehicle ID) and is subject to claim-based approval workflows.
- A single registry instance can contain multiple registers (e.g., a Household Registry may hold both a Household Register and an Individual Register).
- A TABLE does not assign functional identifiers; it stores supporting or repeating attributes linked to a parent register record in a one-to-many relationship.
- A PROGRAM_REGISTER collects applications from individuals or households for a specific benefit program within a defined application window, assigns an Application ID, and undergoes verification and approval workflows.
- A PROGRAM_REGISTER commonly serves as the base register for eligibility evaluation by the Program and Benefit Management System (PBMS).
- TABLEs do not participate directly in PBMS program processing; REGISTERs may provide the base population for programs.

## Terminology introduced

- **Registry** — a deployed registry instance on the OpenG2P platform.
- **Register** — an individual, formally managed data store (table or model) within a Registry.
- **REGISTER** (enum value) — a register category representing the core, formally governed record set of a registry; assigns functional identifiers.
- **TABLE** (enum value) — a register category for supporting one-to-many attribute data linked to a parent REGISTER; no functional identifiers.
- **PROGRAM_REGISTER** (enum value) — a register category for collecting benefit-program applications; typically the base dataset for PBMS eligibility evaluation.
- **Functional identifier** — a domain-specific ID (e.g., Farmer ID, Household ID) assigned to each record in a REGISTER or PROGRAM_REGISTER.
- **Claim** — any modification to a register record, which must be supported by documentation and go through an approval workflow.
- **Application ID** — the functional identifier assigned to each record in a PROGRAM_REGISTER.

## Cross-references

- `openg2p-registry-gen2-core` repository (GitHub: OpenG2P/openg2p-registry-gen2-core)
- `openg2p-registry-core` module within `openg2p-registry-gen2-core`
- `g2p_register_metadata.py` — canonical definition of the three register-category enumerations
- Program and Benefit Management System (PBMS) — consumes PROGRAM_REGISTER records for eligibility evaluation

## Notes for synthesis

- The source references a `develop` branch URL for `g2p_register_metadata.py`; the entity page should pin to a commit SHA when available rather than a branch ref.
- The term "Register" is overloaded: it refers both to the general concept of a data store and to the specific `REGISTER` enum value. Synthesis passes should disambiguate consistently.
- No mention of how TABLEs relate to approval workflows in isolation — the source states they "follow the parent register's processes" but does not elaborate; this is a potential gap for the entity page.
