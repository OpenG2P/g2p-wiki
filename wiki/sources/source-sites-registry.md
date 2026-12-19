---
title: OpenG2P Registry — Product Page (openg2p.org)
type: source
slug: source-sites-registry
sources:
  - sites/registry.md
related: []
tags:
  - registry
  - social-registry
  - dpi
  - farmer-registry
  - ethiopia
  - product-marketing
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 0903c4ed86a822f34e4ec530906f6971482cc264920bc23dccdea49110961787
source_urls:
  - null
---
## Origin

Website product page for the OpenG2P Registry solution, fetched from https://www.openg2p.org/registry on 2026-12-19.

## Summary

The page markets the OpenG2P Registry as an advanced functional registry system positioned as Digital Public Infrastructure (DPI). It frames registries broadly — 62 countries run social registries covering 1.1 billion people (World Bank, 2024) — then positions OpenG2P Registry as a trusted, shareable single source of truth that enables interoperability across government and private service-delivery systems. The page enumerates product features at a headline level and illustrates the "one core, many domains" architecture through a concrete case study: a Farmer Registry deployment in Ethiopia targeting 17 million farmers, integrated with Fayda ID and Agrinet. The product is licensed MPL 2.0 and has achieved an A+ OWASP security rating.

## Key claims

- OpenG2P Registry is designed to implement *functional registries* — registries that serve as a trusted, shareable single source of truth for citizens and other entities.
- It is positioned as a core DPI component, enabling interoperability and scalable digital ecosystems.
- Licensed under MPL 2.0 (open-source, freely available).
- Achieves an A+ security rating in accordance with OWASP standards.
- Access channels include a beneficiary portal, staff portal, agent app, and external system APIs.
- Data ingestion and sharing are API standards-driven.
- Key product features include: dynamic data updates, comprehensive change management, verification and approval workflows, audit trails, version history, dashboards and reporting, verifiable credentials, consent management, authorised data sharing, eligibility score computation, standards compliance, and production-ready deployment packages.
- The base registry model is domain-agnostic ("One Core. Many Domains.") and can be instantiated for any domain entity.
- Ethiopia Farmer Registry deployment: active in 36 woredas with 100K+ registrations; goal of 1 million farmers in 2026 and 17 million nationwide; integrated with Fayda ID.
- Funders/supporters include Co-Develop, Pratiksha Trust, and Norad.
- OpenG2P is incubated at IIIT Bangalore alongside MOSIP.

## Terminology introduced

- **Functional registry** — a registry that acts as a trusted, shareable single source of truth for a specific domain (citizens, farmers, etc.), as opposed to a simple database.
- **Base Registry Model** — OpenG2P's domain-agnostic registry core that can be instantiated for any entity type (farmers, citizens, etc.).
- **Fayda ID** — Ethiopia's national digital identity system, referenced as the identity verification layer in the Ethiopia Farmer Registry deployment.
- **Agrinet** — Ethiopia's agricultural digital ecosystem, referenced as an integration target for the Farmer Registry.
- **DPI (Digital Public Infrastructure)** — the framing category under which OpenG2P Registry is positioned.

## Cross-references

- OpenG2P Program Management (sibling product, linked in page navigation)
- OpenG2P Disbursement (sibling product, linked in page navigation)
- MOSIP (open-source foundational ID system, co-incubated at IIIT Bangalore; mentioned as ecosystem partner)
- World Bank (cited as source for the 62-country / 1.1 billion statistic)
- OpenG2P documentation site (docs.openg2p.org/registry)

## Notes for synthesis

- The page is marketing material; feature headlines (e.g., "Verifiable Credentials", "Consent Management", "Eligibility Score Computation") are listed without implementation detail — these should be verified against GitBook design docs before making architectural claims.
- The Ethiopia case study contains specific, citable numbers (36 woredas, 100K registrations, 1M target for 2026, 17M nationwide) and integration partners (Fayda ID, Agrinet, ATI) that are not found in the technical docs — worth carrying into an entity or case-study page.
- "One Core. Many Domains." implies a single configurable codebase, not separate products per domain. This architectural claim should be cross-checked against the entity pages for the registry module.
- The page does not describe the internal architecture; the architecture diagram image is not parseable from this snapshot.
