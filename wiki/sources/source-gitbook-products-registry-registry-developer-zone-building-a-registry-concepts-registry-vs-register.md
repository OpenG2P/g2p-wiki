---
title: Registry vs Register — Base Registry Models
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-vs-register
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/registry-vs-register.md
related:
  - entity-pbms
  - entity-registry-platform
tags:
  - registry
  - register
  - data-model
  - terminology
  - openg2p-registry-gen2
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 74fc51977da92dc1e5e676414e887b2652b199ff14ead37d3df2f8148f88f289
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/building-a-registry/concepts/registry-vs-register
---
## Origin

GitBook page at `products/registry/registry/developer-zone/building-a-registry/concepts/registry-vs-register.md` in the OpenG2P documentation repository.

## Summary

This page defines the two-level naming convention used across the OpenG2P Registry platform: a deployed instance is called a **Registry**, while the individual data stores it contains are called **Registers**. Registers are classified into exactly three categories — `REGISTER`, `TABLE`, and `PROGRAM_REGISTER` — defined as enumerations in `g2p_register_metadata.py` inside the `openg2p-registry-core` module. A `REGISTER` is a formally governed record set that defines the primary purpose of a registry instance and assigns functional identifiers to each record. A `TABLE` stores supporting or repeating attributes for records in a register (one-to-many) but carries no functional identifier and has no independent approval workflow. A `PROGRAM_REGISTER` captures applications from individuals or households for a specific benefit program, assigns application identifiers, and feeds the Program and Benefit Management System (PBMS) eligibility evaluation.

## Key claims

- A deployed instance is called a **Registry**; its constituent data stores are called **Registers**.
- The three register categories — `REGISTER`, `TABLE`, `PROGRAM_REGISTER` — are defined as enumerations in `openg2p-registry-core/src/openg2p_registry_core/models/g2p_register_metadata.py`.
- A single registry instance may contain multiple registers (e.g., a Household Registry containing both a Household Register and an Individual Register).
- `REGISTER` records are assigned functional identifiers (Farmer ID, Household ID, Vehicle ID, etc.); `TABLE` records are not.
- Modifications to records in a `REGISTER` are treated as **claims** and go through formal verification and approval workflows.
- `TABLE` records follow the parent register's approval processes and cannot exist independently.
- `PROGRAM_REGISTER` records also undergo verification and approval workflows before eligibility determination.
- A `PROGRAM_REGISTER` typically serves as the base dataset for PBMS eligibility evaluation.
- `TABLE` entries are not directly used by PBMS programs.

## Terminology introduced

- **Registry** — a deployed registry instance on the OpenG2P platform.
- **Register** — an individual data store (table or model) within a registry instance; one of three typed categories.
- **REGISTER** — the register category representing formally governed, primary-entity record sets with functional identifiers.
- **TABLE** — the register category for supporting/repeating attributes linked to a parent register; no functional identifier, no independent workflow.
- **PROGRAM_REGISTER** — the register category for benefit-program application datasets; assigns application identifiers and feeds PBMS eligibility rules.
- **Functional identifier** — a registry-assigned ID for each record in a REGISTER (e.g., Farmer ID, Household ID).
- **Claim** — the mechanism by which any modification to a register record is submitted for verification and approval.

## Cross-references

- `openg2p-registry-core` module (repository: `openg2p-registry-gen2-core`)
- Program and Benefit Management System (PBMS)
- `g2p_register_metadata.py` (enumeration file defining the three register categories)

## Notes for synthesis

- The three-way `REGISTER` / `TABLE` / `PROGRAM_REGISTER` classification is the canonical data-model vocabulary for all registry entity pages; entity and concept synthesis passes should use this terminology precisely.
- The claim-and-approval workflow pattern is described at a conceptual level here; the implementation mechanics are not covered in this source — a deeper synthesis pass should locate the workflow engine source files to fill that gap.
- The relationship between `PROGRAM_REGISTER` and PBMS is stated but not elaborated; the nature of how eligibility rules reference program register records warrants a cross-reference to PBMS entity pages.
