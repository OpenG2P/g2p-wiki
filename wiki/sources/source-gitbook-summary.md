---
title: 'GitBook Documentation: Table of Contents (SUMMARY.md)'
type: source
slug: source-gitbook-summary
sources:
  - gitbook/SUMMARY.md
related: []
tags:
  - gitbook
  - navigation
  - documentation-structure
  - registry
  - pbms
  - spar
  - g2p-bridge
  - platform
created: 2026-05-09T00:00:00.000Z
updated: 2026-05-09T00:00:00.000Z
confidence: high
source_hash: 2860721c0269c5a1cc4107359853a9cea32330bd5043c3e32e16d66ad7b634f7
source_urls:
  - 'https://docs.openg2p.org/latest/SUMMARY'
---
## Origin

GitBook documentation root table of contents at `gitbook/SUMMARY.md`, which defines the complete navigational hierarchy of the OpenG2P documentation site.

## Summary

This file is the master table of contents for the OpenG2P GitBook documentation. It enumerates every documented page across four major products — Registry, PBMS, SPAR, and G2P Bridge — plus a Platform section covering shared architecture and services. The Registry section covers both the current generation platform (v4.x) and an archived Gen1 Social Registry. PBMS similarly carries both a current generation and a "Previous Generation" subtree with extensive Odoo module documentation. The document reveals the documentation scope and depth for each product, including features, design docs, developer zones, API references, deployment guides, and release notes.

## Key claims

- The OpenG2P documentation is organised into four top-level products: Registry, PBMS, SPAR, and G2P Bridge, plus a Platform section.
- Registry documentation covers two generations: the current OpenG2P Registry Platform (v4.x) and an archived Social Registry (Gen1), explicitly placed under `_Archive`.
- The current Registry platform documents 16 named features including Unified Registry Model, Change Management & Approval Workflow, Deduplication, Consent-Aware Data Sharing, Event Publishing & WebSub Integration, VC Issuance, and Metadata-Driven Extensibility.
- Registry design documentation covers a full set of subsystems: Tech Architecture, Data Model, Ingestion Pipeline, Outgestion Pipeline, Encryption at Rest, Partner APIs, Deduplication, VC Issuance, Registrant Auth (OIDC), UI Engineering, Score Computation, Functional ID Generation, Audit Trail, Completion Score, Intake Forms, and Dynamic Languages.
- Registry has versioned API documentation for Staff Portal API and Partner API at versions 1.0.0 and 1.1.0.
- PBMS is documented with both a current generation (features, design, deployment, developer zone) and a Previous Generation subtree; the previous generation covers ~40 named Odoo modules with individual documentation pages.
- SPAR documentation covers Mapper and Self Service features, deployment (Helm Charts 1.x and 2.x), user guides, development (unit/functional/performance testing), and API reference.
- G2P Bridge documents inward APIs from PBMS, outward APIs to Mapper and Bank, inward APIs from Bank (MT940 upload), helper tables, bank connectors, and an Example Bank implementation.
- The Platform section covers architecture (Platform, Registry, PBMS, and Async Processes tech architecture pages), Platform Services (Identity & Access Management, G2P Connect, eSignet Integration, MOSIP Integration), and a Deployment section.
- The PBMS Previous Generation developer zone lists repositories including `openg2p-fastapi-common`, `social-payments-account-registry`, `g2p-bridge`, `openg2p-packaging`, `openg2p-security`, `4sure`, and `G2P SelfServicePortal`.
- SPAR performance testing documentation covers four specific APIs: Resolve, Link, Unlink, and Update.
- G2P Bridge tech guides cover geo resolver, sponsor bank connector, warehouse allocator, agency allocator, address resolver, and notification connector extensibility points.

## Terminology introduced

- **Registry** — the OpenG2P product for managing registrant data; current generation is distinct from the archived Gen1 Social Registry.
- **PBMS** — Program/Benefits Management System; the OpenG2P product for social protection program management including enrolment, entitlement, and disbursement cycles.
- **SPAR** — Social Payments Account Registry; the product for mapping beneficiary IDs to financial addresses.
- **G2P Bridge** — the payment disbursement intermediary connecting PBMS to sponsor banks.
- **Previous Generation** — the label used in PBMS documentation for the Odoo-based Gen1 implementation, distinguished from the current generation.
- **_Archive** — the GitBook path prefix used to segregate deprecated or superseded documentation (e.g., Social Registry Gen1 lives under `_Archive`).
- **Partner API** — a named API surface in the Registry, distinct from the Staff Portal API.
- **Staff Portal API** — the internal/operator-facing API surface in the Registry.
- **Intake Forms** — a Registry feature for data collection via configurable forms.
- **Score Computation framework** — a Registry design subsystem for computing PMT or similar scoring.
- **Completion Score** — a Registry concept for measuring record completeness.
- **MTS Connector** — a PBMS previous-generation component for connecting to an ID mapper/token service.
- **G2P Connect** — referenced as a platform service and a payment manager integration pattern.
- **eSignet** — the OIDC/authentication service integrated with Registry and PBMS.
- **WebSub** — a publish/subscribe protocol used for Registry event publishing and data sharing.
- **4sure** — a named repository listed under PBMS previous-generation developer zone (purpose not described in SUMMARY).

## Cross-references

- OpenG2P Registry Platform (current generation, v4.x)
- Social Registry Gen1 (archived)
- Farmer Registry
- National Social Registry
- PBMS (current and previous generation)
- SPAR (Social Payments Account Registry)
- G2P Bridge
- Platform Architecture (Platform, Registry, PBMS, Async Processes)
- Identity & Access Management (platform service)
- G2P Connect (platform service)
- eSignet (authentication integration)
- MOSIP (identity system integration)
- Keycloak (authentication provider referenced in PBMS)
- ODK (offline data collection tool integrated in Registry and PBMS)
- Inji (Verifiable Credential wallet referenced in Registry and PBMS)
- OpenID VCI (standard referenced in PBMS Odoo modules)
- Payment Hub EE (payment manager referenced in PBMS Odoo modules)
- RabbitMQ (data sharing mechanism in Registry and PBMS)

## Notes for synthesis

- The `_Archive` subtree is explicitly present in the SUMMARY but CLAUDE.md instructs the ingest to skip paths containing `_Archive` (case-insensitive). Source pages for archived content should not be created; entity pages should not be seeded from archived docs.
- PBMS has two parallel documentation trees — current generation and Previous Generation — that may create confusion in synthesis. The current-generation PBMS pages are under `pbms/` directly; Previous Generation is under `pbms/previous-generation/`. Entity pages for PBMS should clearly distinguish these generations.
- The G2P Bridge developer zone mixes paths from two different subtrees (`design-specifications/` and `design/`), suggesting the documentation may have been reorganised mid-flight; cross-check file existence before treating all listed paths as canonical.
- SPAR has two Helm chart versions (1.x and 2.x) documented; synthesis of an entity page for SPAR should note this versioning split.
- The `4sure` repository is listed without a description; it is a gap worth tracking.
- Several PBMS Odoo modules listed in the developer zone (e.g., `openg2p-programs-cycleless`, `openg2p-program-assessment`) have no corresponding feature page, suggesting they are internal-only or underdocumented.
