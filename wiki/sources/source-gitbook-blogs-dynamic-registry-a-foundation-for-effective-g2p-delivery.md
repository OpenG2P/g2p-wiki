---
title: 'Dynamic Registry: A Foundation for Effective G2P Delivery'
type: source
slug: source-gitbook-blogs-dynamic-registry-a-foundation-for-effective-g2p-delivery
sources:
  - gitbook/blogs/dynamic-registry-a-foundation-for-effective-g2p-delivery.md
related:
  - concept-consent-management
tags:
  - registry
  - dpi
  - g2p
  - social-registry
  - dynamic-registry
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 8a08148c64d48b1dd92f74883797ecd05882bc97d9669d75f9d81ed8fbd4bf72
source_urls:
  - >-
    https://docs.openg2p.org/latest/blogs/dynamic-registry-a-foundation-for-effective-g2p-delivery
---
## Origin

GitBook blog post at `gitbook/blogs/dynamic-registry-a-foundation-for-effective-g2p-delivery.md`, part of the OpenG2P documentation site.

## Summary

This blog post makes the case for dynamic social registries as foundational Digital Public Infrastructure (DPI) for effective G2P service delivery. It distinguishes registries from ordinary databases on dimensions of verified identity, data integrity, change management, and cross-system interoperability. Drawing on World Bank data and country examples (Chile, Turkey, Mexico, Malawi), it argues that trusted, real-time registries reduce leakage, consolidate redundant data collection, enable shock-responsive interventions, and empower citizens through consent-based sharing. The post then enumerates fourteen key functionalities of a well-designed registry system and closes by positioning OpenG2P's Registry Gen 2 module as an open-source implementation of these requirements.

## Key claims

- As of 2024, 62 countries have operationalised social registries covering 1.1 billion people globally (World Bank).
- Registries differ from databases in enforcing verified unique identifiers, strict data integrity rules, change control with version history and audit trails, real-time lookup support, and multi-system interoperability.
- Registries are a core DPI component because they provide a reusable "single source of truth" that lets multiple public and private systems share common identifiers without custom integrations.
- Turkey's ISAS used its social registry to deliver a rapid COVID-19 one-time cash benefit by checking eligibility against administrative data.
- Mexico's CUIS consolidated 17 distinct socio-economic questionnaires into one harmonised registry.
- Malawi's Social Registry is used by the Social Cash Transfer Programme to supply PMT scores for beneficiary list creation.
- Chile's SIIS and Turkey's ISAS both integrate social registries with payment and grievance systems.
- A well-designed registry must support continuous data updates, interoperability, consent management, authorised data sharing with purpose limitation, eligibility and needs assessment with automatic score computation, uniqueness linked to a verified national/foundational ID, programme-specific ID generation, and issuance of verifiable credentials.
- OpenG2P's Registry module is described as open-source, modular, and reusable DPI infrastructure designed for diverse national contexts.

## Terminology introduced

- **Dynamic Registry** — a registry that keeps data continuously up-to-date (versus a static snapshot database), enabling evidence-based policy decisions and shock-responsive interventions.
- **DPI (Digital Public Infrastructure)** — shared digital rails (identifiers, registries, payment systems) that allow multiple public and private systems to interoperate without bespoke integrations.
- **Social Registry** — a registry specifically scoped to citizen/household socio-economic data used for targeting and delivering social protection programmes.
- **PMT score** — Proxy Means Test score; a computed eligibility score derived from socio-economic data, used for beneficiary selection.
- **Verifiable Credentials** — digitally signed credentials issued by a registry that can be verified offline, supporting low-connectivity environments.
- **Registry Gen 2** — OpenG2P's second-generation registry module, referenced as the implementation of the functionalities described in this post.

## Cross-references

- OpenG2P Registry Gen 2 module
- World Bank social registries research
- CDPI (Centre for Digital Public Infrastructure) digital IDs and electronic registries guidance
- Chile SIIS social registry
- Turkey ISAS social registry
- Mexico CUIS (Cuestionario Único de Información Socioeconómica)
- Malawi Social Registry / Mtukula platform

## Notes for synthesis

- This is a blog/advocacy post, not technical documentation; claims about OpenG2P Registry Gen 2 capabilities are aspirational/marketing framing rather than verified implementation details — treat as context for intent, not as a spec.
- The fourteen key functionalities listed (continuous updates, interoperability, consent management, etc.) are a useful requirements checklist to cross-reference against actual Registry Gen 2 entity pages when those are synthesised.
- The post explicitly frames OpenG2P Registry as DPI infrastructure — this framing should inform concept pages on registry and DPI if created.
- No contradictions with other known sources observed, but the capabilities list should be validated against entity-level source pages before being treated as confirmed features.
