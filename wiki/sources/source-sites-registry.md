---
title: OpenG2P Registry — Product Page (openg2p.org)
type: source
slug: source-sites-registry
sources:
  - sites/registry.md
related:
  - concept-consent-management
  - entity-farmer-registry
  - entity-openg2p-deployment
tags:
  - registry
  - product
  - dpi
  - social-registry
  - agriculture
  - farmer-registry
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: e58a09561d4444a20b5cdbf08bd4b07a98dee846f3cda200a81e479293ed7569
source_urls:
  - null
---
## Origin

Marketing/product page at https://www.openg2p.org/registry, fetched 2026-06-09.

## Summary

The OpenG2P Registry product page positions the Registry module as a Digital Public Infrastructure (DPI) component that serves as a trusted, shareable single source of truth for citizens and entities. It frames the registry as "more than a database" — an advanced system for functional registries that enables interoperability, dynamic data updates, consent-managed data sharing, and verifiable credentials. The page highlights a base registry model that can instantiate across domains (social, agriculture, etc.), and showcases a live deployment in Ethiopia supporting a Farmer Registry targeting 17 million farmers. The system is licensed under MPL 2.0 and holds an A+ OWASP security rating.

## Key claims

- As of 2024, 62 countries operate social registries covering 1.1 billion people globally (sourced to World Bank).
- OpenG2P Registry is licensed under MPL 2.0 (open-source).
- The system achieves an A+ security rating in accordance with OWASP standards.
- Registry is a core DPI component — a "trusted, shareable single source of truth" enabling interoperability across digital ecosystems.
- Access channels include a beneficiary portal, staff portal, agent app, and external system APIs.
- Data ingestion and sharing are driven by API standards.
- Features listed: dynamic data updates, comprehensive change management, verification and approval workflows, audit trails, version history, dashboards and reporting, verifiable credentials, consent management, authorised data sharing, eligibility score computation, standards compliance, and production-ready deployment packages.
- A "Base Registry Model" can instantiate into any domain entity (social, agriculture, health, etc.) — described as "One Core. Many Domains."
- Ethiopia deployment: active in 36 woredas with over 100K successful registrations; goal of 1 million farmers in 2026 and 17 million nationwide; integrated with Fayda ID and Agrinet; planned scale to 15 million farmers.
- Supporters/funders include Co-Develop, Pratiksha Trust, and Norad.
- OpenG2P is hosted at IIIT-Bangalore, Bangalore, India.

## Terminology introduced

- **Functional registry** — a registry that actively supports service delivery (as opposed to a passive data store).
- **Base Registry Model** — OpenG2P's generic registry core that can be configured for any domain entity.
- **Farmer Profile** — Ethiopia use-case term for the integrated farmer data record combining the Farmer Registry with other linked databases.
- **DPI (Digital Public Infrastructure)** — framing used to describe OpenG2P Registry's role as shared, reusable societal infrastructure.
- **Fayda ID** — Ethiopia's national digital ID system, integrated with the Farmer Registry for identity verification.
- **Agrinet** — Ethiopia's agricultural digital network, integrated with the Farmer Registry deployment.

## Cross-references

- Program Management and Disbursement are the other two solution pillars of OpenG2P (listed alongside Registry in site navigation).
- MOSIP — open-source foundational ID project incubated at IIIT Bangalore; cited as a partner/ecosystem component in the footer.
- World Bank — cited as source for global social registry statistics.
- Agricultural Transformation Institute (ATI), Ethiopia — government partner for the Farmer Registry deployment.

## Notes for synthesis

- This is a marketing page; feature names (e.g., "Verification and Approval Workflows", "Eligibility Score Computation") are product-level headings without implementation detail — synthesis passes should not treat these as architecture claims.
- The Ethiopia deployment figures (36 woredas, 100K registrations, 15M target) are concrete operational facts worth surfacing in entity pages for the farmer registry or registry deployment.
- The "One Core. Many Domains." framing is the public articulation of what technical docs call the thin-wrapper/base-registry pattern — useful cross-reference for concept pages on that pattern.
- The page links to `https://docs.openg2p.org/registry` for technical depth; that content is ingested separately via the gitbook source.
