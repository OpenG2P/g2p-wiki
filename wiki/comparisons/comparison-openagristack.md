---
title: OpenAgriStack — Architecture Comparison
type: comparison
slug: comparison-openagristack
sources:
  - raw/repos/farmer-registry/README.md
  - raw/repos/crop-sown-registry/README.md
  - raw/repos/agents-registry/README.md
  - raw/repos/consent-manager/README.md
related:
  - entity-farmer-registry
  - entity-crop-sown-registry
  - entity-agents-registry
  - entity-consent-manager
  - concept-openg2p-platform
  - concept-openg2p-modules
  - concept-registry-thin-overlay-pattern
  - concept-consent-management
tags:
  - openagristack
  - agristack
  - agriculture
  - exchange
  - composite
  - comparison
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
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
cross_input_hash: bd19de396765923143f249919d25a770aaf0917da7bd76f5984934951e58cb39
---
## Purpose

This page describes OpenAgriStack as an architectural cluster — the set of OpenG2P components, their deployment topology, and how they interact to serve a multi-department agricultural data exchange. It answers: what is OpenAgriStack, what components form it, how do they fit together, and where are the documentation/entity gaps in the current wiki?

## Cluster

- [[entity-farmer-registry]] — individual farmer and land parcel registry; deployed per agriculture department; thin overlay on `openg2p-registry`.
- [[entity-crop-sown-registry]] — agricultural activity registry (Cluster + crop-season events); deployed per agriculture department; thin overlay on `openg2p-registry`.
- [[entity-agents-registry]] — registry of field agents (extension agents, development agents, animal health workers); per-department deployment.
- [[entity-consent-manager]] — PDP for data-sharing consent; each department's registries call their own CM; the Exchange also runs its own CM for Exchange-layer consent tokens.
- **Exchange / Composite** — the partner-facing aggregation service; deployed in its own namespace (`agrix`); no entity page yet. Receives a single signed request from a partner (bank, insurer, agritech), fans out to department registries under the farmer's consent, assembles and signs the consolidated response.
- **Partner Management** — no entity page. Holds partner keys and access policies. Used by the Exchange CM and by department CMs when validating partner-signed requests.
- **Catalogue (MDS / Master Data Service)** — no entity page. Shared vocabulary for all registries and the Exchange. Holds agricultural datasets (crops, seasons, fertilisers, pests, geographic hierarchy). Every registry fetches code lists from MDS at runtime.
- **Livestock Registry** — mentioned in OpenAgriStack sources; no entity page. Presumed to follow the same thin-overlay pattern as Farmer and Crop Sown.

## How they fit together

```
Partner (bank) ──signs──▶ Exchange Composite ──fans out──▶ Farmer Registry (dept A)
                                │                     └──▶ Crop Sown Registry (dept A)
                                │                     └──▶ Livestock Registry (dept B)
                     Exchange Consent Manager              (each calls its own CM)
                     Exchange Partner Management           (all read shared Catalogue/MDS)
```

**Request flow** (see [[source-gitbook-open-agri-stack-architecture-request-flow]] for step-by-step):
1. A partner submits a signed, use-case-scoped request to the Exchange Composite for a farmer identified by their Foundational ID.
2. The Composite verifies the partner's signature against Partner Management and checks the use case policy.
3. The Composite looks up or requests consent at the Exchange CM. The Exchange CM issues consent tokens for each department registry (avoiding repeated calls to department CMs on every request).
4. The Composite fans out signed requests to each department registry with the appropriate consent token.
5. Each department registry calls its own CM (`/validate` with the token), enforces consent, and returns the requested data.
6. The Composite assembles and signs the consolidated response.

**Consent model** (see [[source-gitbook-open-agri-stack-architecture-consent]]):
- A single farmer consent covers a purpose (e.g., `credit-assessment`) and carries a grant per registry.
- The Exchange CM issues short-lived consent tokens per registry to minimise department CM load.
- Three independent data-release controls: what the use case specifies, what the farmer consented to, and what the department configured the Composite to access (see [[source-gitbook-open-agri-stack-architecture-data-sharing-policies]]).

**Use cases** (see [[source-gitbook-open-agri-stack-architecture-use-cases]]):
- Use cases are YAML files in the Composite service; adding a new data product requires no code change.
- Each use case specifies: purpose, farmer identity type, which registries to query and what fields to retrieve.

**Networking** (see [[source-gitbook-open-agri-stack-architecture-networking-and-gateway]]):
- No dedicated API gateway. Nginx + Istio fulfil gateway functions.
- Exchange and department namespaces communicate over HTTPS; signatures authenticate requests (not Istio mTLS between namespaces, which may cross clusters).

**Rate limiting** (see [[source-gitbook-open-agri-stack-composite-rate-limiting]]):
- Three-layer rate limiting: (1) per-IP nginx limit at public internet edge; (2) Envoy token-bucket limit at Istio ingress gateway (off by default); (3) per-partner application-layer limit in the Composite.

**Catalogue** (see [[source-gitbook-open-agri-stack-architecture-catalogue]]):
- The Catalogue is the Master Data Service (MDS) operating under the OpenAgriStack name. Holds agricultural datasets shared across all department registries and the Exchange. Registries read it live at runtime; no local copy of code lists.

## Distinctions

| Component | Deployment scope | Entity page | Key distinction |
|---|---|---|---|
| Farmer Registry | Per agriculture department | [[entity-farmer-registry]] | Beneficiary registry (farmer + land + crops) |
| Crop Sown Registry | Per agriculture department | [[entity-crop-sown-registry]] | Activity registry (Cluster + season events); not a beneficiary registry |
| Agents Registry | Per department | [[entity-agents-registry]] | Institutional registry; consent enforcement disabled |
| Livestock Registry | Per department | None | Presumed thin overlay; details unknown |
| Exchange Composite | Shared (Exchange namespace) | None | Partner-facing aggregator; use-case-driven fan-out |
| Exchange Partner Management | Shared (Exchange namespace) | None | Central partner onboarding; department PMs are subordinate |
| Exchange Consent Manager | Shared (Exchange namespace) | [[entity-consent-manager]] (generic) | Issues consent tokens; runs alongside department CMs |
| Catalogue (MDS) | Shared | None | Agricultural code list authority for all registries |

## Open questions

1. Does each department run its own AWE, or is AWE shared at the Exchange level? The entity pages show AWE is integrated at the department level (Farmer, Agents, Crop Sown), but the Exchange-level governance model is not documented in the available sources.
2. What is the exact authentication model between the Exchange Composite and department registry APIs — does the Composite present a Keycloak token, a signed request, or both?
3. Is the Livestock Registry repository public? No entity page or repository structural files were ingested.
4. Can a department disable the Exchange Composite's access to its registry (e.g., if a department decides not to participate)? The source [[source-gitbook-open-agri-stack-administration-releasing-data-to-the-composite]] suggests the department can control what data the Composite sees, but the full governance model is unclear.
5. The Exchange Consent Manager issues consent tokens for department CMs. Does each department still run its own Consent Manager instance, or can they share one? The architecture diagrams suggest separate instances, but this is not explicitly stated in the available source page summaries.
