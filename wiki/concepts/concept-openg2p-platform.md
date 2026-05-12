---
title: OpenG2P Platform Overview
type: concept
slug: concept-openg2p-platform
sources:
  - raw/repos/openg2p-registry-gen2-deployment/README.md
  - raw/repos/openg2p-registry-gen2-apis/README.md
related:
  - concept-openg2p-modules
  - concept-openg2p-stack
  - concept-openg2p-deployment
  - concept-openg2p-security
  - comparison-registry-gen2-architecture
tags:
  - platform
  - overview
created: 2026-05-12T00:00:00.000Z
updated: 2026-05-12T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-deployment/blob/a535f89e8ec52b9d62fcc5fca40b91d42a814a4c/README.md
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-apis/blob/cab0a3af4061d5223bb42795706ccad7856b095b/README.md
---
## Definition

OpenG2P is an open-source digital platform for government-to-person (G2P) benefit delivery. It provides core infrastructure for social-protection programmes: identifying and registering eligible beneficiaries, managing programme enrolment and eligibility, routing benefits to financial accounts, and producing accountability data for programme administrators. The platform is structured as loosely coupled modules — Registry, PBMS (Programme and Beneficiary Management System), SPAR (Social Protection Account Registry), and G2P Bridge — that can be deployed together or independently. OpenG2P implements open interoperability standards (G2P Connect, DCI, GovStack) to integrate with national ID systems, payment rails, and data-sharing frameworks without vendor lock-in.

## Where it appears

- [[entity-openg2p-registry-gen2-apis]] — Registry Gen2 API layer: staff, partner, and beneficiary portal surfaces
- [[entity-openg2p-registry-gen2-core]] — Registry Gen2 partner-data ingestion and classification engine
- [[entity-openg2p-registry-gen2-deployment]] — Kubernetes Helm umbrella chart for the full Registry stack
- [[entity-openg2p-registry-gen2-staff-portal-ui]] — Browser-based operator interface for the Registry
- [[entity-farmer-registry]] — Domain-specific Registry instantiation for agricultural programmes
- [[entity-national-social-registry]] — Country-level social registry built on Registry Gen2
- [[concept-approval-workflow-engine]] — Platform-level multi-stage approval orchestration service
- [[source-gitbook-interoperability]] — Interoperability standards the platform implements (G2P Connect, DCI, GovStack)
- [[source-gitbook-platform-architecture-platform-tech-architecture]] — Platform architecture diagram (primary visual reference)
- [[source-gitbook-deployment-concepts-openg2p-deployment-model]] — Deployment architecture overview

## Variants and decisions

- **Module composition**: Registry alone enables enumeration and targeting; adding PBMS enables programme management; SPAR stores self-reported financial account data; G2P Bridge routes disbursements to payment systems. There is no mandatory coupling.
- **Registry domain customisation**: the Registry Gen2 platform extends via thin-wrapper packages (see [[concept-registry-thin-wrapper-pattern]]); Farmer Registry and NSR demonstrate two domain customisations without forking the platform.
- **Standards depth**: G2P Connect and DCI protocol support is built into the platform APIs; implementers configure which endpoints to expose to external systems.

## Related concepts

- [[concept-openg2p-modules]]
- [[concept-openg2p-stack]]
- [[concept-openg2p-deployment]]
- [[concept-openg2p-security]]
- [[concept-iam-rbac]]
- [[concept-approval-workflow-engine]]
