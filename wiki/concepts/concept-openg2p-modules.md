---
title: OpenG2P Modules and Relationships
type: concept
slug: concept-openg2p-modules
sources: []
related:
  - concept-openg2p-platform
  - concept-openg2p-deployment
  - concept-registry-gen2-architecture
  - concept-approval-workflow
  - concept-audit-trail
  - entity-openg2p-registry-gen2-deployment
  - entity-farmer-registry
  - entity-national-social-registry
tags:
  - modules
  - registry
  - pbms
  - spar
  - g2p-bridge
  - beneficiary-portal
  - awe
  - audit
created: 2026-05-07T00:00:00.000Z
updated: 2026-05-07T00:00:00.000Z
confidence: low
source_urls: []
---
## Definition

OpenG2P is organised into functional modules, each independently deployable as a Helm chart cluster. The four primary modules are: **Registry** (beneficiary and social data management — collecting, validating, and managing records of individuals and households eligible for social protection), **PBMS** (Program and Beneficiary Management System — programme design, eligibility determination, enrolment, and disbursement orchestration), **SPAR** (Social Protection Account Registry — linking beneficiaries to payment accounts), and **G2P Bridge** (connecting disbursements to payment system rails). A **Beneficiary Portal** provides self-service access for registrants. These modules interact along a social protection delivery chain: a person is registered in the Registry, enrolled in a programme via PBMS, their payment account is resolved through SPAR, and benefit payment is dispatched via G2P Bridge. Two cross-cutting platform services are consumed by multiple modules: the Approval Workflow Engine (AWE) for multi-stage approval flows, and the Audit Manager for tamper-evident event logging.

## Where it appears

- [[source-gitbook-platform-architecture-platform-tech-architecture]] — top-level platform architecture diagram (visual only; enumerates modules graphically)
- [[source-gitbook-platform-architecture-pbms-tech-architecture]] — PBMS internal architecture diagram
- [[source-gitbook-platform-architecture-registry-tech-architecture]] — Registry internal architecture diagram
- [[source-gitbook-platform-architecture-async-processes-tech-architecture]] — background processing architecture
- [[source-gitbook-platform-platform-services-approval-workflow-engine-readme]] — AWE consumed by Registry (change requests) and PBMS (disbursements) as the first documented callers
- [[source-gitbook-platform-platform-services-audit-manager-functional-specifications]] — Audit Manager as a cross-module shared service
- [[entity-openg2p-registry-gen2-deployment]] — Registry module deployed as Helm umbrella chart with staff portal, partner API, beneficiary portal, and Celery components
- [[entity-farmer-registry]] and [[entity-national-social-registry]] — domain-specific Registry instantiations showing the module's extensibility

## Variants and decisions

- **Module selection**: A standalone social registry (Registry only, no PBMS) is a documented and supported configuration, as evidenced by NSR. Full-stack deployments include all four modules plus the Beneficiary Portal.
- **Shared infrastructure**: All modules share a PostgreSQL cluster (separate databases per module provisioned by `postgres-init`), a Kafka cluster, and an OpenSearch cluster from the commons layer.
- **Platform services as opt-in**: AWE and Audit Manager are standalone services that modules integrate with. They are not forced dependencies — each module's Helm chart configures whether to wire up these services.

## Related concepts

- [[concept-openg2p-platform]] — platform overview and DPG/DPI positioning
- [[concept-registry-gen2-architecture]] — detailed Registry module architecture
- [[concept-approval-workflow]] — AWE shared service
- [[concept-audit-trail]] — Audit Manager shared service
- [[concept-openg2p-deployment]] — how module Helm charts relate to the commons infrastructure layer

**Gap**: SPAR and G2P Bridge modules are not covered by any of the nine entity pages in this synthesis pass. Their internal architecture, APIs, and data models are absent from the current wiki. The module descriptions here are inferred from platform architecture diagram page titles and interoperability references. This page requires updates when SPAR and Bridge entity pages are synthesised.
