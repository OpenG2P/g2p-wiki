---
title: OpenAgriStack Design Decisions
type: source
slug: source-gitbook-open-agri-stack-design-decisions
sources:
  - gitbook/open-agri-stack/design-decisions.md
related: []
tags:
  - open-agri-stack
  - design
  - architecture
  - consent-management
  - partner-management
  - exchange
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 81e56a33e59b423cc65a428452a4a5eb3514acf6b6b4550fd60f2a196a2f2da8
source_urls:
  - https://docs.openg2p.org/products/open-agri-stack/design-decisions
---
## Origin

GitBook page at `gitbook/open-agri-stack/design-decisions.md`, part of the OpenAgriStack (OAS) documentation set.

## Summary

This page logs nine key architectural decisions for OpenAgriStack and the rationale behind each. The core pattern is that independent department registries expose data to partners only through a central Exchange, whose Composite component combines answers without retaining any source data — following India's Account Aggregator (DEPA) framework while departing from it in one key respect: the Composite reads and combines registry responses rather than routing them data-blind, because a use-case definition produces one answer that the partner should not have to assemble itself. Policies governing what a partner may access live in Partner Management (decided at onboarding); farmers' individual consents live in the Consent Manager (decided per person), keeping the two approval actors and processes separate. A design-review finding produced the most detailed decision: the Consent Manager is kept generic and unaware of use cases by introducing consent templates, eliminating two circular call dependencies between the Composite and the Consent Manager. The document also establishes that the system is standard-neutral (DCI is one output format among several), that all reference data lives in the Master Data Service, and that use-case policies do not redundantly list purposes already embedded in the use case definition.

## Key claims

- Each department runs its own registry with its own Partner Management and Consent Manager; registries share data, never code.
- Partners do not call registries directly; they call the Exchange, whose Composite searches each registry a use case needs and combines the answers into one signed response.
- The Exchange follows the Account Aggregator (DEPA) pattern: the Composite holds no data from providers, only consent artefacts, partner keys and audit records.
- The Composite differs from a data-blind Account Aggregator: it reads registry responses to combine them, because a use case defines one answer (e.g. a loan profile) that every partner would otherwise have to assemble itself.
- Partner Management holds who a partner is, its keys, and what it may access (use-case policies); the Consent Manager holds individual farmers' consents; these are intentionally separate to match the approval actors.
- A use case (`name@major`) defines its purpose, the registries it reads, the data from each, and the response format; a partner is granted use cases through a use-case policy, not through the use case definition itself.
- To each department, the Composite is one onboarded partner with a standing scope policy per registry; individual partners have no policy in any department.
- Internal records and consent filtering are standard-neutral; DCI is one optional output format.
- All reference data (crops, seed varieties, geography, land, etc.) lives in the Master Data Service; Beckn is confined to the network discovery layer above.
- The Consent Manager is kept generic and unaware of use cases via consent templates: a template carries a code, title, purpose, scopes per registry, and limits; the template's source is the Composite at the Exchange and the registry's data scopes in a department.
- The Composite performs the sole grant check (`403 partner_not_allowed`); at validate it sends the Consent Manager the use case's purpose, scopes, and policy limits; the Consent Manager reads neither the Composite nor use-case policies.
- Granting a use case to a partner grants its purpose; use-case policies therefore carry no purposes field.
- A consent made from a template through the Composite is usable only through the Composite, never by a partner calling the Exchange Consent Manager directly by registry.

## Terminology introduced

- **OpenAgriStack (OAS)** — the OpenG2P agricultural data-sharing stack described in this document set.
- **Exchange** — the central component through which partners access registry data; contains the Composite and Exchange-level Partner Management and Consent Manager.
- **Composite** — the component inside the Exchange that queries registries, combines their responses, and returns one signed answer per use case; stores no source data.
- **Account Aggregator (AA) / DEPA** — India's data-empowerment framework in which one consent from a person covers several data providers with no data retained by the intermediary; OAS adopts the pattern but departs from data-blind routing.
- **Use case** — a named, versioned definition (`name@major`) specifying the purpose, registries, data scopes, and response for one partner interaction (e.g. `loan-profile@1`).
- **Use-case policy** — an Exchange Partner Management record granting a specific partner access to one or more use cases.
- **Consent template** — a reusable record (code, title, purpose, scopes per registry, limits) used by the Partner Consent Portal; sourced from the Composite at the Exchange or from registry data scopes in a department.
- **Caller-terms mode** — a Consent Manager verification mode referenced for how the CM checks a request from the Composite (defined in the verification-and-enforcement page).
- **MDS / Master Data Service** — the platform service holding all reference data (crops, varieties, geography, etc.).
- **Beckn / OAN** — an open commerce network protocol used only at the discovery/network layer above OAS registries, not at the data layer.

## Cross-references

- OpenAgriStack architecture pages (Exchange, Composite, Use Cases, Standards, Data-Sharing Policies)
- Partner Management (both Exchange-level and per-department)
- Consent Manager (both Exchange-level and per-department)
- Master Data Service (platform-level reference data service)
- Farmer Registry, Crop Sown Registry (example department registries)
- India Account Aggregator / DEPA framework (external design reference)
- DCI (Digital Convergence Initiative) interoperability standard
- Beckn / Open Agri Network (OAN) (external network-layer protocol)

## Notes for synthesis

- Decision 8 is the most architecturally significant and contains a component-responsibility table and an alternatives-considered table; the entity pages for the Consent Manager and Composite should capture the caller-terms mode boundary and the consent-template mechanism.
- The document references several sub-pages (`architecture/exchange.md`, `architecture/use-cases.md`, `architecture/data-sharing-policies.md`, `architecture/standards.md`, `composite/request-handling.md`, `consent-management/design/verification-and-enforcement.md`, `roadmap/oan-interoperability.md`) that should each have their own source pages; the cross-references here are unresolved until those are ingested.
- The Account Aggregator analogy is used deliberately but the departure (combining vs. data-blind) is a key distinction worth surfacing prominently in any concept page on the Exchange.
- The document does not explain how consent token lifetime or revocation is handled across the Exchange–department boundary; this is a gap worth tracking.
