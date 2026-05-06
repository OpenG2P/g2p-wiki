---
title: OpenG2P Modules and Their Relationships
type: concept
slug: concept-openg2p-modules
sources:
  - source-gitbook-portals-and-apps-readme
  - source-gitbook-products-registry-readme
  - source-gitbook-platform-architecture-platform-tech-architecture
  - source-gitbook-platform-architecture-pbms-tech-architecture
  - source-gitbook-platform-architecture-async-processes-tech-architecture
  - source-gdrive-sheet-1ifbrcoybotczyd-yqz-kcglzrxll4qnczmidh9xqs1a
related:
  - concept-openg2p-platform
  - concept-registry-gen2-architecture
  - entity-openg2p-registry-gen2-deployment
  - entity-openg2p-registry-gen2-apis
tags:
  - modules
  - registry
  - pbms
  - spar
  - bridge
  - portals
  - architecture
created: 2026-05-06T00:00:00.000Z
updated: 2026-05-06T00:00:00.000Z
confidence: low
source_urls:
  - null
  - null
  - null
  - null
  - null
  - null
---
## Definition

OpenG2P is composed of several interoperating modules. The **Registry** manages beneficiary identity data — maintaining individual and household records, handling enrolment, deduplication, and credential issuance. The **PBMS** (Programme and Beneficiary Management System) manages social-protection programmes — eligibility rules, enrolment decisions, and benefit disbursement instructions. The **Portals** (Staff Portal for programme staff, Beneficiary Portal for registrants) provide UIs that span Registry and PBMS data. The 1.1.0 release test results also name **MTS Connectors**, **ODK**, and **Smart Scanner** as tested modules, suggesting a broader ecosystem of data collection and interoperability connectors. The architecture diagrams for PBMS and the async processing layer exist in GitBook but contain no prose — they are diagram-only pages. The wiki currently has rich entity coverage only for the Registry Gen2 cluster; PBMS, SPAR, and G2P Bridge lack entity pages and this page should be considered a placeholder until those modules are ingested.

## Where it appears

- [[entity-openg2p-registry-gen2-deployment]] — the Registry module, the most fully documented
- [[entity-openg2p-registry-gen2-apis]] — includes a Beneficiary Portal API surface alongside the Staff Portal API, confirming Registry exposes data to both portals
- [[source-gitbook-portals-and-apps-readme]] — Staff Portal (programme staff for managing registrants, programmes, payments, configuration) and Beneficiary Portal (registrant self-service for applications and status checks)
- [[source-gitbook-products-registry-readme]] — links Registry Platform and Farmer Registry as distinct products under the Registry umbrella
- [[source-gitbook-platform-architecture-pbms-tech-architecture]] — PBMS tech architecture diagram (diagram only; prose is absent)
- [[source-gitbook-platform-architecture-async-processes-tech-architecture]] — background processing architecture diagram (diagram only)
- [[source-gdrive-sheet-1ifbrcoybotczyd-yqz-kcglzrxll4qnczmidh9xqs1a]] — 1.1.0 release covers: Registry, MTS Connectors, Program Management, Self Service Portal, Service Provider Portal, ODK, Smart Scanner

## Variants and decisions

- **Registry as standalone** — countries can deploy Registry without PBMS for use cases that only require a beneficiary database (e.g., a national social registry without active programme management).
- **Domain-specific registries** — Farmer Registry and NSR are Registry instantiations for specific domains; they are not separate modules but domain configurations of the same Registry platform.
- **Portals cross-module** — the Staff Portal UI aggregates data from Registry and PBMS backends; the `MASTERDATA_BACKEND_API_URL` config variable on the staff portal suggests a dedicated master-data service separate from the registry API.
- **Gap**: SPAR (Social Protection Account Registry) and G2P Bridge (payment layer) are referenced in some OpenG2P context but have no ingested sources or entity pages in the current wiki. Their roles in the delivery chain — payment account resolution and payment system bridging — are not documented here.

## Related concepts

- [[concept-openg2p-platform]] — platform-level positioning and DPG/DPI framing
- [[concept-registry-gen2-architecture]] — detailed breakdown of the Registry Gen2 module cluster
- [[concept-openg2p-deployment]] — how modules install into a shared namespace via layered Helm charts
