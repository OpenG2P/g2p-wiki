---
title: 'GitBook Documentation: Table of Contents (SUMMARY.md)'
type: source
slug: source-gitbook-summary
sources:
  - gitbook/SUMMARY.md
related: []
tags:
  - gitbook
  - documentation
  - navigation
  - registry
  - pbms
  - spar
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: 12d3b1b875723c36fda463df31200b39733c99e8d03367e6611e8ea1ce84e2ea
source_urls:
  - 'https://docs.openg2p.org/latest/SUMMARY'
---
## Origin

GitBook documentation root table of contents at `gitbook/SUMMARY.md`, which is the master navigation index for the OpenG2P documentation site.

## Summary

The SUMMARY.md is the structural map of the entire OpenG2P GitBook, enumerating every documented page under three primary product pillars: Registry, PBMS, and SPAR. The Registry pillar is by far the most elaborated, covering the current Registry Platform (v1.x) with features, design, developer zone, and API docs, plus an archived Social Registry (Gen1/Odoo-based) with its own deep feature and developer tree. PBMS documentation spans features, architecture, deployment, and developer tooling for the current generation, alongside a substantial archive of the previous Odoo-based PBMS. SPAR is documented at a lighter level with features, deployment, user guides, and a development section. The summary also reveals a Farmer Registry and National Social Registry as lighter sub-products under the Registry pillar. The presence of `_Archive` subtrees for both Registry and PBMS is a structural signal that these products have undergone major generational rewrites.

## Key claims

- The OpenG2P documentation is organised under three top-level product areas: **Registry**, **PBMS**, and **SPAR**.
- **Registry Platform** (current generation, v1.x) documentation covers: concepts, 17 named features, ~25 design topics (tech architecture, data model, ingestion/outgestion pipelines, encryption, partner APIs, deduplication, VC issuance, OIDC auth, UI engineering, score computation, functional ID generation, audit trail, intake forms, record-level permissions, AWE integration), developer zone (codebase organisation, building-a-registry guide, developer install, API docs for v1.0.0 and v1.1.0, NFRs), and three version release notes pages.
- The Registry surface exposes at minimum: **Staff Portal API**, **Partner API**, and **Beneficiary Portal API** as distinct API boundaries.
- **Social Registry (Gen1)** is archived under `_Archive` and represents the previous Odoo-based registry generation; it has its own feature set, versions, deployment, and developer zone documentation still retained for reference.
- **Farmer Registry** and **National Social Registry** are documented as sub-products under the Registry pillar, each with deployment guides; National Social Registry includes a PMT Score page.
- **PBMS** (current generation) documents: 14 named features, a design section covering architecture, enrolment/disbursement cycles, roles, and G2P Bridge post-disbursement workflow, deployment, and a developer zone with country implementation guide, registry database contract, registry addons/connectors, and summary views.
- The previous-generation PBMS is archived and documents ~40 Odoo modules individually by name, covering registry, programs, payments, notifications, VCI, and ODK integration.
- **SPAR** documentation includes: 6 feature pages (mapper, beneficiary portal, privacy/security, interoperability, performance, monitoring), deployment (Helm chart, Keycloak client, teardown), user guides for linking financial addresses (self-service and admin), and a development section (truncated in the source).
- The GitBook structure distinguishes between `products/registry/registry/` (the Registry Platform), `products/registry/farmer-registry/`, and `products/registry/national-social-registry/` as separate paths, indicating they are distinct deployable registry variants.
- Documentation for the Registry Platform includes a dedicated **Use Case Implementation** page, suggesting a practitioner-facing guide exists at `products/registry/registry/use-case-implementation.md`.
- AWE Integration is documented as a Registry design topic (`products/registry/registry/design/awe-integration.md`), indicating AWE is a named integration point for the Registry Platform.

## Terminology introduced

- **Registry Platform** — the current-generation (v1.x) registry product, distinct from the archived Social Registry (Gen1)
- **Social Registry (Gen1)** — the Odoo-based predecessor registry, now in `_Archive`
- **PBMS** — Program & Beneficiary Management System; current generation documented separately from "Previous Generation" in `_Archive`
- **SPAR** — Social Payments Account Registry; a separate product pillar in the documentation
- **Farmer Registry** — a specialised registry sub-product under the Registry pillar
- **National Social Registry** — another specialised registry sub-product with PMT Score functionality
- **Staff Portal API / Partner API / Beneficiary Portal API** — the three named API boundaries of the Registry Platform
- **AWE** — referenced as a Registry integration point (full name not expanded in this document)
- **G2P Bridge** — referenced as the post-disbursement workflow component in PBMS design
- **MTS Connector** — a connector type documented in both PBMS archive and previous-gen developer zone

## Cross-references

- Registry Platform (OpenG2P Registry Platform product)
- Social Registry Gen1 (archived Odoo-based registry)
- Farmer Registry
- National Social Registry
- PBMS (Program & Beneficiary Management System)
- SPAR (Social Payments Account Registry)
- G2P Bridge (post-disbursement workflow)
- Keycloak (referenced in SPAR deployment and PBMS admin)
- eSignet (referenced in archived Social Registry ID integration)
- ODK (referenced in archived registry and PBMS offline capabilities)
- AWE (referenced as a Registry design integration)
- WebSub (referenced in Registry features and archived Social Registry data sharing)
- MOSIP / Inji (referenced indirectly via VC issuance user guides)

## Notes for synthesis

- The SUMMARY.md was truncated at the SPAR development section; the full SPAR developer documentation structure is not captured here.
- The `_Archive` paths for both Registry and PBMS are explicitly present in the TOC, meaning the GitBook preserves legacy documentation in-tree. Synthesis passes should treat pages under `_Archive` as lower-confidence and flag potential contradictions with current-generation equivalents.
- The existence of two API doc versions for the Registry Platform (1.0.0 and 1.1.0) under `developer-zone/api-documentation/` suggests the API has evolved; version-specific synthesis may be needed.
- The Farmer Registry and National Social Registry have shallow documentation (deployment + one feature page each) compared to the main Registry Platform, suggesting they are extensions or configurations of the platform rather than fully independent products.
- AWE appears only as a design topic title in this summary; its full meaning requires reading `products/registry/registry/design/awe-integration.md`.
- The G2P Bridge appears in two contexts: as a PBMS design topic (`pbms/design/g2p-bridge-workflow.md`) and as a standalone product referenced in the `_Archive` previous-generation developer repositories, suggesting it has its own independent lifecycle.
