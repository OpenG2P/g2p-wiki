---
title: OpenG2P Platform Overview
type: concept
slug: concept-openg2p-platform
sources:
  - raw/repos/openg2p-registry-gen2-deployment/README.md
  - raw/repos/national-social-registry/README.md
  - raw/repos/farmer-registry/README.md
related:
  - concept-openg2p-modules
  - concept-openg2p-stack
  - concept-openg2p-deployment
  - concept-openg2p-security
  - concept-registry-gen2-extension-pattern
tags:
  - platform
  - overview
  - dpg
  - dpi
  - g2p
created: 2026-05-08T00:00:00.000Z
updated: 2026-05-08T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-deployment/blob/a535f89e8ec52b9d62fcc5fca40b91d42a814a4c/README.md
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/5de12bb1438dadcf22bd383101cb0c53c40e19e3/README.md
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/c5e4dfa9caa5338ea31f80ff250b96965bbd66cd/README.md
---
## Definition

OpenG2P (Open Government-to-Person) is an open-source Digital Public Good (DPG) and Digital Public Infrastructure (DPI) platform that enables governments and humanitarian organisations to target, enrol, and deliver social benefits to populations at scale. The platform is composed of four core modules — **Registry** (maintaining and managing registrant populations), **PBMS** (Programme and Beneficiary Management System, handling programme logic and disbursements), **SPAR** (Social Payment Account Registry, linking registrants to payment accounts), and **G2P Bridge** (connecting disbursements to payment rails) — plus a **Beneficiary Portal** for citizen self-service. All modules share a common infrastructure layer: Keycloak for identity and access management, Kubernetes and Helm for deployment, PostgreSQL for persistence, and open interoperability standards (G2P Connect, DCI, GovStack). OpenG2P is licensed MPL 2.0 for its own modules and LGPLv3 for Odoo-derived components, enabling free distribution as DPG while also functioning as shared DPI when deployed nationally.

## Where it appears

- [[entity-openg2p-registry-gen2-deployment]] — the Helm umbrella chart coordinating the full Registry stack
- [[entity-openg2p-registry-gen2-apis]] — four API surfaces (staff, partner, beneficiary, field-agent) realising Registry access
- [[entity-farmer-registry]] — Registry domain variant instantiated for agricultural social-protection
- [[entity-national-social-registry]] — national-context Registry variant; the canonical worked example of the extension pattern
- [[entity-openg2p-registry-gen2-core]] — second-generation data ingestion engine shared across all Registry deployments
- [[source-gitbook-interoperability]] — lists the open standards OpenG2P has implemented (G2P Connect, DCI, GovStack)
- [[source-gitbook-platform-architecture-platform-tech-architecture]] — platform tech architecture (diagram only)
- [[source-gitbook-deployment-concepts-openg2p-deployment-model]] — three-tier deployment model overview

## Variants and decisions

- **DPG vs DPI framing**: OpenG2P is simultaneously a freely licensed codebase (DPG) and a shared infrastructure platform (DPI). Countries deploying it as DPI operate an extensible running platform; those using it as DPG treat the source as an adoptable baseline.
- **Module coupling**: The four core modules form a logical delivery chain (Registry → PBMS → G2P Bridge / SPAR), but are independently deployable. Interoperability via open standards is the coupling mechanism, not hard dependencies.
- **Extension vs fork**: The Registry is explicitly designed for domain-specific extension via thin wrapper repos rather than forking, preserving upgrade paths across national and sectoral contexts. See [[concept-registry-gen2-extension-pattern]].
- **Coverage gap**: The entities currently ingested cover the Registry module family in depth. PBMS, SPAR, and G2P Bridge entity pages have not yet been created. This page will increase in confidence once those entities are ingested.

## Related concepts

- [[concept-openg2p-modules]]
- [[concept-openg2p-stack]]
- [[concept-openg2p-deployment]]
- [[concept-openg2p-security]]
- [[concept-openg2p-releases]]
- [[concept-registry-gen2-extension-pattern]]
