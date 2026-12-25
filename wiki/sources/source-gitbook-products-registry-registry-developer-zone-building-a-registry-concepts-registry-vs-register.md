---
title: Registry vs Register — Terminology and Data Model Categories
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-vs-register
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/registry-vs-register.md
related: []
tags:
  - registry
  - register
  - data-model
  - terminology
  - pbms
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 1cbabfc886f11016e29c7d99bcd7837ef1c6b8c807a42dc04ab542e54d723fa1
source_urls:
  - https://docs.openg2p.org/products/registry/registry/developer-zone/building-a-registry/concepts/registry-vs-register
---
## Origin

GitBook developer-zone page at `products/registry/registry/developer-zone/building-a-registry/concepts/registry-vs-register.md`, part of the OpenG2P Registry platform documentation.

## Summary

The source draws a precise terminological distinction between a **Registry** (a deployed platform instance) and a **Register** (an individual data store or model within that instance). It then defines three register categories — `REGISTER`, `TABLE`, and `PROGRAM_REGISTER` — enumerated in [`g2p_register_metadata.py`](https://github.com/OpenG2P/registry-platform/blob/develop/core/openg2p-registry-core/src/openg2p_registry_core/models/g2p_register_metadata.py) within the `openg2p-registry-core` module. A `REGISTER` is a formally governed record set that assigns functional identifiers and subjects changes to claim-and-approval workflows. A `TABLE` stores supporting, one-to-many attributes for a parent register's records and carries no functional ID or independent workflow. A `PROGRAM_REGISTER` captures applications from individuals or households for a specific benefit program and typically serves as the base dataset for eligibility evaluation in the Program and Benefit Management System (PBMS).

## Key claims

- A deployed instance of the platform is called a **Registry**; individual data stores within it are called **Registers**.
- The platform enumerates three register kinds — `REGISTER`, `TABLE`, `PROGRAM_REGISTER` — defined in [`g2p_register_metadata.py`](https://github.com/OpenG2P/registry-platform/blob/develop/core/openg2p-registry-core/src/openg2p_registry_core/models/g2p_register_metadata.py) in the `openg2p-registry-core` module.
- `REGISTER` records are always assigned a **functional identifier** (e.g., Farmer ID, Household ID); every change is treated as a **claim** subject to verification and approval workflows.
- `TABLE` records have no functional identifier and no independent approval workflow; they are always subordinate to a parent register and represent one-to-many relationships (e.g., utility connections, education history).
- `PROGRAM_REGISTER` records represent submitted applications for a benefit program, carry an Application ID, and go through verification workflows before eligibility determination.
- A `PROGRAM_REGISTER` commonly serves as the **base register for PBMS** eligibility evaluation — program rules are evaluated against its records to determine which applicants qualify.
- A single registry instance can contain multiple registers (e.g., a Household Registry may hold both a Household Register and an Individual Register).

## Terminology introduced

- **Registry** — the deployed platform instance (not a data store).
- **Register** — an individual managed data store (table/model) within a registry instance; one of three typed categories.
- **REGISTER** — the primary entity register category; assigns functional IDs and uses claim/approval governance.
- **TABLE** — a supporting, non-governed data structure always linked to a parent REGISTER.
- **PROGRAM_REGISTER** — an application-capture register tied to a benefit program; feeds PBMS eligibility evaluation.
- **Functional identifier** — a domain-meaningful ID assigned to every record in a REGISTER or PROGRAM_REGISTER (e.g., Farmer ID, Application ID).
- **Claim** — a proposed change to a register record, requiring documentation and approval before being committed.

## Cross-references

- Registry platform (`openg2p-registry-core` module, [`g2p_register_metadata.py`](https://github.com/OpenG2P/registry-platform/blob/develop/core/openg2p-registry-core/src/openg2p_registry_core/models/g2p_register_metadata.py))
- Program and Benefit Management System (PBMS) — consumes PROGRAM_REGISTER as its base population for eligibility rules

## Notes for synthesis

- The three-way `REGISTER` / `TABLE` / `PROGRAM_REGISTER` taxonomy is the foundational data-model concept for the registry platform; any entity page for the registry should surface this distinction.
- The claim-and-approval governance model for `REGISTER` records is non-obvious and worth capturing explicitly in the entity or concept layer — it distinguishes this platform from simpler CRUD registries.
- The source links directly to the enumeration file on GitHub ([`g2p_register_metadata.py`](https://github.com/OpenG2P/registry-platform/blob/develop/core/openg2p-registry-core/src/openg2p_registry_core/models/g2p_register_metadata.py)) — the entity synthesis pass should verify the canonical location under `raw/repos/` if the repo has been ingested.

## Links in the source

- [openg2p-registry-core](https://github.com/OpenG2P/registry-platform/tree/develop/core/openg2p-registry-core)
