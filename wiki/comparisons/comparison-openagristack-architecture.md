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
tags:
  - openagristack
  - exchange
  - composite
  - agriculture
  - multi-registry
  - federated-query
  - consent
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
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
cross_input_hash: 28eb4982a1c3cff58098816cfba6447a8c7a9cdd4675c1f55b0c10c30f3126d7
---
## Purpose

What is OpenAgriStack, how is it structured, what are the Exchange and Composite services, and how do the department registries, the Exchange, and partners fit together?

## Cluster

- [[entity-farmer-registry]] — agriculture department registry; tracks individual farmers, land, and crop commodity declarations
- [[entity-crop-sown-registry]] — agriculture department registry; tracks crop season activities per cluster
- [[entity-agents-registry]] — agriculture department registry; tracks field agents and assignments
- **Exchange** (`agrix` namespace) — optional layer above department registries that consolidates data from multiple registries in a single signed response to partners; no entity page exists yet
- **Composite** — the partner-facing service inside the Exchange that aggregates responses; no entity page exists yet
- [[entity-consent-manager]] — deployed once per department AND once at the Exchange level; Exchange CM issues consent tokens that department CMs validate

## How they fit together

OpenAgriStack is a **federated registry architecture** where each department retains full control of its own registry installation while an optional Exchange layer provides partners with consolidated views ([[source-gitbook-open-agri-stack-architecture-readme]]).

**Two query paths:**
1. **Direct department query (Path A)**: a partner is onboarded at a specific department registry and queries that registry directly under that department's policies.
2. **Exchange query (Path B)**: a partner is onboarded at the Exchange and submits a single use-case request (`loan-profile`, etc.) to the Composite. The Composite fans out to all department registries with the farmer's consent, aggregates signed responses, and returns a consolidated answer ([[source-gitbook-open-agri-stack-architecture-exchange]]).

**Use case model:**
Partners do not query arbitrary data. Access is channelled through **use cases** — named, versioned YAML definitions specifying purpose, the farmer identity field, and which registry sections to include. Use cases are configured by the Exchange operator; a partner activates one or more use cases on onboarding ([[source-gitbook-open-agri-stack-architecture-use-cases]]).

**Consent at the Exchange level:**
Consent is obtained once at the Exchange before any registry data is released. The Exchange CM issues short-lived consent tokens; individual department CMs validate these tokens rather than re-collecting consent from the farmer ([[source-gitbook-consent-management-design-exchange-consent-tokens]], [[source-gitbook-open-agri-stack-architecture-consent]]).

**Three independent access controls:**
Data released by the Exchange is the intersection of (1) what the use case specifies, (2) what the farmer consented to, and (3) what the department's registry allows the Composite to access. A department retains veto power regardless of use case or consent ([[source-gitbook-open-agri-stack-architecture-data-sharing-policies]], [[source-gitbook-open-agri-stack-administration-releasing-data-to-the-composite]]).

**Catalogue as shared vocabulary:**
The OpenAgriStack Catalogue is the platform's Master Data Service operating under a different name. It holds agricultural datasets (crops, varieties, services, geographic hierarchies) used by all registries and the Composite as a common vocabulary ([[source-gitbook-open-agri-stack-architecture-catalogue]]). See [[concept-master-data-service-pattern]].

**Networking:**
The Exchange uses standard OpenG2P ingress (Nginx + Istio) rather than a dedicated API gateway product. Partner authentication is signature-based (Partner Management keys), not Keycloak-based ([[source-gitbook-open-agri-stack-architecture-networking-and-gateway]]).

## Distinctions

**Department registries vs Exchange:**
- Departments own their data and deploy independently; they can operate without the Exchange.
- The Exchange Composite consolidates but does not store department data — it fans out at query time.
- Department CMs enforce consent on every query; the Exchange CM provides the consent tokens that make cross-department queries feel like a single consent act to the farmer.

**OpenAgriStack vs standard OpenG2P:**
- Standard OpenG2P: Registry → PBMS → G2P Bridge for benefit delivery. No federated query layer.
- OpenAgriStack: Registry layer is replicated per department; an Exchange layer adds the multi-registry federated query capability. The benefit delivery chain (PBMS → Bridge) is upstream and not part of the OAS-specific architecture.

**Rate limiting strategy:**
Three layers: per-IP nginx limit at the public internet edge, Envoy token-bucket limit at the Istio ingress gateway (off by default), and application-level per-partner throttling ([[source-gitbook-open-agri-stack-composite-rate-limiting]]).

## Open questions

- **Composite and Exchange entity pages**: Neither Composite nor Exchange have dedicated entity pages in the wiki yet. The Composite source is at `composite/backend` per [[source-gitbook-open-agri-stack-composite-running-locally]]; the Exchange Helm chart installs three charts per [[source-gitbook-open-agri-stack-deployment-exchange]].
- **Performance under fan-out**: Sources do not state Composite SLAs or observed latency for multi-department fan-outs. No benchmark figures for fan-out scenarios are available in the ingested sources.
- **Exchange adoption**: It is unclear from available sources how many production deployments use the full Exchange path vs department-direct path.
