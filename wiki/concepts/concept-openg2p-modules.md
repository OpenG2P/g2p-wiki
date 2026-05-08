---
title: OpenG2P Modules and Their Relationships
type: concept
slug: concept-openg2p-modules
sources:
  - raw/repos/openg2p-registry-gen2-deployment/README.md
  - raw/repos/openg2p-registry-gen2-apis/README.md
  - raw/repos/openg2p-registry-gen2-core/README.md
  - raw/repos/national-social-registry/README.md
  - raw/repos/farmer-registry/README.md
related:
  - concept-openg2p-platform
  - concept-openg2p-stack
  - concept-openg2p-deployment
  - concept-registry-gen2-extension-pattern
  - concept-approval-workflow-engine
tags:
  - modules
  - registry
  - pbms
  - spar
  - g2p-bridge
  - beneficiary-portal
  - architecture
created: 2026-05-08T00:00:00.000Z
updated: 2026-05-08T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-deployment/blob/a535f89e8ec52b9d62fcc5fca40b91d42a814a4c/README.md
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-apis/blob/cab0a3af4061d5223bb42795706ccad7856b095b/README.md
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-core/blob/825743f3e915676030502ecfd7082f0f34ca83f6/README.md
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/5de12bb1438dadcf22bd383101cb0c53c40e19e3/README.md
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/c5e4dfa9caa5338ea31f80ff250b96965bbd66cd/README.md
---
## Definition

OpenG2P is structured as a set of distinct but interoperable modules, each owning a defined segment of the government-to-person benefit delivery chain. The **Registry** identifies and manages the population of potential beneficiaries. **PBMS** (Programme and Beneficiary Management System) determines who qualifies for which programme, manages enrolment, and orchestrates disbursements. **SPAR** (Social Payment Account Registry) stores and resolves payment account linkages for registrants. **G2P Bridge** connects PBMS disbursement instructions to real payment rails. The **Beneficiary Portal** gives citizens self-service access to programme information and application status. Platform services — the **Approval Workflow Engine (AWE)**, **Consent Management**, and **IAM Service** — are shared across modules rather than embedded in any one.

## Where it appears

**Registry:**
- [[entity-openg2p-registry-gen2-deployment]] — Helm chart; the operational view of the Registry module
- [[entity-openg2p-registry-gen2-apis]] — Staff Portal API, Partner API, Beneficiary Portal API, Agency App API
- [[entity-openg2p-registry-gen2-core]] — Gen2 ingestion pipeline
- [[entity-openg2p-registry-gen2-celery]] — async background processing
- [[entity-openg2p-registry-gen2-staff-portal-ui]] — operator browser interface
- [[entity-farmer-registry]] — agricultural domain variant
- [[entity-national-social-registry]] — national social protection variant

**Platform services:**
- [[source-gitbook-platform-platform-services-approval-workflow-engine-readme]] — AWE: multi-stage approval orchestration for Registry change requests and PBMS disbursements
- [[source-gitbook-consent-management-design-detailed-design-notes]] — Consent Management: 17-endpoint module governing data-sharing consent lifecycle
- [[source-gitbook-identity-and-access-management-readme]] — IAM: Keycloak (auth) + iam-service (RBAC)

**PBMS / SPAR / Bridge / Beneficiary Portal:**
- [[source-gitbook-platform-architecture-pbms-tech-architecture]] — PBMS architecture (diagram only; no entity page yet)
- [[source-gitbook-interoperability]] — describes how modules connect to external systems via G2P Connect and DCI
- No entity pages yet for PBMS, SPAR, G2P Bridge, or Beneficiary Portal — these are a significant wiki gap.

## Variants and decisions

- **Registry instantiation model**: The Registry module is not a single deployment but a platform that is instantiated per domain (agriculture, national social protection, etc.) via thin wrapper repos. Each instantiation is independently versioned but shares all core infrastructure. See [[concept-registry-gen2-extension-pattern]].
- **Platform services vs module services**: AWE, Consent Management, and IAM are deliberately platform-scoped — they serve any module — rather than being embedded in the Registry or PBMS. This avoids duplicating approval logic across modules.
- **Delivery chain integration**: The chain Registry → PBMS → G2P Bridge / SPAR is logical, not hard-coded. Modules communicate through the Partner API (for data sharing) and G2P Connect / DCI standards (for interoperability), not direct service calls in the ingest path.
- **Beneficiary Portal API gap**: The Beneficiary Portal API's application submission surface (`get_my_applications`, `get_application`, `submit_application`) is entirely TODO in the current codebase. The portal can display programme information but cannot accept applications programmatically. See [[entity-openg2p-registry-gen2-apis]].

## Related concepts

- [[concept-openg2p-platform]]
- [[concept-openg2p-stack]]
- [[concept-openg2p-deployment]]
- [[concept-approval-workflow-engine]]
- [[concept-registry-gen2-extension-pattern]]
