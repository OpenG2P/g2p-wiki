---
title: OpenAgriStack Roadmap
type: source
slug: source-gitbook-open-agri-stack-roadmap-readme
sources:
  - gitbook/open-agri-stack/roadmap/README.md
related: []
tags:
  - open-agri-stack
  - roadmap
  - versioning
  - consent
  - registry
  - composite
  - exchange
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 6d721979e024f0f16510ad95a1ce0bf9c6ef4af9a672e1c026d83ff152d1ded1
source_urls:
  - https://docs.openg2p.org/products/open-agri-stack/roadmap
external_refs:
  - kind: jira
    key: G2P-6026
    url: 'https://openg2p.atlassian.net/browse/G2P-6026'
  - kind: jira
    key: G2P-6027
    url: 'https://openg2p.atlassian.net/browse/G2P-6027'
  - kind: jira
    key: G2P-6028
    url: 'https://openg2p.atlassian.net/browse/G2P-6028'
  - kind: jira
    key: G2P-6029
    url: 'https://openg2p.atlassian.net/browse/G2P-6029'
  - kind: jira
    key: G2P-6030
    url: 'https://openg2p.atlassian.net/browse/G2P-6030'
  - kind: jira
    key: G2P-6031
    url: 'https://openg2p.atlassian.net/browse/G2P-6031'
  - kind: jira
    key: G2P-6032
    url: 'https://openg2p.atlassian.net/browse/G2P-6032'
  - kind: jira
    key: G2P-6037
    url: 'https://openg2p.atlassian.net/browse/G2P-6037'
  - kind: jira
    key: G2P-6033
    url: 'https://openg2p.atlassian.net/browse/G2P-6033'
  - kind: jira
    key: G2P-6034
    url: 'https://openg2p.atlassian.net/browse/G2P-6034'
  - kind: jira
    key: G2P-6035
    url: 'https://openg2p.atlassian.net/browse/G2P-6035'
  - kind: jira
    key: G2P-6036
    url: 'https://openg2p.atlassian.net/browse/G2P-6036'
  - kind: jira
    key: G2P-6041
    url: 'https://openg2p.atlassian.net/browse/G2P-6041'
  - kind: jira
    key: G2P-6052
    url: 'https://openg2p.atlassian.net/browse/G2P-6052'
  - kind: jira
    key: G2P-6055
    url: 'https://openg2p.atlassian.net/browse/G2P-6055'
  - kind: jira
    key: G2P-6056
    url: 'https://openg2p.atlassian.net/browse/G2P-6056'
---
## Origin

GitBook page at `gitbook/open-agri-stack/roadmap/README.md` in the OpenG2P documentation repository, describing planned work for OpenAgriStack (OAS) beyond its 1.0.0 production release across versions 1.1.0, 1.2.0, and 1.3.0.

## Summary

This roadmap document details post-1.0.0 planned work for OpenAgriStack (OAS), structured across three release versions. OAS 1.1.0 is the most concrete, with individual Jira tickets (G2P-6026 through G2P-6056) covering farmer-driven consent from a mobile app, mandate-based sharing, registry-to-registry sync, use-case management in the Composite console, widget-driven activity registers, map-based insights, and VC 2.0 credentials — plus several hardening items. OAS 1.2.0 broadens to multi-department deployments, farmer self-service portals, API metering and billing, partner-level quotas, and catalogue governance. OAS 1.3.0 addresses longer-horizon concerns: Beckn/OAN interoperability, a generic (non-agri-branded) Exchange, analytics and land registries (including a dedicated Map Registry and a Trust-Adjusted Registry Effectiveness Index), and finer-grained consent and trust mechanisms. A final section lists open architectural questions and build/tooling improvements not yet assigned to a release.

## Key claims

- OAS 1.0.0 is the first production release; 1.1.0 is the next planned version with itemised Jira tickets.
- Farmer consent in 1.1.0 adds scenario 3: farmer approves or declines requests in their own app after national-ID login, can revoke consents and report ones they did not give (G2P-6026).
- Mandate-based sharing (1.1.0) enables data sharing on a legal basis other than individual consent, governed through Partner Management policies and audited (G2P-6027).
- Registry-to-registry sync (1.1.0) keeps basic farmer data and crop activity in step across registries via publish/subscribe configured without code changes (G2P-6029).
- Credentials are planned to migrate from W3C VC Data Model 1.1 to 2.0 in 1.1.0, still verifiable via Inji Verify (G2P-6037).
- 1.2.0 plans API metering and billing via a usage outbox in the Composite, Kafka queue, OpenMeter, and Lago billing; audit records alone are explicitly noted as insufficient for billing.
- 1.2.0 plans a farmer portal with beneficiary APIs for the Farmer Registry and Crop Sown Registry.
- 1.3.0 plans a Map Registry for land parcels with surveyed polygons and a unique parcel ID (ULPIN in India's AgriStack context), with an accuracy-tier field.
- 1.3.0 plans a Trust-Adjusted Registry Effectiveness Index (TAREI) with four shares: coverage, quality, usage, and trust.
- 1.3.0 plans Beckn/OAN interoperability with the Composite acting as a provider node on the Open Agri Network.
- Generic Exchange (1.3.0) replaces agri-specific names with generic ones and introduces stacks as content-only packs.
- Data-blind responses (1.3.0) would have each registry encrypt its portion to the partner's key, with the Composite only bundling parts.
- Many 1.2.0 and 1.3.0 items are explicitly flagged "not designed yet."
- Longer design documents referenced: Generic Exchange, OAN Interoperability, Registry Data Sync, API Metering and Billing, Registry Effectiveness.

## Terminology introduced

- **OpenAgriStack (OAS)** — the agricultural data-sharing stack built on the OpenG2P platform.
- **Composite** — the exchange/orchestration layer that brokers requests across registries and enforces consent/mandate policies.
- **Mandate-based sharing** — sharing farmer data under a legal basis other than individual consent (e.g., programme or inter-department authority).
- **Registry Connector** — component delivering data to registries; 1.1.0 adds request signing for partner-signature verification.
- **TAREI (Trust-Adjusted Registry Effectiveness Index)** — a composite index combining coverage, quality, usage, and trust shares for a registry.
- **Map Registry** — a planned registry of land parcels with surveyed polygons and unique parcel IDs (akin to India's ULPIN-based third registry).
- **Generic Exchange** — a planned non-agri-branded version of OAS where agri content lives in a pack and the Exchange is reusable across domains.
- **OAN (Open Agri Network)** — the Beckn-protocol network for agricultural data exchange; planned interoperability in 1.3.0.
- **Data-blind responses** — a 1.3.0 design where the Composite cannot read registry payloads because they are encrypted to the partner's key.
- **Activity register** — a register that records per-entity events/activities (e.g., crop sowing per season) rather than static entity attributes.

## Cross-references

- Consent Manager (OAS consent lifecycle and mandate-based sharing features)
- Partner Management (policy enforcement for mandates, partner end dates, self-service onboarding)
- Composite console (use-case creation, field picker, partner/use-case management)
- Inji Verify / Inji Certify (VC 2.0 credential verification and status lists)
- Farmer Registry (farmer portal, land parcels, Livestock section reduction)
- Crop Sown Registry (map insights, cross-registry figures)
- Livestock Registry (animal/veterinarian/events registers)
- National Social Registry (catalogue dataset migration)
- Disability Registry (chart `syncGeoWidgets`/`loadGeoData` removal)
- Master Data Service / Catalogue (catalogue API governance, public catalogue, publisher edit rights)
- Audit Manager (consent decisions in audit trail, request ID end-to-end)
- G2P Bridge (potential non-registry source in 1.3.0)
- PBMS (programme-based management system, potential non-registry source)
- openg2p-fastapi-common (SQLAlchemy root-level declaration)
- openg2p-packaging (changelog-per-path CI option)

## Notes for synthesis

- Many 1.2.0 and 1.3.0 items are "not designed yet" — synthesis should not infer design decisions for those items.
- The roadmap explicitly distinguishes items with decided designs from undecided ones; confidence in design details varies sharply by version.
- The TAREI metric is attributed to an external LinkedIn article by Chawla IAS; it is a proposed index for India's AgriStack, adopted as an OAS effectiveness model.
- Consent scenario numbering (scenario 3 in 1.1.0) implies earlier scenarios exist elsewhere in the docs but are not defined in this document.
- The 1.2.0 multi-department work ("Across departments") is entirely "not designed yet" and touches fundamental networking and API versioning architecture.
- The "To decide or explore" section contains unassigned items spanning activity register gaps, plot geography consistency, agricultural data standards, and API gateway decisions — these are open questions, not committed roadmap items.

## Links in the source

- [openg2p-fastapi-common](https://github.com/OpenG2P/openg2p-fastapi-common)
- [openg2p-packaging](https://github.com/openg2p/openg2p-packaging)
