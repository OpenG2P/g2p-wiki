---
title: GitBook SUMMARY.md — OpenG2P Documentation Table of Contents
type: source
slug: source-gitbook-summary
sources:
  - gitbook/SUMMARY.md
related: []
tags:
  - gitbook
  - documentation
  - structure
  - registry
  - pbms
  - table-of-contents
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: ead675cb49e9474352911a29f67026a8e7dbeec3ae7336b593eb7e1af90202df
source_urls:
  - null
---
## Origin

This is the top-level `SUMMARY.md` file from the OpenG2P GitBook documentation repository, located at `gitbook/SUMMARY.md`. It serves as the master table of contents for all published OpenG2P documentation.

## Summary

The SUMMARY.md is the navigational spine of the OpenG2P documentation, hierarchically organising all documentation pages under two top-level product areas visible in the ingested portion: **Registry** and **PBMS** (Program & Beneficiary Management System). The Registry section is extensive, covering the current OpenG2P Registry Platform (v1.x), several domain-specific registry implementations (Farmer, National Social, Disability, Crop Sown, Livestock, Agents, SPA), and an `_Archive` section containing the previous-generation Social Registry (Gen1) and earlier Odoo-based modules. The PBMS section mirrors this pattern, covering current features, design, deployment, developer zone, and an `_Archive` for the pre-consolidation, Odoo-based previous generation. The document is authoritative for the full scope and structure of OpenG2P's published knowledge base.

## Key claims

- The documentation is divided into **Products** as the primary top-level category, with Registry and PBMS being the two major products documented.
- The **OpenG2P Registry (Platform)** is the current-generation registry product, with sub-sections for Concepts, Features (~24 feature pages), Design (~40+ design pages), Developer Zone, Deployment, Extension, Versions, and Performance Benchmarks.
- Current Registry Platform is at versions **v1.0.0** and **v1.1.0**, with earlier v4.x versions archived.
- Domain-specific registries built on the platform include: **Farmer Registry**, **National Social Registry**, **Disability Registry**, **Crop Sown Registry**, **Livestock Registry**, **Agents Registry**, and **SPA Registry**.
- The `_Archive` under Registry contains the **Social Registry (Gen1)**, which used an Odoo-based architecture and covered features such as individuals/households, ODK importer, deduplication, ID integration (eSignet, Fayda), verifiable credentials, SPAR integration, and WebSub data sharing.
- PBMS current documentation covers Features (~14 feature pages), Design (high-level design through post-disbursement workflow), Deployment, Developer Zone (including Registry Addons, Registry Connectors, Country Implementation Guide), and Versions.
- PBMS `_Archive` contains a **Previous Generation** section with extensive Odoo module documentation covering program management, beneficiary management, eligibility, deduplication, enrolment, entitlement, disbursement cycles (cash, in-kind, e-voucher), self-service portal, notifications, ODK importer, MTS connector, service provider portal, and audit logs.
- Performance benchmarks are documented specifically for the Registry Platform, covering Staff API, Partner API, and Celery worker performance.
- The Registry Platform Developer Zone includes a multi-phase "Building a Registry" guide (Phase 1: build, Phase 2: sandbox, Phase 3: production) and detailed API documentation for Staff Portal, Partner, and Agent Portal APIs.
- The `_Archive` paths use the pattern `products/registry/registry/_archive/` and `products/pbms/_archive/`, signalling they should be excluded from primary synthesis per the ingest skip rule on `_Archive`.

## Terminology introduced

- **OpenG2P Registry (Platform)** — the current-generation registry product, distinct from the older "Social Registry (Gen1)"
- **Social Registry (Gen1)** — the archived previous-generation Odoo-based social registry
- **PBMS** — Program & Beneficiary Management System, the benefits delivery product
- **Staff Portal** — the administrative UI/API surface for registry and PBMS operations
- **Partner API** — the API surface for external partners interacting with the registry
- **Agent Portal** — a portal surface for field agents
- **Beneficiary Portal** — a self-service portal for beneficiaries
- **Registry vs Register** — a conceptual distinction documented in the Developer Zone
- **Intake Forms** — a mechanism for data entry into registries
- **Ingestion Pipeline / Outgestion Pipeline** — data import and export pipelines in the Registry Platform
- **Data Scopes** — a configuration concept for controlling data visibility, documented for Farmer, Crop Sown, and the core Registry
- **Completion Score** — a scoring mechanism for record completeness
- **PMT Score** (Proxy Means Test) — a welfare scoring mechanism used in the National Social Registry
- **WebSub** — an event publication and data-sharing mechanism
- **MTS Connector** — a previous-generation component for data transfer (archived)
- **G2P Bridge** — referenced in PBMS post-disbursement workflow design
- **AWE Integration** — an integration referenced in Registry design docs
- **Functional ID** — an identifier type with dedicated design and migration documentation
- **DCI** — a standard referenced in partner register search (DCI partner search)

## Cross-references

- OpenG2P Registry Platform (entity)
- PBMS / Program & Beneficiary Management System (entity)
- Social Registry Gen1 (archived entity)
- Farmer Registry (entity)
- National Social Registry (entity)
- Disability Registry (entity)
- Crop Sown Registry (entity)
- Livestock Registry (entity)
- Agents Registry (entity)
- SPA Registry (entity)
- eSignet (external system, referenced in ID integration)
- MOSIP / Fayda ID (external system, referenced in ID integration)
- SPAR (referenced as integration target from Social Registry)
- ODK (referenced as offline data collection tool)
- Keycloak (referenced in PBMS RBAC configuration)
- Inji (referenced in verifiable credentials issuance)
- WebSub (data-sharing mechanism)
- Celery (async task worker, referenced in Registry deployment and benchmarks)
- DCI (Data & Credential Interoperability standard, referenced in partner search)

## Notes for synthesis

- The file was truncated in the ingest; the PBMS `_Archive` Odoo modules section was cut mid-list. The full module list for the previous-generation PBMS is therefore incomplete in this summary.
- The `_Archive` sections (both `products/registry/registry/_archive/` and `products/pbms/_archive/`) should be skipped per the ingest manifest rule excluding `_Archive` paths. Synthesis passes should not create primary entity pages from archived content.
- The structure distinguishes **current-generation** (platform-based, Python/FastAPI) from **previous-generation** (Odoo-based) for both Registry and PBMS. This generational split is architecturally significant and should be surfaced in entity pages.
- Performance benchmarks are a notable documentation area unique to the Registry Platform — they are not present for PBMS, suggesting Registry has undergone more systematic performance characterisation.
- The "Building a Registry" developer guide implies a clear extension model — registries are built by extending the platform, not forking it. This is worth capturing in a concept page.
- Several design topics are marked as "(Proposal)" (e.g., Verification and Correction, Activity Register UI Configuration), indicating in-flight or aspirational design work rather than shipped features.
