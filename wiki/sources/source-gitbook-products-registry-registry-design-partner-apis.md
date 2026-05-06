---
title: Partner APIs (Registry Design)
type: source
slug: source-gitbook-products-registry-registry-design-partner-apis
sources:
  - gitbook/products/registry/registry/design/partner-apis.md
related: []
tags:
  - registry
  - partner-api
  - integration
  - dci
  - ingestion
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: low
source_hash: 699b8b13e7c1154473d9a290b17d9fe0554d79b09517255f0476451678f4ad1e
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/partner-apis
---
## Origin

GitBook page at `gitbook/products/registry/registry/design/partner-apis.md`, under the Registry design section of the OpenG2P documentation.

## Summary

This page is a placeholder describing the planned design of the Partner API surface for external system integration with the OpenG2P Registry. The page outlines four intended sections — ingestion endpoint, DCI search endpoint, authentication and signature verification, and error handling — but contains no substantive content in any of them. The page is explicitly marked as under development.

## Key claims

- The Registry exposes a Partner API surface intended for integration with external systems.
- The design covers an ingestion endpoint and a DCI (Data and Credential Infrastructure) search endpoint.
- Authentication and signature verification are planned components of the Partner API design.
- A separate, more detailed Partner API reference page exists under the developer zone at `partner-api.md`.

## Terminology introduced

- **Partner API** — the API surface the Registry exposes for external system integration, distinct from internal or admin APIs.
- **DCI search endpoint** — a search interface aligned with the DCI (Data and Credential Infrastructure) standard.
- **Ingestion endpoint** — an endpoint for pushing data into the Registry from external partners.

## Cross-references

- Partner API documentation page (developer zone, API documentation section)
- Registry (OpenG2P product)
- DCI (Data and Credential Infrastructure)

## Notes for synthesis

The page is entirely a stub with no substantive content beyond section headings. Confidence is set to `low` because no claims about design, behaviour, or contracts can be verified from this source. The entity/concept synthesis pass should read the cross-referenced `partner-api.md` developer-zone page for actual API details before drawing conclusions about the Partner API surface.
