---
title: OpenG2P Modules and Their Relationships
type: concept
slug: concept-openg2p-modules
sources:
  - raw/repos/g2p-bridge/README.md
  - raw/repos/g2p-bridge-connectors/README.md
  - raw/repos/farmer-registry/README.md
  - raw/repos/national-social-registry/README.md
  - raw/repos/consent-manager/README.md
  - raw/repos/awe/README.md
  - raw/repos/audit-manager/README.md
  - raw/repos/iam-service/docs/staff-portal-sso-login-flow.md
  - raw/repos/master-data-service/README.md
  - raw/repos/id-generator/docs/functional-specs.md
related:
  - concept-openg2p-platform
  - concept-openg2p-stack
  - concept-openg2p-deployment
  - entity-g2p-bridge
  - entity-consent-manager
  - entity-awe
  - entity-iam-service
tags:
  - modules
  - architecture
  - registry
  - pbms
  - spar
  - bridge
  - portal
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/g2p-bridge/blob/4bcae93fcd9b7c82f280f189c8f52441ff07e36b/README.md
  - >-
    https://github.com/OpenG2P/g2p-bridge-connectors/blob/811d31fd753afb59d7125905aac05e7b8188f3dc/README.md
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/03eb3cad247750a8f7881beefb88105ebde0c9bd/README.md
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/3e44be794f1759d453862f632845e5fd378c5c0a/README.md
  - >-
    https://github.com/OpenG2P/consent-manager/blob/954ee5f21b87245c3c5dfc2583552881f23d4f77/README.md
  - >-
    https://github.com/OpenG2P/awe/blob/201996b6919f3e74def2b6bac25cf5306c5f2e3c/README.md
  - >-
    https://github.com/OpenG2P/audit-manager/blob/b63bc7753efed44a199939a6033c99539d628295/README.md
  - >-
    https://github.com/OpenG2P/iam-service/blob/947f58f1b04920854189aa65c8b9c99ff708da39/docs/staff-portal-sso-login-flow.md
  - >-
    https://github.com/OpenG2P/master-data-service/blob/6daf634a199e62ecf99338f1e024b1f71474f026/README.md
  - >-
    https://github.com/OpenG2P/id-generator/blob/da86c41d00c48db6030005548ef6c1d31d4b6e48/docs/functional-specs.md
---
## Definition

OpenG2P is composed of four primary product modules — Registry, PBMS, SPAR, and G2P Bridge — plus a layer of shared platform services that all modules depend on. The modules form a sequential delivery chain: the Registry identifies and enrolls beneficiaries; PBMS determines eligibility and authorises payments; SPAR maps beneficiary IDs to financial accounts; G2P Bridge executes and reconciles the actual payments through financial institutions. Each module is independently deployable and can integrate with national systems that already fulfil part of this chain. The shared services (IAM, Audit, Consent, AWE, Master Data, ID Generator) provide cross-cutting capabilities that product modules invoke rather than reimplement.

## Where it appears

**Registry** — the authoritative record of beneficiaries and their attributes.
- Domain-specific variants: [[entity-farmer-registry]] (agricultural population), [[entity-national-social-registry]] (general population). Both are built on the OpenG2P Registry Platform.
- Three audience surfaces per registry: Staff Portal API (operators), Partner API (external programs, DCI-envelope), Beneficiary Portal API (self-service for individuals).
- Consent enforcement at the Partner API boundary: requests from partners include a signed consent object; the registry forwards it to [[entity-consent-manager]] for a PDP decision before releasing any data.
- Change-request workflow for data edits: registry modules submit artifacts to [[entity-awe]] for multi-stage human approval before records are updated.
- See [[source-gitbook-blogs-dynamic-registry-a-foundation-for-effective-g2p-delivery]].

**PBMS** (Programme and Benefits Management System) — programme lifecycle, eligibility, and disbursement authorisation.
- Built on Odoo; manages programme definitions, eligibility rules, enrolment cycles, and disbursement cycles.
- Once a disbursement cycle is approved, PBMS hands off a payment list to [[entity-g2p-bridge]] via the Partner API.
- Celery pipeline runs alongside Odoo for eligibility computation and disbursement batch preparation.
- See [[source-gitbook-pbms-design-architecture]] and [[source-gitbook-pbms-design-disbursement-workflow]].

**SPAR** (Social Payments Account Registry) — ID-to-financial-account mapping.
- Maps beneficiary IDs (national IDs, programme IDs) to financial account addresses (bank account, mobile wallet) via the G2P Connect Account Mapper API.
- Consumed by [[entity-g2p-bridge]] via [[entity-g2p-bridge-connectors]] (`SPARMapper`) during payment preparation.
- Offers synchronous and asynchronous resolve paths; tested across 48–92 functional scenarios. See [[source-gdrive-sheet-1iw33x00sefw1eij5mcb9w0ran627fwv5ejmrv6mwo2u]].
- Performance benchmarks exist for the Mapper resolve API under varying pod counts. See [[source-gdrive-sheet-1obbcjhrd7clkqm5uptc-5lqfzabgin0o3w-tmijmzig]].

**G2P Bridge** — disbursement execution and reconciliation middleware.
- [[entity-g2p-bridge]] receives payment orders from PBMS as disbursement envelopes and individual disbursement lines.
- Orchestrates async bank processing via Celery; reconciles via MT940 bank statement upload.
- [[entity-g2p-bridge-connectors]] provides pluggable adapters for bank, mapper (SPAR), notification (Novu), geo-resolution, agency allocation, and warehouse allocation — country-specific implementations go here.
- Supports cash (digital and physical), goods, services, and combinations. See [[source-gitbook-g2p-bridge-features-cash-goods-and-services]].

**Shared platform services:**
- [[entity-iam-service]]: auth backbone for Staff, Agent, and Beneficiary portals; self-registration pattern means modules declare their permission catalogs at install time.
- [[entity-audit-manager]]: all modules emit CloudEvents here; provides the platform-level audit trail.
- [[entity-consent-manager]]: PDP for all outbound data sharing from registries; no data leaves a registry without a positive CM decision.
- [[entity-awe]]: approval workflow engine; deployed once per environment (in commons), shared by all registry instances and consent-manager for policy widening.
- [[entity-master-data-service]]: shared geo hierarchy and partner reference data consumed by PBMS, Registry, G2P Bridge, and SPAR.
- [[entity-id-generator]]: pre-generated unique ID pools; consumed by registries for farmer IDs, household IDs, individual IDs.
- [[entity-keycloak-init]]: bootstraps IAM configuration at deploy time; not a runtime service.

**Portal types (shared pattern across modules):**
- Staff Portal: operator-facing; gated by Keycloak OIDC; tiles registered dynamically with [[entity-iam-service]].
- Beneficiary Portal: end-user-facing; beneficiaries authenticate and access their own records or disbursement history.
- Agent Portal: field agent-facing; for mobile data collection and assisted enrollment.

## Variants and decisions

**Delivery chain completeness**: A full deployment contains all four product modules and all shared services. A partial deployment (e.g., only Registry + PBMS without G2P Bridge) is supported if the country has its own payment infrastructure; Bridge can be added later. SPAR can be replaced by a country's existing financial address registry if it exposes a compatible mapper API.

**Module isolation**: Each module is deployed in its own Kubernetes namespace or sub-namespace with its own Helm release. Shared services (commons-base, commons) are in a separate namespace and are referenced by connection credentials, not by Kubernetes service discovery.

**Consent as a module-level concern, not a platform-level gate**: The Consent Manager is deployed once per environment and shared across all registries. However, enforcement happens at the registry's Partner API boundary — the registry checks with CM, not the other way around. This is the PEP/PDP split. See [[concept-consent-enforcement]].

## Related concepts

- [[concept-openg2p-platform]]
- [[concept-consent-enforcement]]
- [[concept-approval-workflow]]
- [[concept-partner-signing]]
- [[concept-id-generation]]
