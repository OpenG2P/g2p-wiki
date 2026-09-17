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
  - structure
  - registry
  - pbms
  - spar
created: 2026-09-13T00:00:00.000Z
updated: 2026-09-13T00:00:00.000Z
confidence: high
source_hash: 48e856bb037012176499820933bdfcd1fdb674cb865bb95f55f50006b4ddbb4a
source_urls:
  - 'https://docs.openg2p.org/latest/SUMMARY'
---
## Origin

GitBook navigation index at `gitbook/SUMMARY.md`, the top-level table of contents for the OpenG2P documentation site.

## Summary

This file is the structural spine of all OpenG2P documentation — a hierarchical page tree that reveals the full product taxonomy. The primary product families covered are Registry (with multiple deployed variants), PBMS (Program and Beneficiary Management System), and SPAR (Social Payments Account Registry, truncated in the ingested copy). Within Registry, two distinct generations are visible: the current OpenG2P Registry Platform (v1.x) with a full features/design/developer-zone/deployment/versions structure, and an archived Social Registry (Gen1) now under `_Archive`. PBMS similarly carries a current generation alongside a `_Archive/previous-generation` subtree that documents the older Odoo-module-based system in granular detail. The document tree signals which content is live versus deprecated through the `_Archive` path convention and through versioned release-note pages.

## Key claims

- The top-level product families are **Registry**, **PBMS**, and **SPAR** (at minimum; the file is truncated after SPAR begins).
- Registry ships as distinct named products: **OpenG2P Registry (Platform)**, **Farmer Registry**, **National Social Registry**, and **Disability Registry**.
- The current Registry Platform documentation is organised into: Concepts, Features (~21 named features), Design (~30 design topics), Developer Zone, Deployment and Extension, and Versions.
- Registry Platform has reached version v1.1.0 (latest release notes present).
- An `_Archive` subtree under Registry contains the **Social Registry (Gen1)** with its own features, deployment, and developer zone, now superseded by the Platform.
- PBMS documentation covers: Features, Design, Deployment, Developer Zone, and Versions, plus an `_Archive/previous-generation` subtree documenting the old Odoo-module-based system with ~50 named Odoo modules listed.
- The previous-generation PBMS developer zone enumerates repositories including `openg2p-fastapi-common`, `social-payments-account-registry`, `g2p-bridge`, `openg2p-packaging`, `openg2p-security`, `spar-load-test`, `4sure`, and `G2P SelfServicePortal`.
- Registry Platform developer documentation covers three installation targets: Staff Portal UI, Staff Portal API, Beneficiary Portal API, Partner API, Celery Beat Producers, and Celery Workers.
- Registry design topics include: data model, ingestion pipeline, outgestion pipeline, change management, deduplication, VC issuance, encryption at rest, partner APIs, registrant OIDC auth, intake forms, score computation framework, completion score, functional ID generation, record-level permissions, AWE integration, and audit trail for write operations.
- PBMS design topics include: high-level design, component notes, architecture, tech architecture, rule definitions, enrolment and disbursement cycles, workflow design, roles and privileges, and post-disbursement (g2p-bridge) workflow.
- The `_Archive` convention is used consistently to flag superseded content across both Registry and PBMS.

## Terminology introduced

- **Registry (Platform)** — the current generation of the OpenG2P registry product (v1.x), distinct from Social Registry Gen1.
- **Social Registry (Gen1)** — the archived predecessor to the Registry Platform, documented under `_Archive`.
- **PBMS** — Program and Beneficiary Management System; the benefits delivery product.
- **SPAR** — Social Payments Account Registry; a separate product family (docs truncated).
- **Farmer Registry**, **National Social Registry**, **Disability Registry** — named deployable variants built on the Registry Platform.
- **Outgestion Pipeline** — a data export/push mechanism symmetric to the ingestion pipeline; named as a distinct design topic and feature.
- **AWE Integration** — referenced as a Registry design topic; meaning is opaque from the SUMMARY alone.
- **MTS Connector** — a connector type documented in the previous-generation PBMS archive.
- **g2p-bridge** — a repository/component handling post-disbursement workflow, listed in the archive developer zone.
- **4sure** — a repository name listed in the archive; purpose not stated in this file.
- **Agent Portal** — a named Registry Platform feature (distinct from the staff and beneficiary portals).
- **Completion Score** — a named Registry design topic and feature.
- **Score Computation Framework** — a named Registry design topic (also referenced as PMT score in National Social Registry).
- **Intake Forms** — a named Registry design area covering input mechanisms.
- **WebSub** — referenced as a data-sharing integration in both Registry and PBMS archive.

## Cross-references

- OpenG2P Registry Platform (current generation product)
- Social Registry Gen1 (archived predecessor)
- Farmer Registry, National Social Registry, Disability Registry (registry variants)
- PBMS (Program and Beneficiary Management System)
- SPAR (Social Payments Account Registry)
- eSignet (referenced in ID integration sections of archived Social Registry)
- MOSIP / Fayda ID (referenced in ID integration sections of archived Social Registry)
- Inji (referenced in Verifiable Credentials issuance user guides for both Registry and PBMS)
- ODK (referenced as an offline data-collection integration in both products)
- Keycloak (referenced in PBMS RBAC configuration)
- G2P Connect (referenced as a payment manager in the PBMS archive)
- Payment Hub EE (referenced as a payment manager in the PBMS archive)
- WebSub (referenced as a data-sharing mechanism)
- g2p-bridge (post-disbursement workflow component)

## Notes for synthesis

- The source is **truncated** — the SPAR section begins but is cut off after the first feature page (`SPAR Mapper`). Any synthesis of SPAR must draw from other sources; this file cannot be treated as complete for SPAR.
- The `_Archive` subtree is explicitly excluded from ingest per the MANIFEST (paths containing `_Archive` are skipped). The SUMMARY references these paths extensively, but their content should not be synthesised unless ingest rules change.
- The distinction between **Registry (Platform)** and **Social Registry (Gen1)** is a generational break; the wiki should model these as separate entities or clearly mark Gen1 as superseded.
- The presence of both `products/registry/` and `products/pbms/` path prefixes alongside bare `pbms/` paths (e.g., `pbms/features/`, `pbms/design/`) in PBMS suggests a directory reorganisation may have occurred mid-documentation — worth noting when building entity pages for PBMS.
- **AWE Integration** appears as a Registry design topic with no explanation in the SUMMARY; synthesis passes should flag this as a gap until the actual design page is ingested.
- The term **4sure** appears in the archive repository list with no description — synthesis should not speculate on its purpose.
- The `PMT Score` page is listed under National Social Registry specifically, suggesting PMT scoring is a country-specific configuration rather than a core platform feature — relevant to the eligibility concept page.
