---
title: Controlled List Management
type: source
slug: source-gitbook-pbms-features-controlled-list-management
sources:
  - gitbook/pbms/features/controlled-list-management.md
related:
  - entity-pbms
tags:
  - pbms
  - beneficiary-list
  - enrolment
  - disbursement
  - data-integrity
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 90cbd5f511cd69c9d9328d3826d066f413a06341dfd6962b9094b96c374159a7
source_urls:
  - 'https://docs.openg2p.org/latest/pbms/features/controlled-list-management'
---
## Origin

GitBook page at `gitbook/pbms/features/controlled-list-management.md`, part of the PBMS features documentation.

## Summary

PBMS enforces a controlled model for beneficiary list management: all lists are generated from registry data, and users cannot directly edit enrolment or disbursement lists. Any corrections must be made in the source registry first, after which PBMS regenerates the list. Multiple lists may be created within a cycle, but only one list can be approved per enrolment or disbursement cycle. Once a list is approved, no further lists can be created for that cycle, locking the cycle's data.

## Key claims

- Beneficiary lists in PBMS are always generated from registry data, not manually authored.
- Direct editing of enrolment or disbursement lists by users is not permitted.
- Changes to beneficiary data must be made in the registry; PBMS then generates a new list from the updated registry.
- Multiple lists can be created within a single cycle, but only one list may be approved per cycle.
- Once a list is approved for a cycle, no additional lists can be created for that cycle.

## Terminology introduced

- **Controlled list management** — PBMS's policy of restricting beneficiary list authorship to registry-derived generation, preventing direct user edits.
- **Enrolment cycle** — a bounded period during which an enrolment list is generated, approved, and locked.
- **Disbursement cycle** — a bounded period during which a disbursement list is generated, approved, and locked.

## Cross-references

- PBMS (Programme and Beneficiary Management System)
- Social Registry (the upstream data source for list generation)
- Enrolment and disbursement workflows within PBMS

## Notes for synthesis

The source is brief and does not describe the technical mechanism by which lists are generated from registry data (e.g., whether this is a pull, a snapshot, or a live query). The approval workflow and what "approved" state means in the data model are not elaborated. Entity synthesis for PBMS should flag these as gaps.
