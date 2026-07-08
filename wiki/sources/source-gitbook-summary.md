---
title: OpenG2P GitBook Documentation Table of Contents
type: source
slug: source-gitbook-summary
sources:
  - gitbook/SUMMARY.md
related:
  - entity-farmer-registry
  - entity-g2p-bridge
  - entity-openg2p-deployment
  - entity-pbms
  - entity-registry-platform
  - entity-spar
tags:
  - gitbook
  - documentation
  - table-of-contents
  - registry
  - pbms
  - spar
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: cbde4104a587eca8d4c139365970f4f783b77fef8004a76c478f4a39bbaca23d
source_urls:
  - 'https://docs.openg2p.org/latest/SUMMARY'
---
## Origin

Root navigation file for the OpenG2P GitBook documentation site, located at `gitbook/SUMMARY.md`.

## Summary

This file is the master table of contents for the OpenG2P GitBook documentation, defining the full hierarchical navigation across all OpenG2P products. Three primary product areas are covered: the OpenG2P Registry Platform, PBMS (Program and Benefits Management System), and SPAR (Social Payments Account Registry). Each product is organized into features, design, developer zone, deployment, and versioning sub-sections. The Registry section explicitly distinguishes the current-generation platform (v1.0+) from an archived Social Registry (Gen1) under an `_Archive` path. The source was truncated and the full SPAR development section and any products listed after SPAR are not visible.

## Key claims

- The documentation site covers three primary product areas at the top level: Registry, PBMS, and SPAR; Farmer Registry and National Social Registry are listed as sub-entries under Registry.
- The current-generation Registry Platform documents 17 named features: Unified Registry Model, Change Management & Approval Workflow, Audit-ability & Trace-ability, Data Integrity/Security & Encryption, Ingestion Pipeline, Outgestion Pipeline, Dynamic UI Rendering, Registry Intake, Event Publishing & WebSub Integration, Consent-Aware Data Sharing, Deduplication, RBAC Roles & Permissions, Metadata-Driven Extensibility, Standards Compliance, Cloud-Native Deployment & Scaling, Observability & Operational Control, and Multi-Level Approval Workflow.
- The Registry Design section covers: Tech Architecture, Data Model, Metadata Seeding, Change Management, Ingestion/Outgestion Pipelines, Encryption at Rest, Partner APIs, Deduplication, VC Issuance, Registrant Auth (OIDC), UI Engineering (widget library and widget reference), Score Computation, Functional ID Generation, Audit Trail for Write Operations, Registry Themes, Completion Score, Dynamic Languages, Intake Forms, Record Level Permissions, and AWE Integration.
- The Registry Developer Zone includes a step-by-step guide for building a registry covering: domain planning, repository scaffolding, extensions package configuration, building models/schemas/services, metadata and sample data generation, Docker image builds, Helm chart construction, post-install workflow, and reference implementations.
- Registry API documentation is versioned at 1.0.0 and 1.1.0, with separate Staff Portal API and Partner API docs per version.
- An archived Social Registry (Gen1) is documented under `products/registry/registry/_archive/` with its own features (including ODK Importer, eSignet integration, Fayda ID integration, WebSub data sharing, Verifiable Credentials issuance, PMT score computation, and SPAR integration for account info), deployment, and developer zone sections.
- PBMS features include: Decoupled yet Registry-Aware, Support for Multiple Registries, Rule-Driven Processing, Multi-Goods & Multi-Services Support, Dual Cycle Management, Warehouses & Agencies, Verification Workflows, Controlled List Management, Integration with Sponsor Banks, Integration with Warehouses & Agencies, Reconciliation with Sponsor Bank, Reconciliation with Warehouses & Agencies, and Reporting & Dashboards.
- PBMS design documents: concept, architecture, tech architecture, static definitions, rule definitions, enrolment & disbursement cycles, enrolment cycle, disbursement cycle, workflow design, roles & privileges, and post-disbursement workflow (G2P Bridge).
- PBMS Developer Zone includes tech guides for: country implementation, registry database contract, registry addons, registry connectors, summary views (eligibility and entitlement), and theme extension.
- The archived PBMS (previous generation) section documents a large number of individual Odoo modules, indicating the previous generation was Odoo-based.
- SPAR features documented: SPAR Mapper, SPAR Beneficiary Portal (self-service), Privacy & Security, Interoperability, Performance & Scale, and Monitoring & Reporting.
- The Registry Platform has release notes for v1.0.0, v4.0.0, and v4.1.0, indicating the current-generation platform launched at v1.0.0 after a generational break from the archived Social Registry versioning.

## Terminology introduced

- **Registry** — the current-generation OpenG2P Registry Platform (v1.0+), distinct from the archived Social Registry (Gen1).
- **PBMS** — Program and Benefits Management System.
- **SPAR** — Social Payments Account Registry; covers a mapper component and a beneficiary portal.
- **G2P Bridge** — post-disbursement workflow component within PBMS.
- **AWE Integration** — referenced in Registry design; meaning not defined in this source.
- **MTS Connector** — referenced in archived PBMS features; full expansion not given in this source.
- **PMT Score** — Proxy Means Test Score; referenced under National Social Registry and archived Social Registry.
- **_Archive** — GitBook path convention used to mark deprecated or previous-generation documentation sections.
- **Intake Forms** — a Registry design concept for configuring data entry forms; distinct from the general feature "Registry Intake."
- **Completion Score** — a Registry design feature for scoring record completeness.

## Cross-references

- OpenG2P Registry Platform (current generation)
- Social Registry (Gen1) — archived predecessor to the current Registry Platform
- PBMS (Program and Benefits Management System)
- SPAR (Social Payments Account Registry)
- Farmer Registry
- National Social Registry
- G2P Bridge
- eSignet — referenced in archived Social Registry for ID authentication and integration
- Fayda ID — referenced in archived Social Registry as an ID integration
- Inji — referenced for Verifiable Credentials issuance in both Registry and PBMS archives
- ODK — referenced for offline capabilities and data import across Registry and PBMS
- Keycloak — referenced in PBMS deployment and SPAR deployment
- WebSub — referenced in Registry features and archived Social Registry data sharing
- MOSIP — implied through eSignet and Fayda ID references (not named directly in this source)

## Notes for synthesis

- The source was truncated; the full SPAR development section (testing sub-pages were cut mid-entry) and any products listed after SPAR are not visible in this snapshot.
- The version numbering gap (Social Registry Gen1 archived, current Registry Platform starts at v1.0.0 then jumps to v4.0.0 and v4.1.0) suggests there may be an intermediate versioning story worth investigating.
- The presence of Farmer Registry and National Social Registry as separate entries under the Registry product section — rather than as standalone products — suggests the Registry Platform is deployed as a domain-specific instance rather than a single shared deployment.
- The Registry Platform's Developer Zone "Building a Registry" guide implies a platform-as-framework model where implementers construct domain-specific registries from a base platform.
- The PBMS `_Archive` section contains ~50 individual Odoo module documentation pages, providing a detailed picture of the previous-generation module composition that synthesis passes for the current PBMS should treat as historical context, not current architecture.
