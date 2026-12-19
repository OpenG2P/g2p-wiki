---
title: OpenAgriStack Registries Overview
type: source
slug: source-gitbook-open-agri-stack-registries-readme
sources:
  - gitbook/open-agri-stack/registries/README.md
related: []
tags:
  - open-agri-stack
  - registries
  - farmer-registry
  - crop-sown-registry
  - livestock-registry
  - consent
  - composite
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: f5d661e9fe7e7c975d353085d576f5fc9c594aae55b2ef47fe4e2bcd9cb7dfd5
source_urls:
  - 'https://docs.openg2p.org/latest/open-agri-stack/registries'
---
## Origin

GitBook page at `gitbook/open-agri-stack/registries/README.md`, part of the OpenAgriStack documentation section on department registries.

## Summary

OpenAgriStack (OAS) comprises four department-scoped registries — Farmer, Crop Sown, Livestock, and Agents — each deployed as an independent install per department, with its own Partner Management, Consent Manager, and database. The Farmer Registry is the authoritative source for the **Farmer ID** (`FARMER_ID`), which is the cross-registry functional identifier used by all other registries to key their records; national IDs (e.g., `FAYDA_FAN`) are stored alongside Farmer IDs for consent verification but are not the primary join key. Registry sovereignty is a core design principle: no registry shares code or databases with another, and each decides independently what data it releases to the Composite (the exchange layer). Two registries — Farmer and Crop Sown — are currently active data sources for OAS use cases; Livestock is built but not yet wired as a use case source; Agents Registry is staff-facing only and shares nothing with partners.

## Key claims

- Each registry is a separate deployment per department; they share identifiers, never code or databases.
- The Farmer Registry issues the Farmer ID, which every other registry uses as its primary subject identifier.
- National ID is used only for farmer authentication and is stored beside the Farmer ID in each registry to support consent checking; it is not the primary cross-registry key.
- A single consent (recording the national ID used at login) covers lookups across registries, because each registry links Farmer ID to national ID in its own records.
- The Composite (exchange layer) is the only partner that calls individual registries through OAS; no bank or external partner calls a registry directly.
- Each registry independently controls what it releases to the Composite via its own Partner Management and Consent Manager.
- "One registry per fact" is an explicit design rule: the same fact (e.g., crop seasons, land ownership, animal records) must not be held by two registries simultaneously, to avoid disagreement and double-counting.
- The Agents Registry is not a data source for use cases; it is an internal staff management tool.
- The Livestock Registry is the next registry planned to be added as an OAS use-case data source.

## Terminology introduced

- **Farmer ID (`FARMER_ID`)** — the functional identifier issued by the Farmer Registry; the primary subject identifier used across all OAS registries (example: `FR-0007`).
- **FAYDA_FAN** — the national (foundational) ID; used for farmer authentication and stored alongside Farmer ID in each registry for consent linkage.
- **Registry sovereignty** — the principle that each registry is an independent deployment controlling its own data, decisions, and consent configuration.
- **One registry per fact** — the design rule prohibiting the same fact from being held in more than one registry.
- **Composite** — the OAS exchange layer that aggregates data from multiple registries on behalf of partners; the only entity that calls individual registries through OAS.
- **OpenAgriStack (OAS)** — the umbrella stack comprising the department registries and the Composite exchange.

## Cross-references

- Farmer Registry (product)
- Crop Sown Registry (product)
- Livestock Registry (product)
- Agents Registry (product)
- OpenAgriStack Composite / Exchange
- OpenAgriStack consent architecture
- OpenAgriStack data-sharing policies
- `loan-profile` use case
- Partner Management module (per-registry instance)
- Consent Manager module (per-registry instance)

## Notes for synthesis

- The relationship between Farmer ID and national ID (FAYDA_FAN) is architecturally significant: the cross-registry join relies on each registry maintaining this pairing internally, not on a shared identity service. This should be captured in any entity pages for the individual registries and in a concept page on cross-registry identity.
- The Livestock Registry's "per-herd Livestock section" in the Farmer Registry is explicitly flagged as to-be-reduced once the Livestock Registry is fully integrated — this is a known transitional overlap that violates the "one registry per fact" rule and should be tracked as a known gap.
- The source references several sub-pages (adding-a-registry, exchange architecture, request-flow, consent, data-sharing policies, releasing-data-to-the-composite, use-case-configuration) that contain deeper architectural detail not present here; synthesis should draw on those pages to flesh out the Composite and consent concept pages.
