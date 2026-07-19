---
title: OpenG2P Modules and Their Relationships
type: concept
slug: concept-openg2p-modules
sources:
  - raw/repos/farmer-registry/README.md
  - raw/repos/national-social-registry/README.md
  - raw/repos/openg2p-commons-deployment/README.md
  - raw/repos/openg2p-deployment/README.md
  - raw/repos/audit-manager/README.md
  - raw/repos/awe/README.md
  - raw/repos/id-generator/docs/functional-specs.md
  - raw/repos/openg2p-iam-service/README.md
related:
  - concept-openg2p-platform
  - concept-openg2p-deployment
  - concept-openg2p-stack
  - concept-registry-thin-wrapper-pattern
  - concept-approval-workflow-engine
  - concept-iam-rbac
  - concept-audit-trail
  - entity-farmer-registry
  - entity-national-social-registry
  - entity-audit-manager
  - entity-awe
  - entity-id-generator
  - entity-iam-service
  - entity-openg2p-commons-deployment
  - entity-openg2p-deployment
tags:
  - modules
  - registry
  - pbms
  - spar
  - g2p-bridge
  - beneficiary-portal
  - platform-services
  - delivery-chain
created: 2026-06-10T00:00:00.000Z
updated: 2026-06-10T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/8763b08371df96af3ba39429b3998da96bc4ed25/README.md
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/2df31fb768261bca67158dd94fd83c23155495f4/README.md
  - >-
    https://github.com/OpenG2P/openg2p-commons-deployment/blob/b05ca43b2c6f0f7b85941e9ad846d00cf6eaf03c/README.md
  - >-
    https://github.com/OpenG2P/openg2p-deployment/blob/540d8c2c329c3d887fdd198a8f85a48f111b0d4f/README.md
  - >-
    https://github.com/OpenG2P/audit-manager/blob/01daf0c352b8572ef57144299d89fde03656b037/README.md
  - >-
    https://github.com/OpenG2P/awe/blob/de52470b9a0fc32e21076f610d2cad72ea01b7f4/README.md
  - >-
    https://github.com/OpenG2P/id-generator/blob/76b708ede20f43f3d2e5de8980536dfd2ebfc467/docs/functional-specs.md
  - >-
    https://github.com/OpenG2P/openg2p-iam-service/blob/2b3b8afe1dea259d1aacb78b1de604a61bb141fb/README.md
---
## Definition

OpenG2P is structured as four product modules and a set of shared platform services. The four product modules form a delivery chain: **Registry** establishes who the beneficiaries are (identity, household composition, domain attributes); **PBMS** (Programme and Beneficiary Management System) determines eligibility, manages programmes, and tracks beneficiary enrolment; **SPAR** (Social Protection Account Registry) links registered beneficiaries to payment accounts (bank, mobile money, voucher); **G2P Bridge** orchestrates the disbursement of programme payments to the appropriate payment rails. The shared platform services — IAM, Audit Manager, Approval Workflow Engine, ID Generator, Master Data Service — provide cross-cutting concerns so that each product module does not need to re-implement authentication, audit, approvals, or ID generation.

## Where it appears

**Registry:**
- [[entity-farmer-registry]] — Registry Gen 2 instantiation for agricultural programmes; domain model covers farmer, household, land, crop, livestock, farm inputs, membership
- [[entity-national-social-registry]] — Registry Gen 2 instantiation for national social protection targeting; domain model covers individual and household; explicitly labelled "prototype"
- [[source-gitbook-blogs-dynamic-registry-a-foundation-for-effective-g2p-delivery]] — positions the dynamic registry as core DPI; distinguishes it from static databases on identity verification, data integration, and interoperability dimensions
- [[source-gdrive-sheet-1bnkfyo0dai2m9mvath17tuaagkoaei-k-v9vggi-iw]] — Registry v4.0.0 QA test results spreadsheet

**PBMS:**
- [[source-gdrive-pdf-1gdijqbeusw9p7h9wlr0qwxiyfk5kepwy]] — PBMS penetration re-test report (June 2025)
- [[source-gdrive-sheet-1ifbrcoybotczyd-yqz-kcglzrxll4qnczmidh9xqs1a]] — OpenG2P 1.1.0 release test tracker: covers PBMS under "Program Management" module
- [[source-gitbook-pbms-design-pbms-tech-architecture]] — PBMS tech architecture diagram (image only; no text description available in source)

**SPAR:**
- [[source-gdrive-pdf-1pxdivhyihevk07s6teyswvwlqhsmon7u]] — SPAR API penetration re-test report (June 2025)
- [[source-gitbook-interoperability]] — SPAR listed as implementing G2P Connect and DCI interfaces

**G2P Bridge:**
- [[entity-openg2p-deployment]] — G2P Bridge Helm chart packaged here; bundles PostgreSQL and Redis as optional subcharts
- [[source-gdrive-pdf-1szuivgsq2bpnqk69al8r5h7vdwqri3nf]] — G2P Bridge API penetration re-test report (June 2025)

**Shared platform services:**
- [[entity-audit-manager]] — centralised audit event ingestion (CloudEvents); write-only, fire-and-forget from callers
- [[entity-awe]] — multi-stage approval workflow; one deployment per consuming module
- [[entity-id-generator]] — unique numeric ID dispensing from pre-generated PostgreSQL pools; used by Registry verticals for foundational IDs
- [[entity-iam-service]] — authentication backbone (OAuth2/OIDC via Authlib) and fine-grained RBAC for all portals
- [[source-gitbook-platform-platform-services-master-data-service-readme]] — Master Data Service (stub; no content available in source)

## Variants and decisions

**Registry as a vertical platform, not a generic service.** The Registry module is deployed as a domain-specific instantiation (Farmer Registry, NSR, or custom variant) rather than a generic service. Each instantiation adds domain models via a Python extension package; all other behaviour is inherited from the base platform. See [[concept-registry-thin-wrapper-pattern]].

**One AWE instance per product module.** The Approval Workflow Engine deploys separately for each product that requires approvals. Policy namespaces, webhook configuration, SLA settings, and approval histories are fully isolated per module. This is an architectural constraint documented in [[entity-awe]].

**Platform services are shared, not embedded.** IAM, Audit Manager, and ID Generator are deployed once per environment and called over HTTP by all product modules. Product modules do not embed their own copies of these services.

**Beneficiary Portal as a product-module component.** Each product module with citizen-facing access (Registry, SPAR) ships its own beneficiary portal API and UI. There is no single cross-module beneficiary portal. NSR explicitly provisions a `benePortalApi` Deployment; the 1.1.0 test tracker covers "Self Service Portal" as a distinct test module.

**Module internals — where to read deeper.** Each product module now has a dedicated entity page carrying its code-level lens: [[entity-registry-platform]], [[entity-pbms]], [[entity-spar]], and [[entity-g2p-bridge]]. Consult those for public surface (APIs), data model, and cross-layer flows. The pentest reports and architecture-diagram sources cited above remain useful for the security and topology view, but the authoritative implementation detail lives in the entity pages.

## Related concepts

- [[concept-openg2p-platform]]
- [[concept-registry-thin-wrapper-pattern]]
- [[concept-approval-workflow-engine]]
- [[concept-iam-rbac]]
- [[concept-audit-trail]]
