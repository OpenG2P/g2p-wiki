---
title: Registry vs Register — Base Registry Models
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-vs-register
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/registry-vs-register.md
related:
  - entity-openg2p-registry-gen2-core
tags:
  - registry
  - register
  - data-model
  - developer-zone
  - pbms
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 74fc51977da92dc1e5e676414e887b2652b199ff14ead37d3df2f8148f88f289
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/building-a-registry/concepts/registry-vs-register
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/registry-vs-register.md`, part of the OpenG2P Registry developer zone documentation on building a registry.

## Summary

This source defines the terminology distinction between a **Registry** (the deployed platform instance) and a **Register** (an individual data store or model within that instance). It specifies three enumerated register categories — REGISTER, TABLE, and PROGRAM_REGISTER — that are defined in `g2p_register_metadata.py` within the `openg2p-registry-core` module. REGISTER is the formally governed core dataset that assigns functional identifiers; TABLE is a supporting one-to-many structure with no functional ID; PROGRAM_REGISTER captures benefit-program applications and typically feeds eligibility evaluation in the Program and Benefit Management System (PBMS). The source includes a comparison table summarising purpose, functional ID assignment, approval workflow, and relationship to PBMS for all three categories.

## Key claims

- A deployed registry instance is called a **Registry**; the individual data stores within it are called **Registers**.
- The three register categories (REGISTER, TABLE, PROGRAM_REGISTER) are defined as enumerations in [`g2p_register_metadata.py`](https://github.com/OpenG2P/openg2p-registry-gen2-core/blob/develop/openg2p-registry-core/src/openg2p_registry_core/models/g2p_register_metadata.py) in the `openg2p-registry-core` module.
- A **REGISTER** assigns a functional identifier (e.g., Farmer ID, Household ID) to every record and is subject to formal claim-based approval workflows.
- A single registry instance may contain multiple registers (e.g., a Household Registry may contain both a Household Register and an Individual Register).
- A **TABLE** stores supporting or repeating attributes for records in a register (one-to-many), does not assign functional identifiers, and does not have independent approval workflows.
- A **PROGRAM_REGISTER** collects applications from individuals or households for a specific benefit program, assigns an Application ID per record, and subjects applications to verification and approval workflows.
- PROGRAM_REGISTER commonly serves as the base register for benefit programs managed by the Program and Benefit Management System (PBMS), where eligibility rules are evaluated against its records.
- TABLE records cannot exist independently — they are always linked to a parent register.

## Terminology introduced

- **Registry** — a deployed instance of the OpenG2P registry platform.
- **Register** — an individual data store (table or model) within a registry instance; one of three typed categories.
- **REGISTER** — enumerated category: formally managed core dataset with functional IDs and approval workflows.
- **TABLE** — enumerated category: supporting one-to-many data structure without functional IDs.
- **PROGRAM_REGISTER** — enumerated category: application dataset for a specific benefit program, used as base input for PBMS eligibility evaluation.
- **Functional identifier** — a domain-meaningful ID assigned to each record in a REGISTER (e.g., Farmer ID, Household ID, Vehicle ID).
- **Claim** — a modification to a register record that must be supported by documentation and go through a verification/approval workflow.

## Cross-references

- `openg2p-registry-core` module (repository: `openg2p-registry-gen2-core`) — canonical location of the register category enumerations.
- Program and Benefit Management System (PBMS) — consumes PROGRAM_REGISTER as the base dataset for eligibility evaluation.
- OpenG2P Registry platform — the broader system within which Registry and Register concepts operate.

## Notes for synthesis

- The source references a specific file path (`g2p_register_metadata.py`) and repository (`openg2p-registry-gen2-core`) for the enumeration definitions — entity pages for the registry core module should point to this file.
- The claim-based approval workflow for REGISTER records is mentioned but not detailed here; further detail may exist in other developer-zone pages (e.g., change management or audit trail docs).
- The relationship between PROGRAM_REGISTER and PBMS eligibility evaluation is stated at a high level; synthesis passes covering PBMS should cross-reference this.
