---
title: OpenG2P Platform Overview
type: concept
slug: concept-openg2p-platform
sources:
  - raw/repos/openg2p-commons-deployment/README.md
  - raw/repos/openg2p-deployment/README.md
  - raw/repos/farmer-registry/README.md
  - raw/repos/national-social-registry/README.md
related:
  - concept-openg2p-modules
  - concept-openg2p-stack
  - concept-openg2p-deployment
  - concept-openg2p-security
  - concept-openg2p-releases
  - entity-openg2p-commons-deployment
  - entity-openg2p-deployment
  - entity-farmer-registry
  - entity-national-social-registry
tags:
  - platform
  - dpi
  - dpg
  - overview
  - open-source
created: 2026-06-10T00:00:00.000Z
updated: 2026-06-10T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/openg2p-commons-deployment/blob/b05ca43b2c6f0f7b85941e9ad846d00cf6eaf03c/README.md
  - >-
    https://github.com/OpenG2P/openg2p-deployment/blob/540d8c2c329c3d887fdd198a8f85a48f111b0d4f/README.md
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/8763b08371df96af3ba39429b3998da96bc4ed25/README.md
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/2df31fb768261bca67158dd94fd83c23155495f4/README.md
---
## Definition

OpenG2P (Government-to-Person) is an open-source Digital Public Infrastructure (DPI) platform that enables governments and humanitarian organisations to register beneficiaries, manage social protection programmes, and disburse benefits directly to people. It is positioned as a Digital Public Good (DPG) licensed under MPL 2.0 (for OpenG2P-authored code) and LGPLv3 (for Odoo-derived components). The platform is modular: it ships four core product lines — Registry (who the beneficiaries are), PBMS (Programme and Beneficiary Management System — eligibility and programme management), SPAR (Social Protection Account Registry — linking beneficiaries to financial accounts), and G2P Bridge (disbursement orchestration to payment rails) — plus a set of shared platform services (IAM, Audit Manager, Approval Workflow Engine, ID Generator) that every product module consumes. Its design philosophy is standards-based interoperability: it implements G2P Connect, DCI (Digital Convergence Initiative), and GovStack so that implementations can interoperate with national identity systems, payment rails, and data-sharing frameworks without bespoke integration work.

## Where it appears

- [[entity-openg2p-commons-deployment]] — shared infrastructure foundation (PostgreSQL, Kafka, Redis, Keycloak, MinIO) every deployment depends on
- [[entity-openg2p-deployment]] — Helm chart packaging for eSignet, Artifactory, and G2P Bridge
- [[entity-farmer-registry]] — Registry product instantiation for the agricultural domain
- [[entity-national-social-registry]] — Registry product instantiation for national social protection
- [[entity-audit-manager]] — platform-level audit event ingestion service
- [[entity-awe]] — platform-level multi-stage approval workflow service
- [[entity-id-generator]] — platform-level unique numeric ID dispensing service
- [[entity-openg2p-iam-service]] — platform-level authentication and authorisation backbone
- [[source-gitbook-interoperability]] — enumerates the seven open standards OpenG2P has implemented (G2P Connect, DCI, GovStack, and others)
- [[source-gitbook-blogs-openg2p-and-sdg-goals]] — frames the platform mission against UN SDGs; describes digital cash-transfer and in-kind support delivery
- [[source-gitbook-blogs-dynamic-registry-a-foundation-for-effective-g2p-delivery]] — makes the case for dynamic social registries as DPI; distinguishes registries from ordinary databases on verified identity, data integration, and interoperability
- [[source-gitbook-license]] — dual-licence stance (MPL 2.0 / LGPLv3); DPG compliance rationale

## Variants and decisions

**DPG licensing split.** OpenG2P uses MPL 2.0 for code it authored directly and LGPLv3 for components that extend the Odoo Platform Community Edition. MPL 2.0 applies file-level copyleft, sufficient for DPG obligations without requiring full GPL propagation to dependent works. The split reflects OpenG2P's origin as an extension of UNDP's Odoo-based system (see [[source-gitbook-blogs-why-odoo]]).

**Standards-first interoperability.** The platform participates in G2P Connect, DCI, and GovStack rather than defining its own protocols. This means programme interoperability can be achieved without bespoke integration work at the cost of dependence on evolving external standards bodies.

**Modular product lines with shared platform services.** Product modules (Registry, PBMS, SPAR, Bridge) are independently deployable; shared platform services (IAM, Audit Manager, AWE, ID Generator) are not bundled into each product but deployed once per environment and called over HTTP. This reduces per-product maintenance burden but requires each deployment to provision the shared services first.

**Gap:** The primary OpenG2P documentation README (a GitBook root page) was not among the entity canonical paths ingested in this pass. Module descriptions are drawn from product-specific READMEs and blog sources rather than a single authoritative overview document. The [[source-gitbook-deployment-openg2p-deployment-model]] source is the closest to a platform-level architecture reference available.

## Related concepts

- [[concept-openg2p-modules]]
- [[concept-openg2p-stack]]
- [[concept-openg2p-deployment]]
- [[concept-openg2p-security]]
- [[concept-openg2p-releases]]
