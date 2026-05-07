---
title: OpenG2P - IUDX Integration
type: source
slug: source-gitbook-data-share-openg2p-iudx
sources:
  - gitbook/data-share/openg2p-iudx.md
related: []
tags:
  - data-share
  - iudx
  - integration
  - social-registry
  - pbms
created: 2026-05-07T00:00:00.000Z
updated: 2026-05-07T00:00:00.000Z
confidence: medium
source_hash: 9237305d17778465c9fa15bb2e20999624519e7f580a852a6ab5f711f1e30f1d
source_urls:
  - 'https://docs.openg2p.org/latest/data-share/openg2p-iudx'
---
## Origin

GitBook page at `gitbook/data-share/openg2p-iudx.md`, part of the Data Share section of OpenG2P documentation.

## Summary

OpenG2P has integrated with IUDX (India Urban Data Exchange), an urban data sharing platform that connects data producers and consumers under defined access policies. The integration uses a custom adaptor pattern: providers write adaptors that fetch data from Social Registry (SR) or PBMS, transform it into IUDX-compatible format, and push it to the IUDX platform. Consumers then access the data through IUDX's policy-governed channels. The IUDX UI is not open source and is deployed by IUDX itself; OpenG2P contributes only the adaptor components hosted in the `openg2p-registry` and `openg2p-program` repositories.

## Key claims

- IUDX is described as an "advanced urban data sharing platform" that governs data access via clearly defined access policies.
- OpenG2P provides a ready-to-use implementation demonstrating the IUDX integration; it is positioned as one possible data-sharing approach, not the only one.
- The adaptor is a custom bridge component that data providers (SR or PBMS operators) write; it fetches, transforms, and pushes data to IUDX.
- Configuration requires eight ordered steps: creating users in Keycloak, onboarding a Resource Server, assigning provider/consumer roles, adding access policy domains, uploading catalogue items, defining per-resource policies, registering the adaptor at dataset level, and ingesting data via the adaptor.
- IUDX deployment instructions live in the `datakaveri/iudx-deployment` GitHub repository; the UI is deployed by IUDX and is not open source.
- Social Registry connector is in `openg2p-registry`; PBMS connector is in `openg2p-program`.

## Terminology introduced

- **IUDX** — India Urban Data Exchange; the third-party data sharing platform OpenG2P integrates with.
- **Adaptor** — a provider-written bridge component that fetches data from SR or PBMS, transforms it, and pushes it to the IUDX platform; registered at dataset level.
- **Resource Server** — an IUDX concept; must be onboarded as part of IUDX configuration.
- **Provider / Consumer** — IUDX role names assigned to Keycloak users; governs who can publish vs. access data.
- **Catalogue item** — an IUDX artefact uploaded during configuration to describe a shareable dataset.

## Cross-references

- Social Registry (SR) — one of the two data sources the adaptor can pull from.
- PBMS (Programme and Benefit Management System) — the other data source the adaptor can pull from.
- Keycloak — used for user and role management in IUDX configuration.
- `g2p-registry-datashare-rabbitmq` Odoo module — Social Registry connector.
- `g2p-program-datashare-rabbitmq` Odoo module — PBMS connector.

## Notes for synthesis

- The source references two figures (conceptual overview diagram and data sharing hierarchy diagram) that are images; their content is not available as text, so the conceptual architecture beyond what is described in prose cannot be synthesised.
- The source does not describe the data sharing hierarchy in text — only via an image — leaving the precise producer/consumer/resource-server relationship model unclear.
- It is not stated whether IUDX integration is production-ready or demo/reference only; the phrasing "ready-to-use implementation to demonstrate this powerful integration" leans toward reference/demo status, which future synthesis should clarify.
- No version pinning or compatibility matrix between OpenG2P and IUDX versions is provided.
