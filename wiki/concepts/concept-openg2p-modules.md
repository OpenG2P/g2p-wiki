---
title: OpenG2P Modules and Their Relationships
type: concept
slug: concept-openg2p-modules
sources:
  - raw/repos/openg2p-registry-gen2-apis/README.md
  - raw/repos/openg2p-registry-gen2-deployment/README.md
related:
  - concept-openg2p-platform
  - comparison-registry-gen2-architecture
  - concept-approval-workflow-engine
  - concept-iam-rbac
tags:
  - modules
  - registry
  - pbms
  - spar
  - g2p-bridge
  - architecture
created: 2026-05-12T00:00:00.000Z
updated: 2026-05-12T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-apis/blob/cab0a3af4061d5223bb42795706ccad7856b095b/README.md
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-deployment/blob/a535f89e8ec52b9d62fcc5fca40b91d42a814a4c/README.md
---
## Definition

OpenG2P is composed of four delivery-chain modules and two platform-level services that cut across them. The delivery-chain modules correspond to distinct stages of the G2P benefit lifecycle: **Registry** (who is eligible — enumeration, registration, and change management for beneficiary records), **PBMS** (programme enrolment and eligibility processing — benefit calculation and disbursement scheduling), **SPAR** (Social Protection Account Registry — self-reported financial account data for payment routing), and **G2P Bridge** (routing actual disbursements to payment systems). The platform services are the **Approval Workflow Engine** (AWE, multi-stage approval orchestration for staged mutations and disbursements) and a shared **IAM layer** (Keycloak + openg2p-iam-service). A **Beneficiary Portal** gives citizens self-service access to their records and applications. This wiki currently has full entity coverage only for the Registry Gen2 family; PBMS, SPAR, and G2P Bridge are confirmed to exist (from security audit reports) but do not yet have entity pages.

## Where it appears

- [[entity-openg2p-registry-gen2-apis]] — Registry Gen2: Staff Portal, Partner, and Beneficiary Portal API surfaces
- [[entity-openg2p-registry-gen2-core]] — Registry Gen2 data ingestion and classification pipeline
- [[entity-farmer-registry]] — Domain-specific Registry instantiation (agriculture)
- [[entity-national-social-registry]] — Country-level social protection Registry
- [[source-gitbook-platform-architecture-pbms-tech-architecture]] — PBMS architecture (diagram only; no entity page yet)
- [[source-gdrive-pdf-1pxdivhyihevk07s6teyswvwlqhsmon7u]] — SPAR confirmed as a production module (3 pentest findings, all remediated)
- [[source-gdrive-pdf-1szuivgsq2bpnqk69al8r5h7vdwqri3nf]] — G2P Bridge confirmed as a production module (7 pentest findings, all remediated)
- [[concept-approval-workflow-engine]] — Platform-level approval orchestration; integrated with Registry CRs; planned for PBMS disbursements
- [[concept-iam-rbac]] — Shared IAM/RBAC layer across all modules

## Variants and decisions

- **Module coupling**: modules are loosely coupled at the API level via G2P Connect / DCI protocols; a country can deploy Registry alone, or add modules incrementally as programme maturity grows.
- **Registry customisation**: any domain can instantiate the Registry via the thin-wrapper pattern without forking the platform. See [[concept-registry-thin-wrapper-pattern]].
- **AWE integration depth**: AWE is opted into per artifact type. Registry Change Requests are the first integrated caller. PBMS disbursements are planned. Other modules are not yet wired.
- **Gap**: PBMS, SPAR, and G2P Bridge entity pages are absent from this wiki. Architecture is visible only through security audit reports and stub architecture diagrams in GitBook. These module repositories should be prioritised for ingestion.

## Related concepts

- [[concept-openg2p-platform]]
- [[comparison-registry-gen2-architecture]]
- [[concept-approval-workflow-engine]]
- [[concept-iam-rbac]]
- [[concept-registry-thin-wrapper-pattern]]
