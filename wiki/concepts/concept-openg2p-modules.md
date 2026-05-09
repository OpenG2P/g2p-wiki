---
title: OpenG2P Modules and Their Relationships
type: concept
slug: concept-openg2p-modules
sources:
  - raw/repos/openg2p-registry-gen2-core/README.md
  - raw/repos/openg2p-registry-gen2-apis/README.md
  - raw/repos/openg2p-registry-gen2-deployment/README.md
  - raw/repos/farmer-registry/README.md
  - raw/repos/national-social-registry/README.md
related:
  - concept-openg2p-platform
  - concept-registry-gen2-architecture
  - concept-approval-workflow-engine
  - concept-openg2p-iam
  - concept-openg2p-interoperability
  - entity-openg2p-registry-gen2-core
  - entity-openg2p-registry-gen2-apis
tags:
  - modules
  - registry
  - pbms
  - spar
  - g2p-bridge
  - beneficiary-portal
  - platform-services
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

OpenG2P is structured as four primary product modules — Registry, PBMS (Programme and Beneficiary Management System), SPAR (Social Protection Account Registry), and G2P Bridge — plus a set of cross-cutting platform services (Approval Workflow Engine, IAM Service, Consent Management). Each module is independently deployable as its own Helm chart with its own release cadence. Together they cover the full G2P delivery chain from beneficiary targeting to cash-in-hand payment. As of June 2025, all four product modules have completed third-party security assurance ([[source-gdrive-pdf-1iwgumdbj-rkff5o1u5f9kre1wgpiwy-6]]).

## Where it appears

**Registry (Social Registry / Farmer Registry / NSR):**
- [[entity-openg2p-registry-gen2-core]] — ingestion pipeline: receives partner data, classifies, enriches, writes through change-request pipeline
- [[entity-openg2p-registry-gen2-apis]] — four API surfaces: staff portal (50+ endpoints), partner API (DCI + ingest), beneficiary portal, agency app
- [[entity-openg2p-registry-gen2-staff-portal-ui]] — browser UI for registry operators
- [[entity-farmer-registry]] — agricultural domain instantiation of the Registry platform
- [[entity-national-social-registry]] — national social protection instantiation of the Registry platform
- [[source-gitbook-products-registry-registry-deployment-helm-chart-4-x]] — Registry Helm chart v4.x deployment guide
- [[source-gitbook-products-registry-farmer-registry]] — Farmer Registry product documentation

**PBMS (Programme and Beneficiary Management System):**
- Manages programme eligibility rules, enrolment cycles, and benefit disbursement
- Penetration-tested June 2025: 15 initial vulnerabilities, all remediated ([[source-gdrive-pdf-1gdijqbeusw9p7h9wlr0qwxiyfk5kepwy]])
- Technical architecture documented as a diagram in [[source-gitbook-platform-architecture-pbms-tech-architecture]]
- Not yet ingested as entity pages; internal architecture is known only from documentation

**SPAR (Social Protection Account Registry):**
- Maintains the mapping between beneficiary identifiers and payment account details (financial service provider accounts)
- Penetration-tested June 2025: 3 initial vulnerabilities, all remediated ([[source-gdrive-pdf-1pxdivhyihevk07s6teyswvwlqhsmon7u]])
- Referenced as an interoperability participant in [[source-gitbook-interoperability]]
- Not yet ingested as entity pages

**G2P Bridge:**
- Routes payments from PBMS to financial service providers; the cash-out layer of the delivery chain
- Penetration-tested June 2025: 7 initial vulnerabilities (1 High, 6 Medium), all remediated ([[source-gdrive-pdf-1szuivgsq2bpnqk69al8r5h7vdwqri3nf]])
- Not yet ingested as entity pages

**Cross-cutting platform services:**
- **Approval Workflow Engine (AWE)** — configurable multi-stage approval orchestration; first integration is Registry change requests ([[source-gitbook-platform-platform-services-approval-workflow-engine-readme]])
- **IAM Service (`openg2p-iam-service`)** — centralised RBAC; all modules' staff APIs route permissions through it ([[source-gitbook-identity-and-access-management-readme]])
- **Consent Management** — consent lifecycle (pending → authenticated → granted/rejected); 17 API endpoints, 6 data models ([[source-gitbook-consent-management-design-detailed-design-notes]])
- **Monitoring & Reporting** — Prometheus/Grafana (health), Fluentd/OpenSearch (logs), Superset (dashboards), Debezium/Kafka CDC (reporting pipeline) ([[source-gitbook-monitoring-and-reporting-readme]])

## Variants and decisions

**The delivery chain:**
A typical G2P cycle: beneficiary data enters the **Registry** (via partner ingest or intake form) → eligibility determined in **PBMS** → payment account resolved via **SPAR** → disbursement routed through **G2P Bridge** → confirmation flows back. This chain is inferred from module descriptions; no cross-module flow page exists yet.

**Module coupling:**
Modules are loosely coupled via well-defined APIs (G2P Connect protocol, DCI envelopes) rather than shared databases. Each module owns its own PostgreSQL database within the shared PostgreSQL server.

**Gaps in ingested knowledge:**
PBMS, SPAR, and G2P Bridge entity pages have not yet been ingested. Claims about their internal architecture rely solely on documentation and penetration test summaries. The delivery chain described above is inferred; an authoritative flow page should be created once those modules are ingested.

## Related concepts

- [[concept-openg2p-platform]]
- [[concept-registry-gen2-architecture]]
- [[concept-approval-workflow-engine]]
- [[concept-openg2p-interoperability]]
- [[concept-openg2p-iam]]
