---
title: 'OpenAgriStack Architecture — Exchange, Composite, and Department Registries'
type: comparison
slug: comparison-openagristack-architecture
sources:
  - raw/repos/farmer-registry/README.md
  - raw/repos/crop-sown-registry/README.md
  - raw/repos/agents-registry/README.md
  - raw/repos/consent-manager/README.md
related:
  - entity-farmer-registry
  - entity-agents-registry
  - entity-crop-sown-registry
  - entity-consent-manager
  - concept-consent-data-sharing
  - concept-registry-thin-overlay
  - concept-openg2p-modules
  - concept-master-data-service-pattern
  - source-gitbook-open-agri-stack-architecture-readme
  - source-gitbook-open-agri-stack-architecture-exchange
  - source-gitbook-open-agri-stack-architecture-use-cases
  - source-gitbook-open-agri-stack-architecture-consent
  - source-gitbook-open-agri-stack-architecture-data-sharing-policies
  - source-gitbook-open-agri-stack-architecture-catalogue
  - source-gitbook-open-agri-stack-architecture-networking-and-gateway
  - source-gitbook-open-agri-stack-architecture-request-flow
  - source-gitbook-open-agri-stack-architecture-standards
  - source-gitbook-open-agri-stack-composite-readme
  - source-gitbook-open-agri-stack-composite-api
  - source-gitbook-open-agri-stack-composite-request-handling
  - source-gitbook-open-agri-stack-composite-use-case-configuration
  - source-gitbook-open-agri-stack-composite-rate-limiting
  - source-gitbook-open-agri-stack-composite-console
  - source-gitbook-open-agri-stack-administration-readme
  - source-gitbook-open-agri-stack-administration-managing-partners
  - >-
    source-gitbook-open-agri-stack-administration-releasing-data-to-the-composite
  - source-gitbook-open-agri-stack-administration-collecting-a-consent
  - source-gitbook-open-agri-stack-administration-keys
  - source-gitbook-consent-management-design-exchange-consent-tokens
  - source-gitbook-open-agri-stack-deployment-exchange
  - source-gitbook-open-agri-stack-deployment-farmer-registry
  - source-gitbook-open-agri-stack-deployment-crop-sown-registry
tags:
  - openagristack
  - exchange
  - composite
  - agriculture
  - multi-registry
  - federated-query
  - consent
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/e5cb02d149b674c073fe4181af9c7ef0a3efcbaa/README.md
  - >-
    https://github.com/OpenG2P/crop-sown-registry/blob/f7059e5512125b09922bb69085e14b6fe6a8f741/README.md
  - >-
    https://github.com/OpenG2P/agents-registry/blob/c031adc92e42c8c6f9817185c5bd1d03bc2f2933/README.md
  - >-
    https://github.com/OpenG2P/consent-manager/blob/727bbbc29f6a561da26576fb45db5dd6db24a6cb/README.md
cross_input_hash: 50a627e5768c3bf765c91e3a5b2cd14dfe9fe376335089225833998ecd24a6eb
---
## Purpose

What is OpenAgriStack, how is it structured, what are the Exchange and Composite services, and how do the department registries, the Exchange, and partners fit together? This page also documents the three-layer access control model, the use-case driven data-sharing model, and the consent token delegation mechanism that makes per-department re-consent unnecessary.

## Cluster

- [[entity-farmer-registry]] — agriculture department registry; tracks individual farmers, land, and crop commodity declarations; the typical first registry installed in an OpenAgriStack deployment
- [[entity-crop-sown-registry]] — agriculture department registry; tracks crop season activities (plan → prepare → sow → observe → harvest) per cluster and plot
- [[entity-agents-registry]] — agriculture department registry; tracks field agents and their area and service-point assignments; not exposed through the Exchange (data is not shared with external partners by design)
- **Exchange** (`agrix` namespace) — the optional layer above department registries that consolidates data from multiple registries in a single signed response to partners; no entity page exists yet
- **Composite** — the partner-facing aggregation service inside the Exchange that fans out to department registries, intersects consent and policy, and assembles a signed consolidated response; no entity page exists yet
- [[entity-consent-manager]] — deployed once per department AND once at the Exchange level; Exchange CM issues short-lived consent tokens that department CMs validate, so the farmer consents once at the Exchange rather than separately at each department

## How they fit together

OpenAgriStack is a **federated registry architecture** where each department retains full control of its own registry installation while an optional Exchange layer provides partners with consolidated views ([[source-gitbook-open-agri-stack-architecture-readme]]).

**Two query paths:**

1. **Direct department query (Path A)**: a partner is onboarded at a specific department registry and queries that registry directly under that department's policies. No Exchange involvement.
2. **Exchange query (Path B)**: a partner is onboarded at the Exchange and submits a single use-case request (e.g. `loan-profile@1`) to the Composite. The Composite fans out to all department registries with the farmer's consent, aggregates signed responses, and returns a consolidated answer ([[source-gitbook-open-agri-stack-architecture-exchange]]).

**Use case model:**
Partners do not query arbitrary data. Access is channelled through **use cases** — named, versioned YAML definitions specifying purpose, the farmer identity field, and which registry sections to include. Use cases are configured by the Exchange operator; a partner activates one or more use cases on onboarding. Adding a new use case requires no code change — only a new YAML file deployed to the Composite ([[source-gitbook-open-agri-stack-architecture-use-cases]], [[source-gitbook-open-agri-stack-composite-use-case-configuration]]).

**Consent at the Exchange level:**
Consent is obtained once at the Exchange before any registry data is released. The partner staff uses the Exchange CM's Partner Consent Portal to collect the farmer's consent for a specific use case and purpose. The Exchange CM issues short-lived consent tokens; individual department CMs validate these tokens rather than re-collecting consent from the farmer ([[source-gitbook-consent-management-design-exchange-consent-tokens]], [[source-gitbook-open-agri-stack-architecture-consent]], [[source-gitbook-open-agri-stack-administration-collecting-a-consent]]).

**Three independent access controls:**
Data released by the Exchange is the intersection of (1) what the use case specifies, (2) what the farmer consented to, and (3) what the department's registry allows the Composite to access. A department retains veto power regardless of use case or consent. By default, after installing a department with Exchange Role `department`, the Composite is auto-onboarded as a partner with read-only access; a department admin can narrow that access via the Partner Management service ([[source-gitbook-open-agri-stack-architecture-data-sharing-policies]], [[source-gitbook-open-agri-stack-administration-releasing-data-to-the-composite]]).

**Three signing keys:**
OpenAgriStack uses three distinct signing keys: the Composite signing key (signs the Composite's calls to registries and its answers to partners), the Exchange Consent Manager signing key (signs consent tokens issued for registries), and Partner Management keys (each partner has an RSA-2048 key pair for request authentication). These are configured separately and can be rotated independently ([[source-gitbook-open-agri-stack-administration-keys]]).

**Catalogue as shared vocabulary:**
The OpenAgriStack Catalogue is the platform's Master Data Service operating under a different name. It holds agricultural datasets (crops, varieties, services, geographic hierarchies) used by all registries and the Composite as a common vocabulary ([[source-gitbook-open-agri-stack-architecture-catalogue]]). See [[concept-master-data-service-pattern]].

**Networking and rate limiting:**
The Exchange uses standard OpenG2P ingress (Nginx + Istio) rather than a dedicated API gateway product. Partner authentication is signature-based (Partner Management keys), not Keycloak-based ([[source-gitbook-open-agri-stack-architecture-networking-and-gateway]]). The Composite applies three-layer rate limiting: per-IP nginx limit at the public internet edge, Envoy token-bucket at the Istio ingress gateway (off by default), and application-level rate limiting per partner ([[source-gitbook-open-agri-stack-composite-rate-limiting]]).

**Partner management is Exchange-centralised:**
Partner onboarding is performed exclusively in the Exchange's Partner Management service. Individual departments never onboard Exchange partners directly. A partner's public key is registered in PM; the Composite uses it to verify every inbound signed request and signs its own outbound fan-out calls to department registries ([[source-gitbook-open-agri-stack-administration-managing-partners]]).

**Composite Console:**
A read-only staff web interface (Composite Console) provides operational visibility: Overview, Use cases, Registries, Partners, and Activity pages, each pulling live data from the Composite API. It is included in the `openg2p-agri-composite` Helm chart and optionally deployable ([[source-gitbook-open-agri-stack-composite-console]]).

## Distinctions

| Dimension | Department Registry (e.g. Farmer) | Exchange / Composite |
|---|---|---|
| **Who operates it** | Individual agriculture department | Exchange operator (may be a government hub agency) |
| **Who are the partners** | Direct partners onboarded by the department | Exchange partners onboarded centrally; departments see only the Composite as a partner |
| **Consent authority** | Department CM validates consent tokens from Exchange CM | Exchange CM issues consent tokens; collects consent from farmer once |
| **Data scope** | Full domain data (farmer, land, crop season) | Only sections declared in the use case, intersected with consent and department policy |
| **API style** | DCI sync/search with signed partner request | Use-case-driven POST with signed partner request; aggregated multi-registry response |
| **Helm deployment** | Own namespace per department; Commons Base required | Separate `agrix` namespace; own Commons Base install; three charts (Commons Base, Commons Services, Composite) |
| **External exposure** | Per-department ingress | Exchange ingress; department registries need not be internet-facing |

## Open questions

- **Agents Registry and the Exchange**: The Agents Registry README explicitly states it is not shared with external data partners and is not designed to publish data through the Exchange. It is included in OpenAgriStack deployments for internal operational use only. Whether the architecture supports a future configuration where agent data is selectively exposed through a use case is not addressed in source materials.

- **Composite fan-out failure handling**: The source materials (request flow page) document that the Composite fans out to department registries in parallel and aggregates responses. What happens when one department registry is unavailable or slow — whether the Composite returns a partial response with warnings, retries, or fails the whole request — is described for the Beneficiary 360 schema (`meta.warnings[]` pattern in [[entity-bene-360-api]]) but the Composite's specific behaviour is not fully documented in the available sources.

- **Exchange CM and department CM version compatibility**: The Exchange CM issues consent tokens in a specific format; department CMs validate them. Whether there is a versioning contract between the Exchange CM and department CM helm chart versions — and whether they must be upgraded in lockstep — is not addressed in the available deployment guides.

- **Catalogue / Master Data as shared vs per-department**: The architecture description presents the catalogue as a shared vocabulary, but the deployment guides show each registry namespace installs its own Commons Services (which includes Master Data). Whether all departments and the Exchange point to one shared catalogue instance or each has its own is not definitively resolved in the available sources.
