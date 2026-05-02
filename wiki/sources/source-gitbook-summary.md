---
title: 'GitBook Documentation: SUMMARY (Table of Contents)'
type: source
slug: source-gitbook-summary
sources:
  - gitbook/SUMMARY.md
related: []
tags:
  - gitbook
  - navigation
  - table-of-contents
  - registry
  - pbms
  - spar
  - g2p-bridge
  - platform
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: a4ccea5a2ad88279ff25353701b3109c42bc698113775ce06fe308da4db93f9f
---
## Origin

GitBook documentation master table of contents at `gitbook/SUMMARY.md`, which is the top-level navigation file for the entire OpenG2P documentation site.

## Summary

This file is the canonical structural index of the OpenG2P GitBook documentation. It enumerates every documented page across all products and platform services, organised as a hierarchical tree. The four primary products covered are: Registry (including the current OpenG2P Registry Platform and the archived Social Registry Gen1), PBMS (Program and Beneficiary Management System, current generation and previous generation), SPAR (Social Payments Account Registry), and G2P Bridge. A Platform section covers cross-cutting architecture, platform services (Identity & Access Management, Audit Manager), and shared infrastructure. The document was truncated before the Platform section completed, so the full extent of platform-service pages is not visible in the ingested content.

## Key claims

- OpenG2P documentation is organised into four product pillars: Registry, PBMS, SPAR, and G2P Bridge, plus a cross-cutting Platform section.
- The Registry product has two distinct generations: the current "OpenG2P Registry (Platform)" (v4.x) and the archived "Social Registry (Gen1)"; both are documented under `products/registry/registry/`.
- The current Registry (v4.x) documents features including Unified Registry Model, Change Management & Approval Workflow, Ingestion/Outgestion Pipelines, Dynamic UI Rendering, Registry Intake, Event Publishing & WebSub Integration, Consent-Aware Data Sharing, Deduplication, RBAC, Metadata-Driven Extensibility, Standards Compliance, Cloud-Native Deployment, and Observability.
- Registry design pages cover Tech Architecture, Data Model, Meta Data Seeding, Change Management, Consent Management, Encryption at Rest, Partner APIs, Deduplication, VC Issuance, Registrant Auth (OIDC), UI Engineering, Score Computation, Functional ID Generation, Audit Trail, Registry Themes, Completion Score, Dynamic Languages, and Intake Forms.
- The Registry developer zone covers Organisation of Codebase, Building a Registry (concepts: Registry vs Register, Base Models, Registry Configuration, Register Metadata), Developer Install, API Documentation (Staff Portal API, Partner API), and Non-Functional Requirements.
- Registry deployment is documented for Helm Chart 4.x, Post-Installation, and Upgrade Guide; release notes exist for v4.0.0.
- Specialised registry variants documented separately include Farmer Registry and National Social Registry.
- PBMS (current generation) documents features including Decoupled yet Registry-Aware design, Multiple Registries support, Rule-Driven Processing, Multi-Goods & Multi-Services, Dual Cycle Management, Warehouses & Agencies, Verification Workflows, Controlled List Management, Sponsor Bank and Warehouse/Agency integrations, Reconciliation, and Reporting & Dashboards.
- PBMS design covers Concept, Static Definitions, Rule Definitions, Enrolment & Disbursement Cycles, Enrolment cycle, Disbursement cycle, Workflow design, Roles & Privileges, and Post-disbursement workflow (G2P Bridge workflow).
- PBMS developer zone includes tech guides for Registry Addons, Registry Connectors, and Summary Views (Eligibility and Entitlement).
- PBMS previous-generation documentation is extensive, covering Programme Management, Disbursement Cycles, Beneficiary Management, ID Verification, Eligibility (including Proxy Means Test), Deduplication, Enrolment, Entitlement, Disbursement (cash, in-kind, e-voucher), Self-Service Portal, Document Management, Multi-tenancy, Notifications, Accounting, RBAC, i18n, ODK Importer, MTS Connector, Audit Logs, Service Provider Portal, Interoperability, Privacy & Security, Periodic Biometric Authentication, Beneficiary Exit Process, VC Issuance, and Monitoring & Reporting.
- PBMS previous-generation developer zone documents a large library of Odoo modules covering registry, program management, payment, notification, authentication, and VCI functionality.
- PBMS previous-generation repositories documented include openg2p-fastapi-common, social-payments-account-registry, g2p-bridge, openg2p-packaging, openg2p-security, spar-load-test, 4sure, and G2P SelfServicePortal.
- SPAR features documented include SPAR Mapper, SPAR Self Service, Privacy & Security, Interoperability, Performance & Scale, and Monitoring & Reporting.
- SPAR development documentation covers Jira Board, Unit/Functional/Performance Testing (with detailed Mapper API test pages for Resolve, Link, Unlink, Update), Developer Install (Mapper API, Self Service API, Self Service UI), Repositories, API Reference, Tech Guides, and Technology Stack.
- SPAR has two Helm Chart versions (1.x and 2.x) and two releases (1.0.0 and 1.1.0).
- G2P Bridge features documented include Cash/Goods/Services support, Extensibility Layer (SPAR address resolver), Reconciliation with Sponsor Bank, High-Volume Scaling, Interoperability, Privacy & Security, and Monitoring & Reporting.
- G2P Bridge developer zone covers design specifications for IN APIs from PBMS (create/cancel disbursement envelope, create/cancel disbursements, status queries), OUT APIs to Mapper (resolve), OUT APIs to Bank (check_funds, block_funds, disburse_funds), IN APIs from Bank (upload_mt940), Helper Tables, Configuration Parameters, Bank Connectors, and an Example Bank.
- G2P Bridge tech guides cover Geo Resolver, Sponsor Bank Connector, Warehouse Allocator, Agency Allocator, Address Resolver, and Notification Connector.
- G2P Bridge has one documented release: 1.0.2.
- Platform architecture pages cover Platform Tech Architecture, Registry Tech Architecture, PBMS Tech Architecture, and Async Processes Tech Architecture.
- Platform services documented (partial, due to truncation) include Identity & Access Management (High Level Design, Auth Flow, RBAC in Product APIs, Developer Install, Security Controls, Versions) and Audit Manager (Functional Specifications, API Reference, Technical Architecture — truncated).

## Terminology introduced

- **Registry** — the OpenG2P product for managing registrant data; the current platform is v4.x.
- **PBMS** — Program and Beneficiary Management System; the OpenG2P product for programme operations and disbursements.
- **SPAR** — Social Payments Account Registry; maps beneficiary IDs to financial addresses.
- **G2P Bridge** — the payment disbursement middleware connecting PBMS to sponsor banks.
- **Disbursement Envelope** — a G2P Bridge concept grouping a set of disbursements for processing.
- **Sponsor Bank** — the banking institution holding programme funds that G2P Bridge interfaces with.
- **MTS Connector** — a connector component for the Mapper Transaction Service, used in previous-generation PBMS.
- **ODK Importer** — an Odoo module that imports data from ODK (Open Data Kit) forms into the registry or PBMS.
- **WebSub** — the publish-subscribe protocol used for event-based data sharing in the Registry and PBMS.
- **Proxy Means Test (PMT)** — an eligibility scoring method used in PBMS previous-generation.
- **eSignet** — an OIDC-based identity authentication and credential issuance service integrated with Registry and PBMS.
- **Inji** — a mobile wallet used to download Verifiable Credentials issued by the Registry or PBMS.
- **G2P Connect** — an interoperability standard referenced in payment manager and ID mapper integrations.
- **Functional ID** — a programmatic identifier generated for registrants by the Registry.
- **Completion Score** — a metric computed by the Registry to measure how complete a registrant's record is.

## Cross-references

- OpenG2P Registry (Platform) v4.x — current registry product
- Social Registry (Gen1) — archived previous-generation registry, now under `_Archive`
- Farmer Registry — a specialised registry variant
- National Social Registry — another specialised registry variant
- PBMS (Program and Beneficiary Management System) — current and previous generations
- SPAR (Social Payments Account Registry) — financial address mapper
- G2P Bridge — payment disbursement middleware
- eSignet — identity and OIDC authentication service
- MOSIP / Fayda ID — national identity systems integrated with the Registry
- Inji — VC wallet app
- ODK (Open Data Kit) — offline data collection tool integrated via ODK Importer
- Keycloak — identity provider referenced in PBMS RBAC configuration
- RabbitMQ — message broker referenced in data-sharing modules
- OpenG2P FastAPI Common — shared Python/FastAPI library used across services
- G2P Connect — interoperability protocol for payments and ID mapping
- Odoo — the ERP platform underlying both Registry (Gen1) and PBMS previous-generation modules

## Notes for synthesis

- The SUMMARY.md was truncated in the ingested content; the Platform section ends mid-way through the Audit Manager entry. Pages under platform services beyond Audit Manager (e.g., additional platform services, G2P Connect integration pages, deployment infrastructure) are not visible from this source alone and must be inferred from other ingested pages.
- This file carries no substantive content itself — it is purely structural navigation. All factual claims in this source page derive solely from the presence and naming of entries in the table of contents; no content from linked pages has been read.
- The `_Archive` subtree under Registry contains the full Social Registry Gen1 documentation, which is extensive. The synthesis pass should treat archived pages as lower-priority secondary sources unless explicitly comparing generations.
- The PBMS previous-generation Odoo modules list is very large (40+ modules). Entity synthesis for PBMS should consider whether to create individual entity pages per module or a single clustered entity page.
- SPAR and G2P Bridge are relatively self-contained products with clear developer-zone and deployment documentation, making them good candidates for dedicated entity pages.
- The presence of both `pbms/design/` (current generation) and `pbms/previous-generation/` top-level sections confirms a generational split in PBMS that mirrors the Registry split; synthesis should track this consistently.
