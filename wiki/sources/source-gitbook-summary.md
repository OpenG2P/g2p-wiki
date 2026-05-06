---
title: 'GitBook Documentation: Table of Contents (SUMMARY.md)'
type: source
slug: source-gitbook-summary
sources:
  - gitbook/SUMMARY.md
related:
  - concept-functional-id-generation
tags:
  - gitbook
  - documentation
  - navigation
  - registry
  - pbms
  - spar
  - g2p-bridge
  - platform
created: 2026-05-05T00:00:00.000Z
updated: 2026-05-05T00:00:00.000Z
confidence: high
source_hash: 29b21879981da20b9c54c4f36390301cd4a899ae69f06971aeb8d5c84b9d466b
source_urls:
  - 'https://docs.openg2p.org/latest/SUMMARY'
---
## Origin

This source is the master table of contents (`SUMMARY.md`) for the OpenG2P GitBook documentation, located at `gitbook/SUMMARY.md`, which defines the complete page hierarchy of the official OpenG2P product documentation.

## Summary

The SUMMARY.md enumerates every page in the OpenG2P documentation tree, organised into two top-level sections: Products and Platform. The Products section covers four main products — Registry (OpenG2P Registry Platform), PBMS (Program and Beneficiary Management System), SPAR (Social Payments Account Registry), and G2P Bridge — each with sub-sections for Features, Design, Developer Zone, Deployment, Versions, and User Guides. Registry and PBMS each carry an archived "previous generation" section: the Social Registry (Gen1) for Registry and an Odoo-based implementation for PBMS. The Platform section documents cross-cutting architecture (Platform Tech Architecture, Registry Tech Architecture, PBMS Tech Architecture, Async Processes) and shared Platform Services including Identity & Access Management and Audit Manager. The document is purely structural — it contains page titles and file paths but no content — making it the authoritative map of what documentation exists and how it is organised.

## Key claims

- The OpenG2P documentation is organised into four core products: Registry, PBMS, SPAR, and G2P Bridge.
- The current Registry product is called "OpenG2P Registry (Platform)" and has a v4.0.0 release; the prior generation ("Social Registry Gen1") is archived under `_Archive`.
- PBMS has a current generation (under `pbms/`) and a "Previous Generation" sub-section documenting the Odoo-based implementation.
- SPAR (Social Payments Account Registry) is a standalone product with its own Helm charts, API reference, unit/functional/performance testing pages, and two release versions (1.0.0 and 1.1.0).
- G2P Bridge is a standalone product connecting PBMS to sponsor banks; it includes an "Example Bank" component for testing and documents IN/OUT APIs (from PBMS, to Mapper, to Bank, from Bank).
- The Platform section provides architecture documentation spanning all products (Platform Tech Architecture, Registry Tech Architecture, PBMS Tech Architecture, Async Processes) plus shared services (Identity & Access Management, Audit Manager).
- Registry features documented in the current platform include: Unified Registry Model, Change Management & Approval Workflow, Audit-ability & Trace-ability, Data Integrity/Security/Encryption, Ingestion Pipeline, Outgestion Pipeline, Dynamic UI Rendering, Registry Intake, Event Publishing & WebSub Integration, Consent-Aware Data Sharing, Deduplication, RBAC Roles & Permissions, Metadata-Driven Extensibility, Standards Compliance, Cloud-Native Deployment & Scaling, and Observability & Operational Control.
- Registry design topics include: Tech Architecture, Data Model, Meta Data Seeding, Change Management, Ingestion Pipeline, Outgestion Pipeline, Consent Management, Encryption at Rest, Partner APIs, Deduplication, VC Issuance, Registrant Auth via OIDC, UI Engineering, Score Computation Framework, Functional ID Generation, Audit Trail for Write Operations, Registry Themes, Completion Score, Dynamic Languages, and Intake Forms.
- PBMS features (current generation) include: Decoupled yet Registry-Aware, Support for Multiple Registries, Rule-Driven Processing, Multi-Goods & Multi-Services Support, Dual Cycle Management, Warehouses & Agencies, Verification Workflows, Controlled List Management, Integration with Sponsor Banks/Warehouses/Agencies, and Reconciliation.
- The Social Registry (Gen1 archive) documented features covering: Individuals and Households, Offline/Online Assisted and Self Registration, Deduplication, ODK Importer, ID Integration (eSignet, Fayda), Verifiable Credentials Issuance, SPAR Integration, Change Management, Grievance Redress, and more.
- PBMS previous generation documented an extensive set of Odoo modules (40+) covering registry, program management, payment, entitlement, notifications, VCI, and authentication.
- G2P Bridge Tech Guides cover extensibility connectors: Geo resolver, Sponsor Bank connector, Warehouse allocator, Agency allocator, Address resolver, and Notification connector.
- The documentation source tree (`SUMMARY.md`) is the single authoritative index of all GitBook pages and their file paths relative to `gitbook/`.

## Terminology introduced

- **OpenG2P Registry (Platform)** — the current-generation registry product (v4.0.0), distinct from the archived Social Registry Gen1.
- **Social Registry (Gen1)** — the first-generation registry, now archived under `_Archive` in the docs.
- **PBMS** — Program and Beneficiary Management System; the program management product.
- **SPAR** — Social Payments Account Registry; maps beneficiary IDs to financial addresses.
- **G2P Bridge** — the disbursement bridge connecting PBMS to sponsor banks and warehouses.
- **Previous Generation** — PBMS sub-section documenting the prior Odoo-based implementation.
- **Example Bank** — a test/reference bank implementation included in G2P Bridge for integration testing.
- **Ingestion Pipeline** — the mechanism for importing data into a Registry.
- **Outgestion Pipeline** — the mechanism for exporting data out of a Registry.
- **Registry Intake** — a Registry feature covering front-door data collection.
- **WebSub Integration** — event-publishing mechanism used in Registry data sharing.
- **Consent-Aware Data Sharing** — Registry feature managing data sharing with consent controls.
- **Metadata-Driven Extensibility** — Registry feature allowing field/schema extension via metadata configuration.
- **Dual Cycle Management** — PBMS feature managing both enrolment and disbursement cycles.
- **G2PRegistryConfiguration**, **G2PRegisterDefinition**, **G2PRegisterSchema**, **G2PRegisterUITab**, **G2PRegisterSection**, **G2PRegisterSectionDocumentLabels** — developer-zone metadata model classes for building a Registry.
- **Disbursement Envelope** — a G2P Bridge construct grouping disbursements sent to the bank.
- **MTS Connector** — a connector type (previously used in PBMS) for data movement between systems.
- **PMT / Proxy Means Test** — a scoring mechanism for eligibility determination in PBMS.

## Cross-references

- OpenG2P Registry Platform (current generation, v4.0.0)
- Social Registry Gen1 (archived)
- PBMS — Program and Beneficiary Management System
- SPAR — Social Payments Account Registry
- G2P Bridge
- eSignet — identity/authentication integration referenced in Registry and PBMS
- MOSIP / Fayda ID — ID system integrations referenced in Registry archive
- Inji — verifiable credential wallet referenced in Registry and PBMS
- ODK — offline data collection tool integrated into Registry and PBMS
- Keycloak — authentication provider referenced in PBMS admin docs
- G2P Connect — interoperability protocol referenced in payment manager modules
- Payment Hub EE — payment processing integration referenced in PBMS Odoo modules
- WebSub — event-publishing protocol referenced in Registry data sharing
- RabbitMQ — message broker referenced in Registry and PBMS data sharing modules
- Platform Identity & Access Management service
- Audit Manager platform service

## Notes for synthesis

- The source is a navigation index only; it asserts existence of pages but contains no content claims. All substantive facts must be sourced from the individual pages it references.
- The SUMMARY.md content is truncated in the ingested source (ends mid-word in the Platform Services / Audit Manager section), so the full Platform Services sub-tree may be longer than captured here.
- The distinction between "Registry" (current platform, v4.0.0) and "Social Registry Gen1" (archived) is load-bearing for entity synthesis: these should become two separate entity pages or clearly partitioned sections, not conflated.
- Similarly, PBMS "current generation" and PBMS "Previous Generation" (Odoo-based) should be differentiated in entity pages.
- The presence of both `pbms/` and `products/pbms/` path references in the SUMMARY (e.g., `products/pbms/design/workflow-design.md`) suggests a partial path inconsistency in the source tree worth flagging.
- The archive paths (`_Archive`) should be excluded from entity synthesis per MANIFEST.yaml rules, but the archived documentation may still contain useful historical context for comparison pages.
- SPAR has two Helm chart versions documented (1.x and 2.x), suggesting a significant architectural revision between releases 1.0/1.1 and the 2.x chart — worth investigating in the SPAR entity page.
- G2P Bridge `_Archive` or `Previous Generation` equivalent is not present, suggesting it is a newer product without a legacy predecessor in the docs.
