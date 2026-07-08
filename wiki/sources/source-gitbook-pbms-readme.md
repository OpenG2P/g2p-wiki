---
title: PBMS README — Program and Beneficiary Management System
type: source
slug: source-gitbook-pbms-readme
sources:
  - gitbook/pbms/README.md
related:
  - entity-g2p-bridge
  - entity-pbms
tags:
  - pbms
  - social-protection
  - beneficiary-management
  - odoo
  - programs
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: f8197d0fae2b931f69745f637b0437b00e51b5dd883af49cf48edeacce8d7dcd
source_urls:
  - 'https://docs.openg2p.org/latest/pbms'
---
## Origin

GitBook page at `gitbook/pbms/README.md` — the top-level README for the PBMS module in the OpenG2P documentation.

## Summary

The Program and Beneficiary Management System (PBMS) is an OpenG2P component built on Odoo ERP/MIS (with Postgres as the database) that manages multiple social protection programs and their beneficiaries. It provides interfaces for program managers, frontline workers, and beneficiaries, and gives policymakers a high-level view of program performance and expenditure. PBMS handles the full benefit lifecycle: defining eligibility and entitlement rules (including Proxy Means Test), maintaining a Beneficiary Registry, processing disbursements, and connecting to payment systems. It is designed to interoperate with external registries, pulling data to avoid duplication and sharing data with other systems.

## Key claims

- PBMS is built on Odoo ERP/MIS and uses PostgreSQL as its underlying database.
- It supports management of multiple programs within a single system.
- Eligibility and entitlement rules, including Proxy Means Test (PMT), can be defined to automatically identify eligible beneficiaries.
- PBMS maintains a Beneficiary Registry (distinct from the Social Registry, which holds primary demographic data).
- It connects to payment systems (via G2P Bridge) to enable digital cash transfers.
- It offers a self-service portal for residents and supports SMS/email notifications to beneficiaries.
- Digitally signed e-Vouchers can be issued to beneficiaries.
- Beneficiary data can be shared with other systems in an interoperable fashion, and pulled from other registries to avoid duplicate data collection.
- The Social Registry is a separate module that holds primary demographic data; PBMS processes that data to generate disbursement lists.

## Terminology introduced

- **PBMS** — Program and Beneficiary Management System; the OpenG2P component for program and beneficiary management.
- **Proxy Means Test (PMT)** — an eligibility determination method supported by PBMS.
- **Beneficiary Registry** — the registry held within PBMS containing program-enrolled beneficiaries, distinct from the Social Registry.
- **G2P Bridge** — the component referenced for connecting PBMS to payment systems for digital cash transfers.
- **e-Vouchers** — digitally signed vouchers that PBMS can issue to beneficiaries.

## Cross-references

- Social Registry (separate module holding primary demographic data that PBMS draws from)
- G2P Bridge (payment integration layer)
- Odoo ERP/MIS (underlying platform)
- Self-service portal
- Notifications module (SMS and email)

## Notes for synthesis

- The source distinguishes clearly between the Social Registry (demographic data store) and the Beneficiary Registry (held within PBMS for program enrollees) — entity pages should preserve this distinction.
- The functional architecture diagram and benefit disbursement process flow diagram are referenced but not reproducible as text; synthesis passes should note that visual artefacts exist in the source.
- Several internal links point to `_archive/previous-generation/` paths, indicating some referenced functionality (self-service portal, e-vouchers, notifications, beneficiary registry pages) may be from a prior generation of the product — synthesis should verify whether these features exist in the current codebase.
