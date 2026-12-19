---
title: 'GitBook Documentation: Table of Contents'
type: source
slug: source-gitbook-summary
sources:
  - gitbook/SUMMARY.md
related: []
tags:
  - gitbook
  - navigation
  - structure
  - registry
  - pbms
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 2b3b461c136fbaf098898dcdef088a27b173ef19ad12763896880790b5f729d0
source_urls:
  - 'https://docs.openg2p.org/latest/SUMMARY'
---
## Origin

GitBook documentation root at `gitbook/SUMMARY.md` — the master table of contents for the OpenG2P documentation site.

## Summary

This file is the structural index of the entire OpenG2P GitBook documentation. It enumerates every documented page across two major product areas — Registry and PBMS — along with their sub-products, design sections, developer zones, deployment guides, and archived content. The Registry section is the most extensive, covering the current Registry Platform (v1.x) in depth and archiving the legacy Social Registry (Gen1) and Registry 4.x. PBMS documentation covers current-generation design and deployment as well as a large archive of the previous generation's feature set. Several concrete registry variants (Farmer, National Social, Disability, Crop Sown, Livestock, Agents, SPA) are documented as distinct products built on the shared Registry Platform.

## Key claims

- The documentation is organized under two top-level products: **Registry** and **PBMS**.
- The current Registry product is called **OpenG2P Registry (Platform)** and contains sections for Concepts, Features (~24 feature pages), Design (~35+ design pages), Developer Zone, Deployment, Extension, Versions, and Performance Benchmarks.
- The Registry Platform ships performance benchmarks for Staff API, Partner API, and Celery workloads with dedicated raw and final report pages.
- The Registry Platform has three developer-facing portals: Staff Portal API, Partner API, and Agent Portal API — each documented separately.
- Six concrete registry variants are documented as distinct products: Farmer Registry, National Social Registry, Disability Registry, Crop Sown Registry, Livestock Registry, and Agents Registry; a seventh (SPA Registry) exists with only a requirements page.
- The legacy Social Registry (Gen1) is archived under `_Archive` with its own full feature/developer/deployment tree.
- Registry 4.x deployment is separately archived under `_Archive`.
- PBMS documentation has a current-generation section (features, design, deployment, developer zone) and a large `_Archive` section covering the previous-generation feature set in granular detail (program management, enrolment, entitlement, disbursement, notifications, deduplication, ODK importer, MTS connector, etc.).
- PBMS developer zone includes tech guides on Registry Database Contract, Registry Addons, Registry Connectors, and Summary Views — indicating tight coupling between PBMS and Registry.
- The documentation includes a dedicated **Identity and Access Management** section (referenced in deleted source pages visible in git status) and a **Platform** section covering notification architecture and country data architecture.
- Consent Management design pages exist covering partner onboarding, policy API, and approval workflow integration.

## Terminology introduced

- **OpenG2P Registry (Platform)** — the current-generation registry product, distinct from the legacy Social Registry
- **Social Registry (Gen1)** — the first-generation registry product, now archived
- **PBMS** — Programme and Benefit Management System, the disbursement/programme management product
- **Registry Platform** — shorthand for the current OpenG2P Registry (Platform) product
- **Farmer Registry / National Social Registry / Disability Registry / Crop Sown Registry / Livestock Registry / Agents Registry / SPA Registry** — concrete registry variants built on the Registry Platform
- **Staff Portal** — the administrative UI/API for registry operators
- **Partner API** — the API surface for external partner integrations with the registry
- **Agent Portal** — a portal/API for field agents interacting with the registry
- **MTS Connector** — a connector component referenced in the PBMS previous-generation architecture
- **Intake Forms** — a Registry Platform feature for configuring data-entry forms
- **Outgestion Pipeline** — a Registry Platform feature for exporting/pushing data out
- **Ingestion Pipeline** — a Registry Platform feature for importing/pulling data in
- **WebSub** — an event publishing integration referenced across Registry and legacy PBMS
- **PMT / Proxy Means Test** — a scoring mechanism for eligibility, referenced in both Registry and PBMS
- **Completion Score** — a Registry Platform feature for scoring record completeness
- **DCI** — Data and Credential Interoperability, a partner search protocol variant
- **AWE Integration** — a Registry Platform design item (purpose not elaborated in SUMMARY)
- **G2P Bridge** — referenced in PBMS post-disbursement workflow design

## Cross-references

- OpenG2P Registry (Platform) — primary registry product
- PBMS — programme benefit management system
- Farmer Registry, National Social Registry, Disability Registry, Crop Sown Registry, Livestock Registry, Agents Registry, SPA Registry — concrete registry deployments
- MOSIP / eSignet / Fayda — referenced in archived Social Registry ID integration pages
- SPAR — referenced in archived Social Registry SPAR integration feature
- Inji — referenced in Verifiable Credentials issuance pages (both Registry and PBMS archives)
- Keycloak — referenced in PBMS admin RBAC user guides
- ODK — referenced in both Registry and PBMS for offline data collection
- Celery — background task worker mentioned in developer install and performance benchmarks
- WebSub — event publishing integration referenced in multiple places
- G2P Bridge — PBMS post-disbursement component

## Notes for synthesis

- The SUMMARY.md is a navigation document, not a content document; its value is in revealing the **scope and structure** of the documentation rather than any substantive claim.
- The sharp contrast between the current Registry Platform's structured developer-zone and design pages versus the archived Social Registry's user-guide-heavy structure signals a significant architectural generation shift.
- The presence of `_Archive` sections for both Registry (4.x and Gen1) and PBMS (previous generation) means synthesis passes must be careful not to attribute archived feature descriptions to current-generation products.
- Several pages referenced in the SUMMARY (IAM, consent management, platform notifications) correspond to source pages that appear deleted in the current git status — these may need re-ingestion or were removed from the documentation.
- The SPA Registry has only a single requirements page, suggesting it is an early-stage or placeholder product.
- The PBMS developer zone's Registry Database Contract and Registry Connector tech guides suggest PBMS reads directly from the Registry database — an important cross-layer dependency to flag for entity synthesis.
