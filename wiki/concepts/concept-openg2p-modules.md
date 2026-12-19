---
title: OpenG2P Modules and Their Relationships
type: concept
slug: concept-openg2p-modules
sources:
  - raw/repos/bene-360-api/README.md
  - raw/repos/g2p-bridge-connectors/README.md
  - raw/repos/commons/README.md
  - raw/repos/consent-manager/README.md
  - raw/repos/awe/README.md
  - raw/repos/audit-manager/README.md
related:
  - concept-openg2p-platform
  - concept-openg2p-stack
  - concept-openg2p-deployment
  - entity-g2p-bridge-connectors
  - entity-consent-manager
  - entity-awe
  - entity-audit-manager
  - entity-commons
  - entity-bene-360-api
tags:
  - modules
  - registry
  - pbms
  - spar
  - bridge
  - architecture
  - delivery-chain
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/bene-360-api/blob/08e7e34d2e0139ba148f450f70b9d677ba58a9d8/README.md
  - >-
    https://github.com/OpenG2P/g2p-bridge-connectors/blob/2ff7e8ba2f3d1f7e15ca37c482383ba2e256d64b/README.md
  - >-
    https://github.com/OpenG2P/commons/blob/86b31a0a5376c1d2abddc79e7f07d2807298c69b/README.md
  - >-
    https://github.com/OpenG2P/consent-manager/blob/727bbbc29f6a561da26576fb45db5dd6db24a6cb/README.md
  - >-
    https://github.com/OpenG2P/awe/blob/934912dbd7dae04ce5e91851973b1483228d73f5/README.md
  - >-
    https://github.com/OpenG2P/audit-manager/blob/21106840eb0f60ed7e9abb6c2eac30bcf8965172/README.md
cross_input_hash: 28eb4982a1c3cff58098816cfba6447a8c7a9cdd4675c1f55b0c10c30f3126d7
---
## Definition

OpenG2P is composed of five primary functional modules plus several shared platform services. The delivery chain flows: **Registry** (who is eligible, with verified identity) → **PBMS** (what benefit, under which programme) → **G2P Bridge** (disbursement to payment provider). **SPAR** provides the ID-to-financial-account resolution the Bridge needs to route payments. The **Beneficiary Portal** gives beneficiaries self-service access. Shared services — Consent Manager, Audit Manager, AWE, Master Data — operate across all primary modules.

[[entity-bene-360-api]] defines a future cross-module aggregation contract — a single response view spanning Registry, PBMS, and G2P Bridge for one beneficiary identified by foundational ID.

## Where it appears

**Primary modules:**

- **Registry Platform** (`openg2p-registry`) — manages registrant records, issues functional IDs, routes change requests through AWE, enforces consent via the Consent Manager on outbound data sharing, and supports plug-in domain extensions (Farmer, Agents, Disability, Crop Sown, National Social). Provides staff, partner, beneficiary, and agent portal APIs. See [[entity-farmer-registry]], [[entity-agents-registry]], [[entity-disability-registry]], [[entity-crop-sown-registry]].

- **PBMS** (Program Benefit Management System) — manages program definitions, beneficiary enrolment, eligibility determination, and disbursement envelopes. Built on Apache Odoo. Calls AWE for approval workflows and feeds disbursement instructions to G2P Bridge. [[entity-awe]] README explicitly names PBMS as a primary caller. See [[entity-pbms]].

- **SPAR** (Social Payments Account Registry) — maintains the mapping between foundational/functional IDs and financial account identifiers (DFS account, mobile money wallet). The G2P Bridge calls SPAR's Address Resolution service via the [[entity-g2p-bridge-connectors]] `SPARMapper` to resolve beneficiary IDs to payment destinations. See [[entity-spar]].

- **G2P Bridge** — a standalone DPI component between upstream benefit systems (PBMS, any external MIS) and downstream Disbursement Service Providers (banks, mobile money operators, goods/services distributors). Manages the disbursement lifecycle: envelope creation, ID-to-account resolution, funds check/block, dispatch, and MT940 reconciliation. Supports cash, goods, and services. Connector extension model: [[entity-g2p-bridge-connectors]].

- **Beneficiary Portal** — self-service web interface for beneficiaries to view programme enrolments, download consent receipts, self-revoke consents, and manage SPAR account links. Beneficiaries authenticate via eSignet rather than the Keycloak staff realm. The portal discovers registries and services at runtime via IAM configuration ([[source-gitbook-identity-and-access-management-authentication-flow-bene-portal-users]]).

**Shared platform services:**
- **Consent Manager** — PDP for outbound data sharing from registries. See [[entity-consent-manager]] and [[concept-consent-data-sharing]].
- **AWE** (Approval Workflow Engine) — multi-stage approval service used by Registry (change requests) and PBMS (programme approvals). One AWE instance per module. See [[entity-awe]] and [[concept-approval-workflow-engine]].
- **Audit Manager** — centralised CloudEvent ingest for platform-wide audit trails. See [[entity-audit-manager]].
- **Master Data Service** — shared code-list / catalogue service. All domain registries read code lists at runtime; none seed local copies. See [[entity-master-data-service]] and [[concept-master-data-service-pattern]].
- **IAM Service** — builds the application tile landing page for staff and agent users, manages IAM registration, and surfaces portal APIs. See [[source-gitbook-identity-and-access-management-readme]].

**OpenAgriStack specialisation:**
OpenAgriStack adds the Farmer Registry, Crop Sown Registry, Agents Registry, and an Exchange/Composite layer for multi-registry federated queries under consent. See [[comparison-openagristack-architecture]].

## Variants and decisions

- **Module independence**: Each primary module has its own database schema, Keycloak realm, and AWE instance. This prevents a credential or policy compromise in one module from affecting another, at the cost of duplicated infrastructure per module.
- **Odoo isolation**: PBMS runs Odoo while all other backend services run FastAPI. These are separate processes with separate databases; they communicate through API calls, not shared schema.
- **bene-360-api is schema-only**: The [[entity-bene-360-api]] package defines the aggregation API contract but no runtime implementation exists. It is a schema-first definition waiting for an implementation.

## Related concepts

- [[concept-openg2p-platform]]
- [[concept-openg2p-stack]]
- [[concept-consent-data-sharing]]
- [[concept-approval-workflow-engine]]
- [[entity-bene-360-api]]
- [[entity-g2p-bridge-connectors]]
