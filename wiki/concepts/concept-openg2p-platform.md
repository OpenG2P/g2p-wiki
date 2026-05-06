---
title: OpenG2P Platform Overview
type: concept
slug: concept-openg2p-platform
sources:
  - source-gitbook-platform-architecture-platform-tech-architecture
  - source-gitbook-platform-architecture-pbms-tech-architecture
  - source-gitbook-portals-and-apps-readme
  - source-gitbook-products-registry-readme
  - >-
    source-gitbook-blogs-dynamic-registry-a-foundation-for-effective-g2p-delivery
  - source-gitbook-license
related:
  - concept-openg2p-modules
  - concept-openg2p-stack
  - concept-openg2p-deployment
  - concept-openg2p-security
  - concept-registry-gen2-architecture
tags:
  - platform
  - overview
  - dpg
  - dpi
  - g2p
created: 2026-05-06T00:00:00.000Z
updated: 2026-05-06T00:00:00.000Z
confidence: low
source_urls:
  - null
  - null
  - null
  - null
  - null
  - null
---
## Definition

OpenG2P (Government-to-Person) is an open-source Digital Public Good (DPG) platform that enables governments to identify, verify, enrol, and deliver cash or in-kind benefits to eligible individuals at scale. It is positioned as Digital Public Infrastructure (DPI): a reusable, standards-compliant foundation that countries deploy as-is or extend for national contexts. The platform bundles multiple modules — Registry (beneficiary data management), PBMS (Programme and Beneficiary Management System), and associated portals — and integrates with identity, payment, and consent infrastructure. All components developed specifically for OpenG2P are licensed MPL 2.0; Odoo-derived modules carry LGPLv3. The wiki's current coverage is Registry-heavy: PBMS, SPAR, and G2P Bridge have no entity pages yet, and their architecture diagrams in GitBook carry no prose — making this page thin on detail for those modules.

## Where it appears

- [[entity-openg2p-registry-gen2-deployment]] — the Registry module's Kubernetes deployment; the most fully documented module in the wiki
- [[entity-farmer-registry]] and [[entity-national-social-registry]] — country-level Registry instantiations demonstrating the DPG extension model
- [[source-gitbook-portals-and-apps-readme]] — describes the Staff Portal (programme staff) and Beneficiary Portal (registrant self-service) that cross module boundaries
- [[source-gitbook-platform-architecture-platform-tech-architecture]] — platform-level tech architecture (diagram only; no prose)
- [[source-gitbook-platform-architecture-pbms-tech-architecture]] — PBMS architecture (diagram only)
- [[source-gitbook-blogs-dynamic-registry-a-foundation-for-effective-g2p-delivery]] — frames Registry as DPI for G2P delivery, distinguishing a platform registry from a plain database
- [[source-gitbook-license]] — licensing terms for the codebase

## Variants and decisions

- **Single-module deployment** — countries can deploy only the Registry (with or without PBMS) for a specific programme without adopting the full platform stack.
- **Domain-specific extension** — the Registry uses a thin-wrapper pattern ([[concept-registry-thin-wrapper-pattern]]) to instantiate domain-specific registries (farmer, national social) without forking platform infrastructure.
- **Open-source hosting** — the platform is self-hosted by implementing countries; no SaaS offering is documented. Cloud (AWS) and on-premises Kubernetes paths are both supported.
- **Odoo heritage** — older generation modules (Gen1) were built on Odoo/Python. Gen2 modules are FastAPI-based. Both coexist in the current release; the 1.1.0 release test results list Gen1-style modules (ODK, Smart Scanner, Service Provider Portal) alongside Registry Gen2.

## Related concepts

- [[concept-openg2p-modules]] — breakdown of each module and their relationships
- [[concept-openg2p-stack]] — technology choices across the platform
- [[concept-openg2p-deployment]] — deployment architectures (single-node, three-node, scaled)
- [[concept-openg2p-security]] — security controls and posture
- [[concept-registry-gen2-architecture]] — the Registry Gen2 module cluster in detail
