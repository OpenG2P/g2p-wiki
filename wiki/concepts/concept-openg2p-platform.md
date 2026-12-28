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
updated: 2026-12-28T00:00:00.000Z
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
cross_input_hash: bd19de396765923143f249919d25a770aaf0917da7bd76f5984934951e58cb39
---
## Definition

OpenG2P is an open-source Digital Public Infrastructure (DPI) platform designed to help governments and humanitarian agencies deliver cash transfers and social benefits directly to individuals at scale. It provides the full technical stack for a government-to-person delivery chain: identifying and registering beneficiaries, determining eligibility, authorising payments, disbursing funds or in-kind benefits through financial institutions, and auditing every action. Modules are independently deployable but designed to interoperate, enabling adopters to deploy the full stack or slot individual components into existing national systems. The platform is licensed under MPL 2.0 (OpenG2P-originated components) and LGPLv3 (Odoo-derived components), qualifying it as a Digital Public Good (DPG) ([[source-gitbook-license]]). Third-party security testing by GHSC across four platform applications (PBMS, Social Registry, SPAR, G2P Bridge) was completed in June 2025 following OWASP methodologies, with an assurance letter confirming all identified vulnerabilities were remediated and each application achieved an A+ security rating ([[source-gdrive-pdf-1iwgumdbj-rkff5o1u5f9kre1wgpiwy-6]]).

## Where it appears

**Core modules — the delivery chain:**

- **Registry module** — beneficiary and subject data management. Domain-specific registry variants are built as thin overlays on the shared `openg2p-registry` platform chart (see [[concept-registry-thin-overlay]]). Current known variants in this synthesis batch:
  - [[entity-farmer-registry]] — individual farmers, land parcels, and crop commodity declarations for agricultural G2P programmes; analytics surface with Superset dashboards and geo-aware maps SQL at three levels
  - [[entity-agents-registry]] — field agents (extension, development, animal health) and their area and service-point assignments; designed to receive data from external learning platforms and agent management systems; consent enforcement off by design
  - [[entity-crop-sown-registry]] — crop season activities (plan → prepare → sow → observe → harvest) tracked per cluster and plot; an activity registry rather than a person registry; activities arrive via staff portal, partner API, and ODK Central
  - [[entity-disability-registry]] — persons with disability modelled on SPDCI DO.DR.01–DO.DR.10, with five support sub-registers, unmet-need analytics, and geo-aware maps; country-agnostic with code lists entirely injected from Master Data Service

- **PBMS (Programme and Beneficiary Management System)** — programme enrolment, eligibility determination, and benefit calculation. No PBMS entity page was present in this synthesis batch; see [[source-gitbook-g2p-bridge-readme]] for PBMS's role as the upstream system that creates disbursement envelopes sent to G2P Bridge.

- **SPAR (Social Payments Account Registry)** — the ID-to-financial-account mapper. Associates a Foundational ID with a payment account (bank account, mobile money, e-wallet). No SPAR entity page was present in this synthesis batch.

- **G2P Bridge** — the disbursement lifecycle manager sitting between PBMS (or any upstream MIS) and downstream financial service providers (sponsor banks, mobile money operators). Handles funds checking, blocking, dispatch, reconciliation (MT940 bank statements), and beneficiary notification. The connector extension model ([[entity-g2p-bridge-connectors]]) isolates all country-specific variation (bank integrations, ID mapper, notification provider) from the versioned Bridge core. See [[source-gitbook-g2p-bridge-readme]] for the full Bridge overview. The G2P Bridge entity page was not part of this synthesis batch; [[entity-g2p-bridge-connectors]] is the reference connector library that was ingested.

**Platform services — the operational backbone:**

- [[entity-commons]] — Helm chart packages all shared infrastructure: PostgreSQL, Kafka, Redis (×2 always-on + optional beneficiary-profile instance), Keycloak, Garage (in-cluster S3-compatible), SoftHSM. Must be installed first; its `commons` release name is load-bearing for all inter-service DNS references. The commons-services layer adds Superset, eSignet, IAM Service, Audit Manager, Novu, and Partner Manager.

- [[entity-audit-manager]] — centralised, Kafka-buffered, time-partitioned audit event log with 7-year default retention. All modules post CloudEvents over HTTP (202 Accepted fire-and-forget); Kafka is the durable boundary. Used by every module for immutable tamper-evident audit.

- [[entity-awe]] — generic multi-stage Approval Workflow Engine. Deployed once per environment in commons-services; serves all Registry variants, PBMS, and other modules. Governs change requests, intake form submissions, and any other module-defined approval flow. Versioned policies with request-pinned version at submission.

- [[entity-consent-manager]] — Policy Decision Point (PDP) for outbound data sharing from registries. Registries call `POST /consent/v1/validate` before releasing subject data. Supports assisted consent (staff-collected, partner portal), self-service consent (eSignet-authenticated), and exchange consent tokens for multi-department OpenAgriStack deployments ([[source-gitbook-consent-management-readme]]).

- **IAM (Identity and Access Management)** — Keycloak-based, serving staff, agent, and beneficiary user groups across separate realms with tile-based application portals. Full documentation at [[source-gitbook-identity-and-access-management-readme]].

**Ecosystem and cross-cutting components:**

- [[entity-bene-360-api]] — a schema-only package (no runtime service) defining the contract for a cross-system beneficiary aggregation API. Ships JSON-LD context, request/response JSON Schemas, and a validated example. Spans Registries, PBMS, and G2P Bridge sections in a single consolidated view keyed by Foundational ID and Timeframe. This is schema-first design: the contract is published before any implementation is built.

- [[entity-catalogue-customisations]] — an overlay build pattern for injecting UI modifications into the OpenG2P catalogue (Master Data Service) admin interface without forking the upstream repo. Ships a Docker image that layers deployment-specific file overrides onto the upstream catalogue UI source at a pinned ref.

- **OpenAgriStack** — an agricultural data-sharing platform built from OpenG2P components (Farmer Registry, Crop Sown Registry, Composite, Consent Manager, Partner Management, AWE, Catalogue/MDS). The Exchange layer enables a partner (bank, insurer, agritech) to query a farmer's data from multiple department registries in a single signed request with consent enforcement. Documented in [[source-gitbook-open-agri-stack-architecture-readme]]; see [[comparison-openagristack-architecture]] for a cross-entity analysis.

**Interoperability standards** ([[source-gitbook-interoperability]]): G2P Connect, DCI (Data and Credential Interoperability), GovStack. The registry platform supports DCI sync-search, subscribe, notify, and status endpoints. SPAR implements the G2P Connect Account Mapper API. The Disability Registry models its data objects on SPDCI DO.DR specifications.

## Variants and decisions

**Full stack vs. individual modules:** OpenG2P modules are independently deployable. A government with an existing beneficiary database can deploy only PBMS + G2P Bridge; a humanitarian agency can deploy only the registry modules. Full-stack deployment is the reference architecture but not mandatory.

**With or without OpenAgriStack Exchange:** The Exchange is an optional architectural layer for multi-department agricultural deployments. Individual department registries (Farmer, Crop Sown) can operate independently without the Exchange.

**With or without Consent Manager:** Consent enforcement is optional per registry. Registries that manage institutional data (e.g., Agents Registry) can deploy without consent enforcement while keeping partner signature validation for inbound data authentication.

**MOSIP-integrated vs. standalone:** Keycloak, eSignet (for OIDC/PKCE flows), and SoftHSM are MOSIP-ecosystem components bundled in commons. Deployments that already have an external IdP can configure the commons stack to defer to it.

**New FastAPI services vs. older Odoo-based modules:** PBMS and Social Registry have historically been Odoo-based Python applications ([[source-gitbook-blogs-why-odoo]]). Newer modules (Audit Manager, AWE, Consent Manager, G2P Bridge, registry platform) are FastAPI-native. Both coexist in the same cluster deployment.

## Related concepts

- [[concept-openg2p-modules]] — per-module breakdown of what each module does and how they relate
- [[concept-openg2p-stack]] — the technology stack used across all modules
- [[concept-openg2p-deployment]] — how the platform is packaged and installed
- [[concept-openg2p-security]] — the platform's security posture
- [[concept-registry-thin-overlay]] — the thin overlay pattern used by registry variants
- [[comparison-openagristack-architecture]] — cross-entity analysis of the OpenAgriStack cluster
- [[comparison-g2p-bridge-architecture]] — cross-entity analysis of the G2P Bridge cluster
