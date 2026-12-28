---
title: Registry vs Register — Base Registry Models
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
  - pbms
  - openg2p-registry-core
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: 1652507c4573cfffd227f03513f6d837b1e50358c19d893b1a8a539aa844331a
source_urls:
  - >-
    https://docs.openg2p.org/products/registry/registry/developer-zone/building-a-registry/concepts/registry-vs-register
---
## Origin

GitBook documentation page under the OpenG2P Registry developer zone, path `products/registry/registry/developer-zone/building-a-registry/concepts/registry-vs-register.md`.

## Summary

This page defines the terminological and architectural distinction between a **Registry** (a deployed registry instance) and a **Register** (an individual data store / model within that instance). It introduces the `RegisterPurposeEnum` enumeration from `openg2p-registry-core`, which classifies every data store into one of five types: `REGISTER`, `TABLE`, `PROGRAM_REGISTER`, `ACTIVITY`, and `CORE_TABLE`. The page focuses on the first three: `REGISTER` holds formally managed, functionally identified records (e.g., Farmer ID, Household ID); `TABLE` stores supporting, one-to-many attribute data linked to a register but carrying no functional identifier; and `PROGRAM_REGISTER` captures applications from individuals or households for a specific benefit program and typically feeds into eligibility evaluation by the Program and Benefit Management System (PBMS). All three register types (except TABLE) subject records to verification and approval workflows.

## Key claims

- A deployed OpenG2P registry instance is called a **Registry**; the data stores inside it are called **Registers**.
- Register purpose is typed via `RegisterPurposeEnum` defined in [`openg2p_registry_core/models/enum.py`](https://github.com/OpenG2P/registry-platform/blob/develop/core/openg2p-registry-core/src/openg2p_registry_core/models/enum.py) in the `openg2p-registry-core` module.
- Five register purpose types exist: `REGISTER`, `TABLE`, `PROGRAM_REGISTER`, `ACTIVITY`, `CORE_TABLE`.
- A single Registry instance may contain multiple Registers (e.g., a Household Registry can hold both a Household Register and an Individual Register).
- `REGISTER` records each receive a **functional identifier** (e.g., Farmer ID, Household ID); modifications are treated as **claims** subject to verification and approval workflows.
- `TABLE` records carry no functional identifier and always depend on a parent Register; they exist for one-to-many supporting attributes (e.g., utility subscriptions, education history).
- `PROGRAM_REGISTER` records collect applications for a specific benefit program, typically receive an Application ID, and undergo verification and approval before eligibility determination.
- `PROGRAM_REGISTER` commonly serves as the **base register for PBMS** eligibility rule evaluation.
- `TABLE` records are not directly used by PBMS; `REGISTER` records may provide the base population for programs.

## Terminology introduced

- **Registry** — a deployed instance of the registry platform (the whole system).
- **Register** — an individual managed data store (table/model) inside a Registry, typed by `RegisterPurposeEnum`.
- **RegisterPurposeEnum** — the enumeration in `openg2p-registry-core` that classifies register types.
- **REGISTER** (enum value) — a formally governed record set with functional identifiers and claim-based approval workflows.
- **TABLE** (enum value) — a supporting data structure for one-to-many attributes; no functional ID; no independent approval workflow.
- **PROGRAM_REGISTER** (enum value) — an application-collection data store tied to a benefit program; feeds PBMS eligibility evaluation.
- **ACTIVITY** (enum value) — an append-only event log (e.g., visits, sowings).
- **CORE_TABLE** (enum value) — platform-owned tables (e.g., scores); user adds only metadata rows.
- **Functional identifier** — a domain-specific ID assigned to each record in a Register (e.g., Farmer ID, Household ID, Application ID).
- **Claim** — the mechanism by which any change to a Register record is submitted; subject to documentation, verification, and approval.

## Cross-references

- `openg2p-registry-core` module (registry-platform repository, [`core/openg2p-registry-core`](https://github.com/OpenG2P/registry-platform/tree/develop/core/openg2p-registry-core))
- `RegisterPurposeEnum` in [`openg2p_registry_core/models/enum.py`](https://github.com/OpenG2P/registry-platform/blob/develop/core/openg2p-registry-core/src/openg2p_registry_core/models/enum.py)
- Activity Register feature page (`products/registry/registry/features/activity-register.md`)
- Program and Benefit Management System (PBMS)

## Notes for synthesis

- The distinction between Registry (instance) and Register (data store) is foundational vocabulary for all registry entity and concept pages; the glossary should capture this pairing explicitly.
- `ACTIVITY` and `CORE_TABLE` are mentioned but not fully described on this page; the Activity Register feature page contains the full `ACTIVITY` description.
- The page does not describe how `CORE_TABLE` differs operationally from `TABLE` beyond "platform owns it"; this is a potential gap worth flagging in entity synthesis.
- The claim that `PROGRAM_REGISTER` "commonly serves as the base register for PBMS" implies a cross-module dependency between the Registry platform and PBMS; this relationship should be captured in a comparison or flow page.
