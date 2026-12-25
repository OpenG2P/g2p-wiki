---
title: OpenG2P - IUDX Data Share Integration
type: source
slug: source-gitbook-data-share-openg2p-iudx
sources:
  - gitbook/data-share/openg2p-iudx.md
related:
  - entity-openg2p-deployment
  - entity-pbms
tags:
  - data-sharing
  - iudx
  - integration
  - social-registry
  - pbms
  - dpi
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: medium
source_hash: 9237305d17778465c9fa15bb2e20999624519e7f580a852a6ab5f711f1e30f1d
source_urls:
  - https://docs.openg2p.org/platform/platform-services/data-share/openg2p-iudx
---
## Origin

GitBook page at `gitbook/data-share/openg2p-iudx.md`, part of the OpenG2P documentation's Data Share section.

## Summary

OpenG2P has integrated with IUDX (India Urban Data Exchange), an urban data sharing platform that connects data producers and consumers under defined access policies. The integration enables OpenG2P data sources — specifically the Social Registry (SR) and PBMS — to share data with external consumers through a custom adaptor component. The adaptor bridges OpenG2P data sources and the IUDX platform by fetching, transforming, and pushing data. Configuration requires Keycloak user setup, resource server onboarding, role assignment, access policy definition, catalogue item upload, and adaptor registration. The IUDX UI is not open source and is deployed by IUDX itself.

## Key claims

- OpenG2P has a ready-to-use integration with IUDX for data sharing across DPI systems.
- The adaptor is a custom component that providers write to share data from SR or PBMS; it fetches, transforms, and pushes data into the IUDX platform.
- IUDX deployment follows instructions from the `datakaveri/iudx-deployment` GitHub repository.
- The IUDX UI is not open source and is deployed by IUDX, not by OpenG2P implementers.
- Social Registry connector module is `g2p-registry-datashare-rabbitmq`; PBMS connector module is `g2p-program-datashare-rabbitmq`.
- The integration supports multiple data sharing channels including events, APIs, and file transfers.
- Configuration involves eight steps: creating Keycloak users, onboarding a resource server, assigning provider/consumer roles, adding access policy domains, uploading catalogue items, defining resource policies, registering adaptors, and ingesting data.

## Terminology introduced

- **IUDX** — India Urban Data Exchange; an urban data sharing platform connecting data producers and consumers under defined access policies.
- **Adaptor** — the custom bridge component that fetches data from SR or PBMS, transforms it for IUDX compatibility, and pushes it to the IUDX platform. Providers write this component.
- **Resource Server** — an IUDX concept; must be onboarded as part of configuration before data can be shared.
- **Provider / Consumer roles** — IUDX-level roles assigned via Keycloak that govern who can publish and who can access data.
- **Catalogue items** — IUDX metadata descriptors for datasets that must be uploaded before policies can be defined.

## Cross-references

- Social Registry (OpenG2P SR) — one of the two data sources the adaptor connects to IUDX.
- PBMS (Program and Beneficiary Management System) — the second data source the adaptor connects to IUDX.
- Keycloak — used for user and role management in the IUDX configuration flow.
- RabbitMQ — implied by the connector module names (`datashare-rabbitmq`) as the messaging layer used by both SR and PBMS connectors.

## Notes for synthesis

- The source does not describe the data schema or payload structure passed through the adaptor — synthesis passes for SR and PBMS entity pages cannot infer field-level details from this source.
- The conceptual overview and demo setup diagrams are referenced but their content is image-only; no textual description of the architecture hierarchy is provided, leaving the data flow partially opaque.
- It is unclear whether the IUDX integration is used in production deployments or is demonstration/reference only — the source says "ready-to-use implementation to demonstrate this integration," which suggests it may be a reference implementation rather than a production-grade deployment pattern.
- The source links to `openg2p-registry` and `openg2p-program` repos as the adaptor locations, but does not specify which subdirectory or module within those repos contains the IUDX-specific code beyond the connector module names.

## Links in the source

- [OpenG2P Social Registry Adapter](https://github.com/OpenG2P/openg2p-registry/)
- [OpenG2P PBMS Adapter](https://github.com/OpenG2P/openg2p-program/)
