---
title: OpenG2P Platform Overview
type: concept
slug: concept-openg2p-platform
sources:
  - raw/repos/openg2p-registry-gen2-core/README.md
  - raw/repos/openg2p-registry-gen2-apis/README.md
  - raw/repos/openg2p-registry-gen2-deployment/README.md
  - raw/repos/farmer-registry/README.md
  - raw/repos/national-social-registry/README.md
related:
  - concept-openg2p-modules
  - concept-openg2p-stack
  - concept-openg2p-deployment
  - concept-openg2p-security
  - concept-openg2p-interoperability
  - concept-openg2p-releases
tags:
  - platform
  - overview
  - dpg
  - dpi
  - social-protection
created: 2026-05-09T00:00:00.000Z
updated: 2026-05-09T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-core/blob/825743f3e915676030502ecfd7082f0f34ca83f6/README.md
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-apis/blob/cab0a3af4061d5223bb42795706ccad7856b095b/README.md
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-deployment/blob/a535f89e8ec52b9d62fcc5fca40b91d42a814a4c/README.md
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/c5e4dfa9caa5338ea31f80ff250b96965bbd66cd/README.md
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/5de12bb1438dadcf22bd383101cb0c53c40e19e3/README.md
---
## Definition

OpenG2P (Open Government to Person) is an open-source Digital Public Good (DPG) platform for government social-protection delivery, designed to function as sovereign Digital Public Infrastructure (DPI). It provides a modular suite of services covering the full beneficiary-management lifecycle: maintaining a registry of potential beneficiaries, managing programme eligibility and enrolment, routing payments to beneficiaries, and enabling citizen self-service. The four primary product modules are Registry, PBMS (Programme and Beneficiary Management System), SPAR (Social Protection Account Registry), and G2P Bridge. All code developed specifically for OpenG2P is licensed under MPL 2.0; Odoo-derived modules use LGPLv3 ([[source-gitbook-license]]). Interoperability with national identity systems and open standards bodies (G2P Connect, DCI, GovStack) is a foundational design principle rather than a post-hoc integration ([[source-gitbook-interoperability]]).

## Where it appears

- [[entity-openg2p-registry-gen2-core]] — beneficiary data ingestion engine and registry pipeline
- [[entity-openg2p-registry-gen2-apis]] — four API surfaces serving staff, partners, beneficiaries, and field agents
- [[entity-openg2p-registry-gen2-staff-portal-ui]] — browser interface for registry operators
- [[entity-farmer-registry]] — domain-specific Registry instantiation for agricultural programmes
- [[entity-national-social-registry]] — national-level social protection registry instantiation
- [[concept-openg2p-modules]] — full module landscape and how the modules relate
- [[concept-openg2p-deployment]] — how the platform deploys as Kubernetes-based infrastructure
- [[source-gitbook-interoperability]] — interoperability as foundational design principle; G2P Connect, DCI, GovStack
- [[source-gdrive-pdf-1iwgumdbj-rkff5o1u5f9kre1wgpiwy-6]] — June 2025 security assurance letter confirming production readiness across all four major applications

## Variants and decisions

- **Full stack vs. selected modules**: Implementers can deploy only the Registry for a social registry use case, layer on PBMS for programme management, or extend with SPAR for payment routing. All four core modules are independently deployable as separate Helm charts.
- **Domain-specific registries**: The platform supports domain-specific extensions (Farmer Registry, NSR) via a thin-wrapper pattern rather than requiring separate forks of the core platform ([[concept-registry-gen2-architecture]]).
- **DPG/DPI positioning**: Open-source licensing, modular architecture, and conformance to international standards are deliberate choices enabling adoption by national governments. As of June 2025 the four core applications have completed third-party penetration testing and received a security assurance letter ([[concept-openg2p-security]]).
- **Hosting sovereignty**: Deployments are self-hosted on Kubernetes (on-premises or cloud) with no platform lock-in. A WireGuard VPN bastion restricts admin interfaces to authorised operators.

## Related concepts

- [[concept-openg2p-modules]]
- [[concept-openg2p-stack]]
- [[concept-openg2p-deployment]]
- [[concept-openg2p-security]]
- [[concept-openg2p-interoperability]]
- [[concept-openg2p-releases]]
- [[concept-openg2p-iam]]
