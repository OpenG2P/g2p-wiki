---
title: GitBook Documentation — Table of Contents (SUMMARY.md)
type: source
slug: source-gitbook-summary
sources:
  - gitbook/SUMMARY.md
related: []
tags:
  - gitbook
  - documentation
  - structure
  - table-of-contents
  - registry
  - pbms
  - spar
  - g2p-bridge
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 4142792ca25c21eac835236b64bdb978e03cd22d1a4da1fd5cd2b60a2ed4962a
source_urls:
  - 'https://docs.openg2p.org/latest/SUMMARY'
---
## Origin

GitBook documentation root at `gitbook/SUMMARY.md` — the master table of contents for the entire OpenG2P documentation site, enumerating every page and its hierarchical path.

## Summary

The SUMMARY.md is the structural index of the OpenG2P GitBook documentation. It reveals four top-level product areas: Registry (Gen2 platform), PBMS (Program and Benefit Management System), SPAR (Social Payments Account Registry), and G2P Bridge. Each product is documented with features, design specifications, developer zone, deployment guides, and versioned release notes. The Registry section carries a substantial `_Archive` subtree covering the previous Odoo-based Social Registry (Gen1) and its associated Odoo module library. The PBMS section similarly contains a `Previous Generation` subtree documenting the earlier Odoo-based implementation with its full Odoo module inventory. The structure makes explicit which product documentation is current (Gen2) versus archived (Gen1/previous generation).

## Key claims

- The documentation is organised around four distinct products: OpenG2P Registry (Platform), PBMS, SPAR, and G2P Bridge.
- The Registry (Gen2) documentation covers 17 named feature areas including Unified Registry Model, Change Management & Approval Workflow, Ingestion Pipeline, Outgestion Pipeline, Consent-Aware Data Sharing, Deduplication, RBAC, Metadata-Driven Extensibility, Standards Compliance, and Cloud-Native Deployment.
- Registry Gen2 design docs exist for: Tech Architecture, Data Model, Meta Data Seeding, Change Management, Ingestion Pipeline, Outgestion Pipeline, Encryption at Rest, Partner APIs, Deduplication, VC Issuance, Registrant Auth OIDC, UI Engineering (widget library + reference), Score Computation framework, Functional ID generation, Audit trail for Write Operations, Registry themes, Completion Score, Dynamic languages, Intake Forms, Record level permissions, and AWE Integration.
- Registry Gen2 has a Developer Zone with: Organisation of Codebase, Building a Registry (concepts + step-by-step guide + deployment design), Developer Install (Staff Portal UI/API, Beneficiary Portal API, Partner API, Celery Beat Producers, Celery Workers), API Documentation (versions 1.0.0 and 1.1.0 covering Staff Portal API and Partner API), and Non-Functional Requirements.
- Registry Gen2 release notes cover v4.0.0 and v4.1.0; deployment docs cover Helm Chart 4.x, Post-Installation, and Upgrade Guide.
- A dedicated Use Case Implementation page exists for Registry under `products/registry/registry/use-case-implementation.md`.
- The Registry `_Archive` contains the full Social Registry (Gen1) documentation including features, deployment (Helm 2.x and 3.x), and developer zone with Odoo modules.
- Farmer Registry and National Social Registry (with PMT Score) are documented as sibling products alongside the platform Registry.
- PBMS (current Gen2) features include: Decoupled yet Registry-Aware, Support for Multiple Registries, Rule-Driven Processing, Multi-Goods & Multi-Services Support, Dual Cycle Management, Warehouses & Agencies, Verification Workflows, Controlled List Management, Sponsor Bank and Warehouse/Agency integration, Reconciliation, and Reporting & Dashboards.
- PBMS Previous Generation has an extensive Odoo module inventory (~40+ individual module docs) covering registry, programs, entitlement, payments, notifications, VCI, and ODK integration.
- SPAR is documented with features (SPAR Mapper, Beneficiary Portal), deployment, user guides, development (testing including unit/functional/performance, developer install, repositories, API reference), and versioned releases (1.0.0, 1.1.0).
- G2P Bridge features include: Disbursement Management, Funds Management, Geography/Warehouse/Agency Allocation, Financial address resolution, Reconciliation with Sponsor Bank, Notifications, and Extensibility for sponsor bank connectors.
- G2P Bridge has an Extensions section documenting pluggable components: Geo resolver, Sponsor Bank connector, Warehouse allocator, Agency allocator, Financial address resolver (with SPAR integration), and Notification connector.
- Consent Management design docs exist as a separate section (high-level and detailed design notes).
- A Blogs section exists under the documentation.

## Terminology introduced

- **Registry (Platform)** — the current Gen2 OpenG2P Registry product, distinct from archived Gen1 "Social Registry"
- **Social Registry (Gen1)** — the previous Odoo-based registry implementation, now archived under `_Archive`
- **PBMS** — Program and Benefit Management System; current Gen2 refers to a non-Odoo implementation; "Previous Generation" refers to the Odoo-based one
- **SPAR** — Social Payments Account Registry; ID-to-financial-address mapper
- **G2P Bridge** — disbursement orchestration layer between PBMS and sponsor banks/warehouses/agencies
- **Farmer Registry** — a named registry variant / use-case implementation
- **National Social Registry** — a named registry variant with PMT Score feature
- **AWE Integration** — referenced in Registry design docs; not expanded in SUMMARY
- **PMT Score** — Proxy Means Test score; documented under National Social Registry and PBMS Previous Generation
- **Intake Forms** — Registry Gen2 feature for data capture; separate design sub-section
- **Completion Score** — Registry Gen2 design concept (distinct from PMT/score computation)
- **Functional ID generation** — Registry Gen2 design concept
- **DCI** — implied by Standards Compliance feature; not spelled out in SUMMARY
- **WebSub** — event publishing integration; documented in Registry Gen2 features and Social Registry (Gen1) features
- **MTS Connector** — "Mobile Token Service" connector; documented in PBMS Previous Generation
- **4sure** — repository listed under PBMS Previous Generation developer zone; purpose not stated in SUMMARY

## Cross-references

- OpenG2P Registry (Gen2 Platform) — the primary registry product
- Social Registry (Gen1) — archived predecessor
- Farmer Registry — registry use-case variant
- National Social Registry — registry use-case variant with PMT scoring
- PBMS (Program and Benefit Management System) — benefit programme management product
- SPAR (Social Payments Account Registry) — financial-address mapper
- G2P Bridge — disbursement layer connecting PBMS to payment rails
- eSignet — referenced in Social Registry (Gen1) ID integration features
- MOSIP / Fayda ID — referenced in Social Registry (Gen1) ID integration (Fayda ID Integration page)
- Inji — referenced in VC issuance user guides for both Social Registry and PBMS
- Keycloak — referenced in SPAR and G2P Bridge deployment (Keycloak Client pages)
- ODK — referenced in Social Registry (Gen1) offline capabilities and PBMS ODK Importer
- G2P Connect — referenced via Payment Manager module in PBMS Previous Generation Odoo modules
- Payment Hub EE — referenced as a payment manager module in PBMS Previous Generation
- WebSub — event publishing integration referenced in both Registry Gen2 and Social Registry Gen1
- Consent Management — documented as a separate design section in the GitBook

## Notes for synthesis

- The SUMMARY.md is truncated at the `g2p-bridge/development/developer-install` entry; any sections beyond that point (e.g. additional G2P Bridge pages, Consent Management, Blogs, etc.) are not captured here.
- The four-product structure (Registry, PBMS, SPAR, G2P Bridge) is the authoritative top-level decomposition for entity page planning.
- The presence of both "current" and "Previous Generation"/"_Archive" subtrees is significant: synthesis passes should tag claims from archived sections carefully and not conflate Gen1 (Odoo-based) capabilities with Gen2 capabilities.
- The `products/pbms/design/workflow-design.md` path (under PBMS Design) uses a `products/` prefix inconsistent with the rest of the PBMS section (which uses `pbms/`); this may be a documentation path inconsistency worth noting when ingesting that page.
- Several G2P Bridge feature pages use a `products/g2p-bridge/` path prefix while others use `g2p-bridge/` directly — possible path inconsistency in the source tree.
- AWE Integration appears in Registry Gen2 design docs but is not explained in the SUMMARY; the synthesis pass should surface what AWE stands for when ingesting `products/registry/registry/design/awe-integration.md`.
- The "4sure" repository listed under PBMS Previous Generation developer zone has no description in the SUMMARY; it warrants a note in research-queue if not explained by the actual page.
