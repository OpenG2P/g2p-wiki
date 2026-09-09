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
  - index
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 3c4c2f3d6f1128e71bc5c8c972af98357f03ba34663a137097f1592b561ec276
source_urls:
  - 'https://docs.openg2p.org/latest/SUMMARY'
---
## Origin

GitBook documentation root at `gitbook/SUMMARY.md` — the master table of contents that defines the full navigation tree of the OpenG2P documentation site.

## Summary

This file is the structural index of all OpenG2P GitBook documentation. It enumerates every documented page across all products, organising them into a hierarchical tree of sections and sub-pages. The top-level products covered are Registry (including the OpenG2P Registry Platform, Farmer Registry, National Social Registry, and Disability Registry), PBMS (Program and Benefit Management System), and SPAR (Social Payments Account Registry), plus additional sections that were truncated. Each product section contains sub-trees for Features, Design, Developer Zone, Deployment, and Versions. The SUMMARY.md also preserves `_Archive` sections documenting the older Social Registry (Gen1) and previous-generation PBMS, providing a historical record of superseded designs.

## Key claims

- The primary active product lines are: OpenG2P Registry Platform, Farmer Registry, National Social Registry, Disability Registry, PBMS, and SPAR.
- The OpenG2P Registry Platform documentation is the most extensive section, covering Features (~20 feature pages), Design (~25 design pages), Developer Zone (codebase organisation, building a registry, developer install, API docs, NFRs), Deployment and Extension, Versions, and Use Case Implementation.
- The Registry Platform features documented include: Unified Registry Model, Change Management & Approval Workflow, Ingestion Pipeline, Outgestion Pipeline, Deduplication, RBAC, Metadata-Driven Extensibility, VC Issuance, Event Publishing & WebSub Integration, Consent-Aware Data Sharing, and Cloud-Native Deployment.
- The Registry Platform design section includes pages on: Tech Architecture, Data Model, File Attachments, Ingestion/Outgestion Pipelines, Encryption at Rest, Partner APIs, Deduplication, VC Issuance, Registrant Auth (OIDC), UI Engineering, Score Computation, Functional ID Generation, Audit Trail, Intake Forms, and AWE Integration.
- The Developer Zone for the Registry Platform documents: Organization of Codebase, Building a Registry (3-phase guide: build → sandbox → production), Developer Install (6 separate service install guides), API Documentation, and Non-Functional Requirements.
- PBMS documentation covers: Features, Design (including High Level Design, Architecture, Enrolment & Disbursement Cycles, Workflow Design, Roles & Privileges), Deployment, Developer Zone (Repositories, Developer Install, API Reference, Tech Guides), and Versions.
- PBMS Tech Guides cover: Country Implementation Guide, Registry Database Contract, Registry Addons, Registry Connector, Summary View, and Theme Extension.
- The `_Archive` sections for Registry and PBMS contain extensive legacy documentation for Social Registry (Gen1) with full feature, deployment, and developer zone coverage, and for the previous-generation PBMS with a large catalogue of individual Odoo module documentation pages.
- The previous-generation PBMS developer zone documents ~50 individual Odoo modules as separate pages.
- The Disability Registry includes Customisation and Dashboards/maps sections alongside standard Deployment and Versions sections.

## Terminology introduced

- **Registry Platform** — the current-generation OpenG2P registry product, distinct from the archived Social Registry (Gen1).
- **PBMS** — Program and Benefit Management System; the current-generation benefit management product.
- **SPAR** — Social Payments Account Registry; documented at the same top level as Registry and PBMS.
- **_Archive** — a GitBook section prefix used to mark legacy/superseded documentation still retained for reference.
- **Social Registry (Gen1)** — the archived first-generation registry, documented under `_archive/social-registry/`.
- **Previous Generation** — the archived first-generation PBMS, documented under `_archive/previous-generation/`.
- **Developer Zone** — a documentation section pattern used across products to group codebase, install, and API reference material for developers.
- **AWE Integration** — appears as a Registry Platform design page; term not expanded in SUMMARY.md.
- **G2P Bridge** — referenced as a post-disbursement workflow design page under PBMS.
- **MTS Connector** — an archived PBMS feature; also referenced in Odoo module docs.

## Cross-references

- OpenG2P Registry Platform (current generation)
- Farmer Registry
- National Social Registry
- Disability Registry
- PBMS (Program and Benefit Management System)
- SPAR (Social Payments Account Registry)
- Social Registry Gen1 (archived)
- eSignet (referenced in archived ID integration docs)
- MOSIP / Fayda ID (referenced in archived ID integration docs)
- ODK (referenced in archived importer features for both Registry and PBMS)
- WebSub (referenced in Registry event publishing and archived data-sharing features)
- Inji (referenced in VC issuance user guides)
- Keycloak (referenced in archived PBMS admin user guides)
- G2P Connect (referenced in archived payment manager Odoo modules)
- RabbitMQ (referenced in archived datashare Odoo modules)

## Notes for synthesis

- The SUMMARY.md is truncated at the SPAR section; the full scope of SPAR documentation and any additional top-level products are not captured here.
- This file is purely structural — it maps paths to page titles but contains no content itself. All claims about what pages exist are based solely on the navigation tree; actual page content must be read from the individual files.
- The distinction between current-generation docs (outside `_Archive`) and legacy docs (inside `_Archive`) is significant: the `_archive/social-registry/` and `_archive/previous-generation/` trees represent superseded designs. Synthesis passes should weight current-generation docs higher and treat archive docs as historical context only.
- The three-phase "Building a Registry" developer guide (build → sandbox → production) is a notable structural pattern worth surfacing in entity or playbook pages for the Registry Platform.
- The volume of individual Odoo module pages in the archived PBMS developer zone (~50 pages) indicates the previous generation was heavily Odoo-based; the current PBMS design docs should be checked to understand how far the current generation has moved away from that.
