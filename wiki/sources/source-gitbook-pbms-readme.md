---
title: PBMS README — Program and Beneficiary Management System Overview
type: source
slug: source-gitbook-pbms-readme
sources:
  - gitbook/pbms/README.md
related: []
tags:
  - pbms
  - social-protection
  - odoo
  - beneficiary-management
  - programs
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 1ab0612b60a518bf41d389c077d3efc5e49e5242f8f81d21c9d3ab0f57521c7b
source_urls:
  - 'https://docs.openg2p.org/latest/pbms'
---
## Origin

GitBook documentation page at `gitbook/pbms/README.md`, serving as the top-level introduction to the Program and Beneficiary Management System (PBMS) module of OpenG2P.

## Summary

The PBMS is OpenG2P's module for managing multiple social protection programs and their beneficiaries, providing interfaces for program managers, frontline workers, and beneficiaries. It is built on Odoo ERP/MIS with a PostgreSQL database, leveraging Odoo's module-extension model. Key capabilities include eligibility and entitlement rule definition (including Proxy Means Test), a beneficiary registry, digital cash transfers via G2P Bridge, a self-service portal, SMS/email notifications, e-voucher issuance, and interoperable data sharing with other registries. The primary demographic data lives in the Social Registry (a separate module), while PBMS handles programme processing and holds the Beneficiary Registry, culminating in a disbursement list.

## Key claims

- PBMS enables management of **multiple programs** within a single system.
- Built on **Odoo ERP/MIS**; underlying database is **PostgreSQL**.
- Supports **Proxy Means Test (PMT)** as an eligibility rule mechanism to automatically generate eligible beneficiaries.
- Maintains a **Beneficiary Registry** distinct from the Social Registry, which holds primary demographic data.
- Connects to payment systems via **G2P Bridge** for digital cash transfers.
- Provides a **self-service portal** for residents and **notifications** via SMS and email.
- Supports issuance of digitally signed **e-Vouchers**.
- Enables interoperable **data sharing** with other systems/departments and can pull data from other registries to avoid duplicate collection.
- The benefit disbursement process flows from Social Registry (demographics) → PBMS (eligibility processing, beneficiary registry) → disbursement list.

## Terminology introduced

- **PBMS** — Program and Beneficiary Management System; OpenG2P's module for social protection programme and beneficiary management.
- **Beneficiary Registry** — registry maintained within PBMS holding programme-enrolled beneficiaries (distinct from the Social Registry which holds general demographic data).
- **Proxy Means Test (PMT)** — an eligibility rule mechanism used to automatically determine beneficiary eligibility.
- **e-Vouchers** — digitally signed vouchers issued to beneficiaries as a disbursement mechanism.
- **Social Registry** — a separate OpenG2P module that holds primary demographic data, consumed by PBMS during processing.

## Cross-references

- Social Registry (separate module, source of primary demographic data)
- G2P Bridge (payment system integration for digital cash transfers)
- Self-service portal (beneficiary-facing interface)
- Odoo ERP/MIS (underlying platform)
- PostgreSQL (underlying database)

## Notes for synthesis

- The source references several archive paths (`_archive/previous-generation/...`) for features like PMT, beneficiary registry, self-service portal, notifications, and e-vouchers — these may be legacy documentation paths rather than actively maintained pages; entity synthesis should treat these feature descriptions as current capabilities but note the archive path provenance.
- The distinction between the **Social Registry** (demographics) and the **Beneficiary Registry** (PBMS-owned, programme-enrolled) is architecturally significant and should be surfaced explicitly in any entity page for PBMS and Social Registry.
- No version information or deployment topology details are provided in this source.
