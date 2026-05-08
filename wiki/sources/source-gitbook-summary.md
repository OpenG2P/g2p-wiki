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
created: 2026-05-08T00:00:00.000Z
updated: 2026-05-08T00:00:00.000Z
confidence: high
source_hash: ae44a72f353dc0f9f9313b8c42dc5f9f2142c021d3518686845db381a30b42c9
source_urls:
  - 'https://docs.openg2p.org/latest/SUMMARY'
---
## Origin

GitBook documentation root table of contents at `gitbook/SUMMARY.md`, which is the master navigation file for the OpenG2P documentation site.

## Summary

This file is the structural index of the entire OpenG2P GitBook documentation. It organises content into four product areas — Registry, PBMS, SPAR, and G2P Bridge — plus a Platform section covering shared services and architecture. Each product section contains feature documentation, design references, deployment guides, developer zones (with API references, repositories, and developer-install instructions), versioning/release notes, and in several cases a "Previous Generation" subtree for archived content. The document reveals the overall scope and hierarchy of OpenG2P documentation and is the authoritative map for locating any GitBook page by path.

## Key claims

- The OpenG2P documentation covers four primary products: Registry (OpenG2P Registry Platform, Farmer Registry, National Social Registry), PBMS (Program and Beneficiary Management System), SPAR (Social Payments Account Registry), and G2P Bridge.
- Registry documentation is the most extensive, with both a current-generation section (Concepts, Features, Design, Developer Zone, Deployment, Use Case Implementation) and a substantial `_Archive` subtree for the Gen1 Social Registry.
- PBMS similarly has a current-generation section and a "Previous Generation" subtree documenting Odoo-module-based functionality, a large library of named Odoo modules, and older deployment/developer guidance.
- SPAR documentation covers mapper features, self-service, deployment, user guides, developer install (Mapper API, Self Service API, Self Service UI), API reference, and release notes for versions 1.0.0 and 1.1.0.
- G2P Bridge documentation covers disbursement-to-bank flows, IN/OUT API design specifications, example bank, sponsor bank connectors, tech guides (geo resolver, warehouse allocator, agency allocator, address resolver, notification connector), and release 1.0.2.
- A Platform section documents shared services: Identity & Access Management, Audit Manager, and Platform Architecture (Platform, Registry, PBMS, and Async Processes tech architectures); the SUMMARY was truncated before this section ended.
- Registry design documentation covers: Tech Architecture, Data Model, Meta Data Seeding, Change Management, Ingestion Pipeline, Outgestion Pipeline, Encryption at Rest, Partner APIs, Deduplication, VC Issuance, Registrant Auth (OIDC), UI Engineering (widget library and reference), Score Computation, Functional ID generation, Audit trail, Registry themes, Completion Score, Dynamic languages, and Intake Forms.
- Registry features documented include: Unified Registry Model, Change Management & Approval Workflow, Audit-ability & Trace-ability, Data Integrity/Security/Encryption, Ingestion Pipeline, Outgestion Pipeline, Dynamic UI Rendering, Registry Intake, Event Publishing & WebSub, Consent-Aware Data Sharing, Deduplication, RBAC, Metadata-Driven Extensibility, Standards Compliance, Cloud-Native Deployment & Scaling, and Observability & Operational Control.
- The Registry Developer Zone documents codebase organisation, building a registry (with named metadata objects: G2PRegistryConfiguration, G2PRegisterDefinition, G2PRegisterSchema, G2PRegisterUITab, G2PRegisterSection, G2PRegisterSectionDocumentLabels), step-by-step guide, deployment design, developer install, Staff Portal API, Partner API, and non-functional requirements.
- PBMS current-generation design documentation covers: Concept, Static definitions, Rule definitions, Enrolment & Disbursement Cycles, Enrolment cycle, Disbursement cycle, Workflow design, Roles & privileges, and Post-disbursement workflow (G2P Bridge workflow).
- G2P Bridge IN APIs from PBMS include: create_benefit_program_configuration, create_disbursement_envelope, cancel_disbursement_envelope, create_disbursements, cancel_disbursements, get_disbursement_envelope_status, get_disbursement_status. OUT APIs to Bank include: check_funds_with_bank, block_funds_with_bank, disburse_funds_from_bank. IN APIs from Bank include: upload_mt940.

## Terminology introduced

- **Registry (Platform)** — the current-generation OpenG2P Registry product (distinct from the archived Gen1 Social Registry)
- **Social Registry (Gen1)** — the archived first-generation registry, documented under `_Archive`
- **PBMS** — Program and Beneficiary Management System; the current name for the program management product
- **Previous Generation** — the label used in PBMS documentation for the Odoo-based predecessor version
- **SPAR** — Social Payments Account Registry; the financial-address mapper product
- **G2P Bridge** — the disbursement-to-bank integration layer
- **G2PRegistryConfiguration** — named metadata object for registry-level configuration
- **G2PRegisterDefinition** — named metadata object defining a register within a registry
- **G2PRegisterSchema** — named metadata object for a register's data schema
- **G2PRegisterUITab** / **G2PRegisterSection** / **G2PRegisterSectionDocumentLabels** — named metadata objects for UI structure within a register
- **disbursement envelope** — G2P Bridge concept grouping a set of disbursements for processing
- **benefit_program_configuration** — G2P Bridge object linking a PBMS program to a sponsor bank configuration
- **MTS Connector** — PBMS component (Mobile/Matching Token Service connector) used for ID resolution
- **Enumerator ID** — feature for offline assisted registration tracking

## Cross-references

- OpenG2P Registry Platform (current generation)
- Social Registry (Gen1, archived)
- Farmer Registry
- National Social Registry
- PBMS (Program and Beneficiary Management System)
- SPAR (Social Payments Account Registry)
- G2P Bridge
- Platform Identity & Access Management service
- Audit Manager platform service
- eSignet (referenced in Gen1 archive ID integration)
- MOSIP / Fayda ID (referenced in Gen1 archive ID integration)
- Inji (referenced in VC issuance guides)
- WebSub (referenced in event publishing and data sharing)
- ODK (ODK Importer referenced in both Registry archive and PBMS previous generation)
- G2P Connect (referenced in payment manager modules)
- Keycloak (referenced in RBAC/authentication)

## Notes for synthesis

- The SUMMARY.md was truncated in the supplied content; the Platform section (Identity & Access Management, Audit Manager) appears to be cut off. The full breadth of Platform Services is not visible from this source alone.
- The `_Archive` and "Previous Generation" subtrees are substantial; synthesis passes should treat them as legacy documentation and not conflate Gen1 Social Registry features with the current Registry Platform unless explicitly cross-referenced.
- The PBMS "Previous Generation" Odoo modules list is very long (~50 named modules) and represents the Odoo-based architecture; the current-generation PBMS section is much shorter and represents a newer design. This architectural shift is significant for entity pages.
- SPAR has two distinct helm chart versions (1.x and 2.x) documented separately, suggesting a major deployment architecture change between versions.
- G2P Bridge design docs distinguish clearly between IN APIs (from PBMS) and OUT APIs (to mapper and to bank), and IN APIs (from bank) — this four-direction API topology is a key architectural fact.
- The Use Case Implementation page for Registry (`products/registry/registry/use-case-implementation.md`) is a standalone page outside the Features/Design/Developer Zone/Deployment hierarchy, suggesting it may be a playbook-style document worth checking separately.
