---
title: 'Dynamic Registry: A Foundation for Effective G2P Delivery'
type: source
slug: source-gitbook-blogs-dynamic-registry-a-foundation-for-effective-g2p-delivery
sources:
  - gitbook/blogs/dynamic-registry-a-foundation-for-effective-g2p-delivery.md
related: []
tags:
  - registry
  - g2p
  - dpi
  - social-registry
  - eligibility
  - data-management
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 8a08148c64d48b1dd92f74883797ecd05882bc97d9669d75f9d81ed8fbd4bf72
source_urls:
  - >-
    https://docs.openg2p.org/latest/blogs/dynamic-registry-a-foundation-for-effective-g2p-delivery
---
## Origin

This source is a blog post from the OpenG2P GitBook documentation site, located at `gitbook/blogs/dynamic-registry-a-foundation-for-effective-g2p-delivery.md`.

## Summary

The post argues that a modern social registry is fundamentally different from a plain database: it enforces unique identifiers, verified records, change management, real-time lookups, and cross-system interoperability. It frames registries as a core Digital Public Infrastructure (DPI) layer that allows data to be verified once and reused across many public and private systems. The document surveys global adoption (62 countries, 1.1 billion people covered as of 2024), cites concrete country examples (Chile SIIS, Turkey ISAS, Mexico CUIS, Malawi Social Registry), and enumerates fourteen key functionalities a well-designed registry should have. It closes by positioning OpenG2P's Registry module (Registry Gen 2) as an open-source, modular DPI implementation designed to fulfil those requirements.

## Key claims

- As of 2024, 62 countries have operationalised social registries covering 1.1 billion people globally (World Bank, 2025).
- Registries differ from databases across seven dimensions: purpose, nature of data, identifier uniqueness, data integrity, change management, real-time use, and interoperability.
- Registries are a core DPI component because they provide a reusable "single source of truth" enabling digital systems to interoperate at scale without custom point-to-point integrations.
- Turkey's ISAS enabled rapid COVID-19 cash transfers by checking eligibility against administrative data, illustrating the shock-response value of dynamic registries.
- Mexico's CUIS consolidated 17 distinct socio-economic questionnaires into one harmonised registry, demonstrating efficiency gains for programme administrators.
- Malawi's Social Registry is used by the Social Cash Transfer Programme to access household data and PMT scores for beneficiary list creation.
- Chile's SIIS and Turkey's ISAS are cited as social registries integrated with multiple external systems for data exchange, payments, and grievance redressal.
- A good registry must support continuous data updates via self-registration portals, bulk uploads, APIs, and external-system integrations.
- Registry-specific ID generation (e.g., Social ID, Disability ID, Pension ID) is a required functionality alongside linkage to national/foundational IDs.
- Issuance of verifiable credentials for offline verification in low-connectivity environments is listed as a required registry capability.
- A registry's architecture must be flexible and use-case agnostic — not hardwired to a single programme.
- OpenG2P's Registry module is described as open-source, modular, reusable DPI infrastructure designed for diverse national contexts.

## Terminology introduced

- **Dynamic Registry** — a registry that continuously keeps data up-to-date to inform evidence-based policy decisions, as opposed to a static database snapshot.
- **Social Registry** — a registry holding citizen data used to design, target, and deliver social protection services.
- **DPI (Digital Public Infrastructure)** — shared digital rails (identifiers, registries, payment systems) that multiple public and private systems can reuse without building custom integrations.
- **PMT score** — Proxy Means Test score, a targeting metric computed from household data and stored in a social registry.
- **CUIS** — Cuestionario Único de Información Socioeconómica; Mexico's unified socio-economic questionnaire that consolidated 17 prior questionnaires.
- **SIIS** — Chile's social registry system, cited as integrated with multiple downstream systems.
- **ISAS** — Turkey's integrated social assistance information system, cited for shock-responsive cash delivery.
- **Registry Gen 2** — the generation of OpenG2P's Registry module referenced as having advanced features.
- **Verifiable credentials** — digitally signed credentials issued by the registry that support offline verification.

## Cross-references

- OpenG2P Registry module (Registry Gen 2)
- World Bank social registries research (cited for global coverage statistics and country case studies)
- CDPI (Centre for Digital Public Infrastructure) technical notes on digital IDs and electronic registries
- Chile's SIIS social registry
- Turkey's ISAS social assistance system
- Mexico's CUIS unified questionnaire registry
- Malawi's Social Registry (Mtukula platform)
- Social Cash Transfer Programme (Malawi)

## Notes for synthesis

- The post is aspirational/advocacy in tone; the fourteen key functionalities listed are a normative checklist, not a verified feature list of the OpenG2P Registry codebase. Entity synthesis should cross-check each functionality against actual module documentation before treating them as confirmed capabilities.
- "Registry Gen 2" is referenced but not described in detail here; the link points to a separate GitBook section (`../products/registry/registry/`) that should be ingested separately to fill in specifics.
- The distinction table (Registry vs Database) is a useful structured artefact that concept and entity pages on the Registry can draw from directly.
- No version numbers, API endpoints, or deployment details are provided; this is a high-level policy/positioning document, not technical documentation.
