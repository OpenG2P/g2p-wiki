---
title: OpenG2P Platform Overview
type: concept
slug: concept-openg2p-platform
sources:
  - raw/repos/commons/README.md
  - raw/repos/audit-manager/README.md
  - raw/repos/awe/README.md
  - raw/repos/consent-manager/README.md
  - raw/repos/farmer-registry/README.md
  - raw/repos/agents-registry/README.md
  - raw/repos/g2p-bridge-connectors/README.md
  - raw/repos/bene-360-api/README.md
related:
  - concept-openg2p-modules
  - concept-openg2p-stack
  - concept-openg2p-deployment
  - concept-openg2p-security
  - entity-commons
  - entity-audit-manager
  - entity-awe
  - entity-consent-manager
  - entity-farmer-registry
  - entity-g2p-bridge-connectors
  - entity-bene-360-api
  - source-gitbook-g2p-bridge-readme
  - source-gitbook-identity-and-access-management-readme
  - source-gitbook-consent-management-readme
  - source-gitbook-open-agri-stack-architecture-readme
  - source-gitbook-interoperability
  - source-gitbook-license
  - source-gitbook-deployment-openg2p-commons-helm-chart
tags:
  - platform
  - overview
  - dpi
  - dpg
  - g2p
created: 2026-07-20T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/commons/blob/86b31a0a5376c1d2abddc79e7f07d2807298c69b/README.md
  - >-
    https://github.com/OpenG2P/audit-manager/blob/21106840eb0f60ed7e9abb6c2eac30bcf8965172/README.md
  - >-
    https://github.com/OpenG2P/awe/blob/934912dbd7dae04ce5e91851973b1483228d73f5/README.md
  - >-
    https://github.com/OpenG2P/consent-manager/blob/727bbbc29f6a561da26576fb45db5dd6db24a6cb/README.md
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/e5cb02d149b674c073fe4181af9c7ef0a3efcbaa/README.md
  - >-
    https://github.com/OpenG2P/agents-registry/blob/c031adc92e42c8c6f9817185c5bd1d03bc2f2933/README.md
  - >-
    https://github.com/OpenG2P/g2p-bridge-connectors/blob/2ff7e8ba2f3d1f7e15ca37c482383ba2e256d64b/README.md
  - >-
    https://github.com/OpenG2P/bene-360-api/blob/08e7e34d2e0139ba148f450f70b9d677ba58a9d8/README.md
cross_input_hash: 28eb4982a1c3cff58098816cfba6447a8c7a9cdd4675c1f55b0c10c30f3126d7
---
## Definition

OpenG2P is an open-source Digital Public Infrastructure (DPI) platform designed to help governments and humanitarian agencies deliver cash transfers and social benefits directly to individuals at scale. It provides the full technical stack for a government-to-person delivery chain: identifying and registering beneficiaries, determining eligibility, authorising payments, disbursing funds or in-kind benefits through financial institutions, and auditing every action. Modules are independently deployable but designed to interoperate, enabling adopters to deploy the full stack or slot individual components into existing national systems. The platform is licensed under MPL 2.0 (OpenG2P-originated components) and LGPLv3 (Odoo-derived components), qualifying it as a Digital Public Good (DPG). It has been used in live deployments across multiple countries and tested against OWASP security standards by third-party auditors as of mid-2025.

## Where it appears

**Core modules:**
- **Registry module** — beneficiary and subject data management; domain-specific variants include [[entity-farmer-registry]], [[entity-agents-registry]], [[entity-crop-sown-registry]], and [[entity-disability-registry]], all built on the shared OpenG2P Registry Platform.
- **PBMS** — Programme and Benefits Management System; manages programme definitions, eligibility computation, and disbursement cycles; hands off payment orders to G2P Bridge.
- **SPAR** — Social Payments Account Registry; maps beneficiary IDs to financial account addresses (bank accounts, mobile wallets); consumed by G2P Bridge for ID resolution.
- **G2P Bridge** — middleware between PBMS and financial institutions; manages disbursement envelopes, async bank processing, and MT940 reconciliation. [[entity-g2p-bridge-connectors]] provides the connector abstraction for bank integrations, ID mapping (via SPAR), notifications, and geographic resolution — isolating all deployment variation outside the versioned bridge core.

**Shared infrastructure layer:**
- [[entity-commons]] — `openg2p-commons-base` and `openg2p-commons-services` deliver the databases (PostgreSQL), message broker (Kafka), caches (Redis + redis-auth), identity provider (Keycloak), cryptographic key store (SoftHSM), object storage (Garage), and notification service (Novu) that all application modules depend on; this is the layer all OpenG2P application charts reference rather than bundling their own infrastructure
- [[entity-audit-manager]] — centralised audit sink; accepts CloudEvents from any module over HTTP (202 fire-and-forget), buffers through Kafka, persists to monthly-partitioned PostgreSQL with 7-year default retention
- [[entity-awe]] — generic approval workflow engine used by Registry, PBMS, and others; one AWE instance per module keeps policy configurations and audit trails module-scoped
- [[entity-consent-manager]] — data-sharing Policy Decision Point (PDP); governs the full consent lifecycle and enforces partner access policies from Partner Management; registries call it as the Policy Enforcement Point (PEP) before releasing subject data
- [[entity-id-generator]] — centralised unique functional ID pool service; consumed by all registry modules for minting durable registry identifiers
- [[entity-iam]] — IAM backbone; `iam-core` shared library + three portal API applications (staff, agent, beneficiary)
- [[entity-keycloak-init]] — IAM bootstrap Job; idempotently creates realms, clients, roles at environment setup

**Cross-system schema:**
- [[entity-bene-360-api]] — schema-only package defining the JSON-LD contract for a cross-system beneficiary aggregation API (Foundational ID → fan-out to Registry, PBMS, G2P Bridge → consolidated response). No runtime service yet; the repo publishes the schema contract and a validated example for implementers to build against.

## Variants and decisions

**Full-stack vs. modular adoption**: Adopters can deploy the entire OpenG2P stack (Registry → PBMS → G2P Bridge → bank) or integrate individual components with existing national systems. G2P Bridge is explicitly designed as a standalone DPI component; [[entity-g2p-bridge-connectors]] enables adopters to plug in custom bank, mapper, notification, and geo-resolver implementations without forking the bridge core.

**Domain-specific registries vs. generic platform**: The Registry Platform provides the generic capability; domain-specific charts layer on top with domain-specific data models, ID configurations, and IAM registration. New domains can be added as new deployment charts without forking the core. The thin overlay pattern (zero Helm templates, values overlay only) keeps domain registries in lockstep with platform improvements automatically.

**OpenAgriStack**: A multi-department deployment pattern for agricultural programs that layers an Exchange Composite above multiple department-owned registries (Farmer Registry, Agents Registry, Crop Sown Registry) to give external partners (banks, insurers) a single federated, consent-enforced query surface. See [[source-gitbook-open-agri-stack-architecture-readme]].

**DPI positioning**: OpenG2P avoids proprietary integration methods in favour of open standards (DCI for registry interoperability, G2P Connect for account mapping, OIDC for authentication, CloudEvents for audit, JSON-LD for data contracts as evidenced by [[entity-bene-360-api]]). See [[source-gitbook-interoperability]] for the standards inventory.

## Related concepts

- [[concept-openg2p-modules]]
- [[concept-openg2p-stack]]
- [[concept-openg2p-deployment]]
- [[concept-openg2p-security]]
- [[concept-consent-enforcement]]
