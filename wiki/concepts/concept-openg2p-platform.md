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
  - raw/repos/crop-sown-registry/README.md
  - raw/repos/disability-registry/README.md
  - raw/repos/catalogue-customisations/README.md
related:
  - concept-openg2p-modules
  - concept-openg2p-stack
  - concept-openg2p-deployment
  - concept-openg2p-security
  - concept-registry-thin-overlay
  - comparison-openagristack-architecture
  - comparison-g2p-bridge-architecture
  - entity-commons
  - entity-audit-manager
  - entity-awe
  - entity-consent-manager
  - entity-farmer-registry
  - entity-agents-registry
  - entity-crop-sown-registry
  - entity-disability-registry
  - entity-g2p-bridge-connectors
  - entity-bene-360-api
  - entity-catalogue-customisations
  - source-gitbook-g2p-bridge-readme
  - source-gitbook-identity-and-access-management-readme
  - source-gitbook-consent-management-readme
  - source-gitbook-open-agri-stack-architecture-readme
  - source-gitbook-interoperability
  - source-gitbook-license
  - source-gitbook-deployment-openg2p-commons-helm-chart
  - source-gdrive-pdf-1iwgumdbj-rkff5o1u5f9kre1wgpiwy-6
tags:
  - platform
  - overview
  - dpi
  - dpg
  - g2p
created: 2026-07-20T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/commons/blob/13238efb5c91b52b7152af62109b440c5f2f773d/README.md
  - >-
    https://github.com/OpenG2P/audit-manager/blob/21106840eb0f60ed7e9abb6c2eac30bcf8965172/README.md
  - >-
    https://github.com/OpenG2P/awe/blob/dc4d45a260d19270d34aaa4b285d3d8dfb5c1229/README.md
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
  - >-
    https://github.com/OpenG2P/crop-sown-registry/blob/f7059e5512125b09922bb69085e14b6fe6a8f741/README.md
  - >-
    https://github.com/OpenG2P/disability-registry/blob/1208a6fed5d2e69fed09636406b76c92339afec5/README.md
  - >-
    https://github.com/OpenG2P/catalogue-customisations/blob/ac1796f1e8307e8c2cc5234fd732405409059521/README.md
cross_input_hash: 50a627e5768c3bf765c91e3a5b2cd14dfe9fe376335089225833998ecd24a6eb
---
## Definition

OpenG2P is an open-source Digital Public Infrastructure (DPI) platform designed to help governments and humanitarian agencies deliver cash transfers and social benefits directly to individuals at scale. It provides the full technical stack for a government-to-person delivery chain: identifying and registering beneficiaries, determining eligibility, authorising payments, disbursing funds or in-kind benefits through financial institutions, and auditing every action. Modules are independently deployable but designed to interoperate, enabling adopters to deploy the full stack or slot individual components into existing national systems. The platform is licensed under MPL 2.0 (OpenG2P-originated components) and LGPLv3 (Odoo-derived components), qualifying it as a Digital Public Good (DPG). Third-party security testing by GHSC across four platform applications (PBMS, Social Registry, SPAR, G2P Bridge) was completed in June 2025 following OWASP methodologies, with an assurance letter confirming all identified vulnerabilities were remediated and each application achieved an A+ security rating ([[source-gdrive-pdf-1iwgumdbj-rkff5o1u5f9kre1wgpiwy-6]]).

## Where it appears

**Core modules — the delivery chain:**

- **Registry module** — beneficiary and subject data management. Domain-specific registry variants are built as thin overlays on the shared `openg2p-registry` platform chart (see [[concept-registry-thin-overlay]]). Current known variants:
  - [[entity-farmer-registry]] — individual farmers, land parcels, and crop commodity declarations for agricultural G2P programmes; analytics surface with Superset dashboards and geo-aware maps SQL at three levels
  - [[entity-agents-registry]] — field agents (extension, development, animal health) and their area and service-point assignments; designed to receive data from external learning platforms and agent management systems
  - [[entity-crop-sown-registry]] — crop season activities (plan → prepare → sow → observe → harvest) tracked per cluster and plot; an activity registry rather than a person registry; activities arrive via staff portal, partner API, and ODK Central connector
  - [[entity-disability-registry]] — persons with disability, modelled on SPDCI DO.DR.01–10 objects; built-in unmet-need analytics surface (`has_unmet_support_need` derived flag) and geo-aggregated reporting views at two levels

- **PBMS** (Programme and Benefits Management System) — manages programme definitions, eligibility computation, enrolment cycles, and disbursement orders. No entity page is in the current wiki batch.

- **SPAR** (Social Payments Account Registry) — maps beneficiary Foundational IDs to financial account addresses (bank accounts, mobile wallets); consumed by G2P Bridge for ID resolution during disbursement. No entity page is in the current wiki batch.

- **G2P Bridge** — middleware between PBMS and financial institutions; manages disbursement envelopes, async Celery processing, MT940 reconciliation, and three API surfaces (Partner API for PBMS callers, Bene Portal API for beneficiaries, Example Bank API for testing). [[entity-g2p-bridge-connectors]] provides the reference connector library for bank integration, SPAR/mapper ID resolution, notifications, geo resolution, agency allocation, and warehouse allocation — isolating all deployment variation in a sister repo without forking the versioned Bridge core.

**Shared infrastructure layer:**

- [[entity-commons]] — `openg2p-commons-base` and `openg2p-commons-services` deliver the backing services that all application modules depend on: PostgreSQL, Kafka, dual Redis instances (general cache + auth token storage, both always-on), Keycloak (IdP and RBAC), SoftHSM (cryptographic key store via MOSIP helm), Garage (S3-compatible object storage for air-gapped deployments), and Novu (notification service). The release name is locked to `commons` — application charts resolve in-cluster DNS as `commons-postgresql`, `commons-kafka`, etc. Must be deployed before any application-layer component.

- [[entity-audit-manager]] — centralised audit sink for the entire platform. Accepts CloudEvents over HTTP (202 fire-and-forget), buffers through Kafka, persists to monthly-partitioned PostgreSQL with configurable retention (default 84 months / 7 years). Callers pay zero DB latency on the hot path; the async buffer absorbs bursts.

- [[entity-awe]] — generic multi-stage approval workflow engine deployed once per environment and shared by all modules. Manages versioned approval policies, task fan-out to approvers (resolved by Keycloak role/group), SLA enforcement with escalation, and signed webhook callbacks to caller services. Used by Registry, PBMS, and others, which prefix their policy keys to keep them apart.

- [[entity-consent-manager]] — the platform's Policy Decision Point (PDP) for outbound data sharing. Registries act as Policy Enforcement Points (PEPs) and call the CM's `/validate` endpoint before releasing subject data to partners. Integrates with Partner Management for partner signing-key and access-policy resolution. Supports assisted consent (partner staff collects consent in person), self-service consent (subject authenticates via eSignet), and Exchange consent tokens for the OpenAgriStack federated model.

**Data contracts and cross-cutting tools:**

- [[entity-bene-360-api]] — a schema-only package (no runtime service) defining the contract for a cross-system beneficiary aggregation API. Given a Foundational ID and a `Timeframe`, returns a consolidated view spanning Registries, PBMS, and G2P Bridge. The JSON-LD envelope uses four vocabularies (`ben:`, `reg:`, `pbms:`, `bridge:`) with an open `attributes` structure so arbitrary per-registry fields flow through without schema change. The `bridgeProcessing[]` block is kept flat and joined by `disbursementEnvelopeId` to avoid duplicating envelope data per beneficiary line.

- [[entity-catalogue-customisations]] — an overlay repository enabling deployment-specific UI modifications to the OpenG2P catalogue (Master Data Service) without forking the upstream `master-data-service` repo. Patches `ui-overrides/` file additions or replacements onto a pinned upstream UI ref, builds a custom Docker image, and installs it in place of the standard catalogue UI via a single Helm image override. `ui-protected-paths.txt` prevents overrides from touching sign-in pages, CSRF handlers, or API proxy configuration.

**OpenAgriStack** — an optional multi-registry vertical stack for agricultural programmes, adding an Exchange layer and Composite service on top of department registries (Farmer, Crop Sown, Agents). See [[comparison-openagristack-architecture]].

## Variants and decisions

**Module composability**: Adopters can deploy the full stack or select individual components. The thin-overlay registry pattern ([[concept-registry-thin-overlay]]) means all domain registries deploy from one platform chart version, with domain code injected via `REGISTRY_EXTENSION_MODULE` without forking.

**DPG/DPI positioning**: OpenG2P follows the DPI design principle of modularity and interoperability over proprietary integration. It uses open standards — DCI, G2P Connect, OpenID Connect, PKCS#12/JWS for partner auth — and participates in multi-stakeholder interoperability initiatives ([[source-gitbook-interoperability]]).

**Licensing trade-off**: MPL 2.0 applies file-level copyleft — changes to MPL files must be released, but combining with proprietary code is permitted. LGPLv3 applies to Odoo-derived components. Adopters who extend OpenG2P without modifying source files have no open-source obligations under MPL 2.0 ([[source-gitbook-license]]).

**Security posture**: GHSC penetration-tested PBMS, Social Registry, SPAR, and G2P Bridge between February and June 2025. The June 2025 assurance letter confirms all four reached an A+ security rating after full remediation. Individual re-test reports are available for each application. See [[concept-openg2p-security]] for detail.

**Deployment model**: All application modules package as Helm subcharts depending on `openg2p-commons-base`/`openg2p-commons-services` for infrastructure. Deployment is Kubernetes-based, cloud-agnostic, targeting three tiers: Sandbox (single-node), Production Minimum, and Production. See [[concept-openg2p-deployment]] and [[source-gitbook-deployment-openg2p-commons-helm-chart]].

**On-premise / air-gapped support**: The choice of Garage over cloud-managed S3, SoftHSM over cloud KMS, and RKE2 over managed Kubernetes reflects that the primary deployment target includes on-premise and air-gapped environments, not just cloud-hosted systems.

## Related concepts

- [[concept-openg2p-modules]] — what each module does and how they form the delivery chain
- [[concept-openg2p-stack]] — technology stack (Python/FastAPI, Celery, Helm, Keycloak, PostgreSQL)
- [[concept-openg2p-deployment]] — Helm subchart pattern, environments, single-tenant vs multi-tenant, hosting options
- [[concept-openg2p-security]] — GHSC audit results, encryption-at-rest, RBAC, audit trail
- [[concept-registry-thin-overlay]] — the platform extension pattern shared by all four domain registries
- [[comparison-openagristack-architecture]] — multi-registry federated architecture for agriculture
- [[comparison-g2p-bridge-architecture]] — Bridge core vs connectors split and customisation model
