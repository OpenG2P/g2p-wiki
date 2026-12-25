---
title: OAN Interoperability (Beckn) — OpenAgriStack Roadmap
type: source
slug: source-gitbook-open-agri-stack-roadmap-oan-interoperability
sources:
  - gitbook/open-agri-stack/roadmap/oan-interoperability.md
related: []
tags:
  - openagristack
  - beckn
  - oan
  - interoperability
  - roadmap
  - proposal
  - composite
  - consent
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: f581c103e260ad73f8c41460f8ba8c2bc6c3ad87efb787295ed0a00b1d85b9fa
source_urls:
  - https://docs.openg2p.org/products/open-agri-stack/roadmap/oan-interoperability
---
## Origin

GitBook page at `open-agri-stack/roadmap/oan-interoperability.md` in the OpenG2P documentation repository, describing a proposal (not yet built) targeting OpenAgriStack 1.3.0.

## Summary

This document proposes integrating OpenAgriStack (OAS) with the Open Agri Network (OAN) by making the Composite a Beckn provider platform (BPP). Today, partners call the Composite directly via its own API; the proposal adds a Beckn interface via beckn-onix so that OAN participants can order use cases (e.g. `loan-profile@1`) using the same Beckn mechanism they use for everything else on the network. Onboarding, use-case grants, and consent remain outside the Beckn flow — a partner must already be registered in Partner Management with an approved grant, and the Exchange Consent Manager resolves existing consent at order time. The document details what a partner needs beyond OAN membership (organisational steps only, no code unless they choose optional integrations), identifies changes needed in OAS (async responses, identity key mapping, optional use-case listing), and covers how catalogues (Master Data Service) relate to OAN. Six open questions remain, including which OAN scenario is built first and how results are delivered and protected.

## Key claims

- OAN/Beckn integration is a **proposal, not built**; it is scoped to OpenAgriStack 1.3.0.
- Currently all partners call the Composite through its own API; Beckn would be an additional interface, not a replacement ("two front doors, one engine").
- The Composite participates as a **Beckn provider (BPP)**; partners act as consumer apps (BAP).
- This is **not a marketplace**: onboarding and grants stay in Partner Management; a partner that knows the provider address sends orders directly at `select` or `init`, skipping network `search`.
- **Consent is not part of the Beckn flow**: the Exchange Consent Manager already holds the farmer's consent and looks it up at order time; Beckn defines no consent mechanism.
- beckn-onix (Beckn reference implementation) sits in front of the Composite as a thin adapter; the Composite's engine, consent lookup, and consent tokens are unchanged.
- A partner with an OAN node needs **no additional software** for the common scenarios — requirements are organisational (agreement, onboarding, grants, portal accounts).
- Three changes are required in OAS: (1) mapping Beckn `subscriber_id` to Partner Management partners and taking keys from the network registry, (2) asynchronous result callbacks (new for the Composite), (3) decisions on how results travel (inline vs. signed link) and whether they are encrypted.
- Optional Beckn **XInput** could route a farmer to the Consent Manager's consent screen if no consent exists yet, but this is undecided.
- OAS catalogues (Master Data Service) already follow open standards (W3C DCAT, SKOS, CSV/JSON/GeoJSON) and do not need Beckn wrapping; the document suggests making them findable via network `search` (linking to the DCAT catalogue) rather than orderable.
- OAN domain messages could carry MDS catalogue codes as the network's shared vocabulary.
- Three gaps in the current OAS are surfaced: portal accounts require operator-side creation (no self-service), no documented partner-facing API for raising consent requests, and Beckn registry key ingestion is not built.

## Terminology introduced

- **OAN (Open Agri Network)** — a network of service providers and consumers built on Beckn, targeting agricultural use cases (credit, market, payment, grievance).
- **Beckn** — open decentralised protocol for commerce/service discovery and ordering; defines BAP (consumer app) and BPP (provider platform) roles.
- **BAP (Beckn Application / consumer app)** — the partner's role on OAN when ordering a use case.
- **BPP (Beckn Provider Platform)** — the role the Composite takes on OAN.
- **beckn-onix** — the Beckn reference implementation that handles signing, registry lookups, gateway traffic, and async callbacks.
- **XInput** — Beckn's mechanism for a provider to direct a consumer to a form URL for additional input (e.g., a consent screen).
- **subscriber_id** — a Beckn network participant's identifier in the network registry.
- **Use case** (OAS sense) — a named, versioned data-query bundle (e.g., `loan-profile@1`) that is the natural unit to order via Beckn.
- **Consent token** — per-registry token issued by the Exchange Consent Manager; unchanged by the Beckn integration.
- **Path B** — the existing data-sharing path through the Exchange (one consent, one token per registry); unchanged behind the Beckn adapter.

## Cross-references

- OpenAgriStack (OAS) / Composite — the core OAS query engine this proposal layers Beckn on top of
- Open Agri Network (OAN) — the Beckn-based network OAS would join
- Exchange Consent Manager — holds farmer consent; looked up at order time
- Partner Management — holds partner records, use-case grants, and policies; unchanged by Beckn
- Partner Consent Portal — web app for in-person consent collection; still the primary consent channel
- Master Data Service (MDS) — OAS catalogues; already open-standards-compatible
- DCI — mentioned as one existing output format, illustrating OAS's standard-neutral design
- Farmer Registry, Crop Sown Registry, Livestock Registry, Land Registry — the departmental registries OAS queries
- Beckn protocol / becknprotocol.io — external open standard

## Notes for synthesis

- The entire document describes a **future proposal**; no code exists. Any entity page for the Composite or OAS should not claim Beckn support as a current capability.
- The document deliberately leaves six open questions unresolved (which scenario is built first, OAN domain/spec version, XInput consent route, result delivery format, onboarding authority, catalogue discoverability). These are worth tracking in the research queue.
- The "two front doors, one engine" design principle (Beckn + existing API coexist) is load-bearing for the Composite's architecture and should be reflected in any entity page for the Composite.
- The claim that consent is outside the Beckn flow is architecturally significant — it distinguishes OAS's approach from a pure Beckn consent flow. Worth cross-checking against the consent-management source pages.
- The document references `../architecture/data-sharing-policies.md`, `../architecture/consent.md`, and `../../consent-management/design/exchange-consent-tokens.md` — these are related source documents that may already be ingested.
