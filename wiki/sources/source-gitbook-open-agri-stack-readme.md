---
title: OpenAgriStack README
type: source
slug: source-gitbook-open-agri-stack-readme
sources:
  - gitbook/open-agri-stack/README.md
related: []
tags:
  - openagristack
  - agriculture
  - dpi
  - registries
  - consent
  - exchange
  - oan
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: d7be13bd1e692ec0b2d125dd80a2b621e9dd48f7005de952ce40e66514bca02f
source_urls:
  - https://docs.openg2p.org/products/open-agri-stack
---
## Origin

GitBook page at `gitbook/open-agri-stack/README.md` — the top-level README for OpenAgriStack (OAS).

## Summary

OpenAgriStack (OAS) is open-source digital public infrastructure (DPI) for agriculture, enabling service providers (banks, insurers, government programmes, agritechs) to access farmer data only with explicit farmer consent. It is structured in three layers: the Exchange (partner onboarding, consent collection, composite queries across registries), sovereign departmental Registries (Farmer, Crop Sown, Livestock, Agents, and Land), and shared Catalogues (common national vocabulary for crops, seeds, inputs, livestock, land, and locations). Every data-sharing decision is controlled by three overlapping policies: the partner's policy, the department's policy, and the farmer's real-time consent. OAS is released under MPL 2.0 and owned by IIITB; it uses DCI registry APIs, W3C Verifiable Credentials, OpenID Connect, and DEPA-style consent, and is proposed as a provider for the Open Agri Network (OAN) built on Beckn.

## Key claims

- OAS is open-source DPI for agriculture; deployable by a country to make farmer data available to downstream services with farmer consent.
- Each department runs its own registry and retains sovereignty over its data; OAS federates them without centralisation.
- Four reference registries are ready to deploy: Farmer Registry, Crop Sown Registry, Livestock Registry, and Agents Registry; a Land Registry is envisaged.
- The Exchange is the single onboarding and consent point for partners; one onboarding, one consent, one call can return data from multiple registries via "use cases".
- Registries issue verifiable credentials (W3C VC) to farmers and agents, with an offline-verifiable QR code.
- Three policies gate every byte shared: partner policy, department policy, and farmer consent.
- Farmer identity across registries is unified by a Farmer ID issued by the Farmer Registry; authentication uses the national ID.
- Catalogues provide a single national vocabulary (crops, seed varieties, farm inputs, livestock, locations, land) published openly and shared by all registries and services.
- OAS is usable standalone via its own API, and is proposed as an OAN (Beckn-based) provider, allowing network partners to reach it via the standard Beckn order mechanism.
- Licence: Mozilla Public License 2.0; ownership: IIITB (International Institute of Information Technology, Bangalore).
- Standards used: DCI registry APIs, W3C Verifiable Credentials, OpenID Connect, DEPA-style consent.

## Terminology introduced

- **OpenAgriStack (OAS)** — the overall open-source DPI platform for agriculture.
- **Exchange** — the OAS layer where partners onboard, consent is collected and checked, and composite registry queries are executed.
- **Use case** — a named, pre-approved data-sharing purpose assigned to a partner at onboarding; gates what data the Exchange will return.
- **Farmer ID** — the cross-registry identifier issued by the Farmer Registry to uniquely identify a farmer across all OAS registries.
- **Catalogue** — shared national vocabulary (crops, seeds, inputs, livestock, locations, land) used by all OAS registries and services.
- **OAN (Open Agri Network)** — a Beckn-based agricultural services network proposed to sit above OAS as a consumer.
- **DPI (Digital Public Infrastructure)** — the framing under which OAS is positioned: open, standards-based, government-deployable infrastructure.
- **DEPA-style consent** — the consent framework pattern (from India's Data Empowerment and Protection Architecture) adopted by OAS for farmer consent flows.

## Cross-references

- Farmer Registry (products/registry/farmer-registry)
- Crop Sown Registry (products/registry/crop-sown-registry)
- Livestock Registry (products/registry/livestock-registry)
- Agents Registry (products/registry/agents-registry)
- OAS Exchange architecture (open-agri-stack/architecture/exchange)
- OAS Consent architecture (open-agri-stack/architecture/consent)
- OAS Catalogue architecture (open-agri-stack/architecture/catalogue)
- OAS Data-Sharing Policies (open-agri-stack/architecture/data-sharing-policies)
- OAS Use Cases architecture (open-agri-stack/architecture/use-cases)
- OAS Standards (open-agri-stack/architecture/standards)
- OAS Registries overview (open-agri-stack/registries)
- OAS Deployment (open-agri-stack/deployment)
- OAS OAN Interoperability roadmap (open-agri-stack/roadmap/oan-interoperability)
- VC Issuance platform service (platform/platform-services/vc-issuance)
- Reporting and Analytics platform service (platform/platform-services/reporting-and-analytics)
- OpenG2P Social Registry (the registry infrastructure OAS builds upon)
- IIITB (International Institute of Information Technology, Bangalore) — owner and maintainer
- Beckn protocol — the open network protocol underpinning OAN

## Notes for synthesis

- OAS is a distinct product layer above core OpenG2P registry infrastructure; synthesis passes should treat it as a separate entity rather than conflating it with the base Social Registry or G2P Connect stack.
- The relationship between OAS and OAN is explicitly described as a **proposal** (not yet live); this distinction should be preserved in any entity or concept page.
- The Agents Registry is explicitly flagged as *not* shared with partners (used for managing agents only), which is a non-obvious constraint worth surfacing in an entity page.
- The source references several sub-pages (architecture/*, registries/*, deployment/*, performance/*, roadmap/*) that contain the detailed design; this README is intentionally high-level and those sub-pages should be ingested separately for full coverage.
- "Land Registry" is listed as envisaged but not yet a reference implementation — worth flagging as aspirational when writing an entity page.
