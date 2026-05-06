---
title: API Documentation — OpenG2P Registry
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-api-documentation-readme
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/api-documentation/README.md
related: []
tags:
  - registry
  - api
  - rest
  - developer-zone
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 06f4d527c2d9d8bd6f5deaecd44d1603942f2b2f8ce87aeeb7e9b00ec9de3330
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/api-documentation
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/api-documentation/README.md`, the index of the OpenG2P Registry API documentation section.

## Summary

The OpenG2P Registry exposes two primary REST API surfaces: the Staff Portal API and the Partner API. The Staff Portal API is consumed by the Registry Staff Portal UI and covers registry configuration, record management, change requests, intake forms, and search. The Partner API is designed for external system integration and supports data ingestion as well as DCI-compliant search. The page serves as an index, pointing to two child pages (`staff-portal-api.md` and `partner-api.md`) for full reference detail.

## Key claims

- The Registry has exactly two primary API surfaces: Staff Portal API and Partner API.
- The Staff Portal API is a REST API consumed by the Registry Staff Portal UI.
- Staff Portal API capabilities include: registry configuration, record management, change requests, intake forms, and search.
- The Partner API is a REST API intended for external system integration.
- Partner API capabilities include: data ingestion and DCI-compliant search.

## Terminology introduced

- **Staff Portal API** — REST API surface consumed by the Registry Staff Portal UI for administrative and configuration operations.
- **Partner API** — REST API surface for external system integration, supporting ingestion and DCI-compliant search.
- **DCI-compliant search** — search functionality that conforms to the Data and Credential Interoperability (DCI) standard.

## Cross-references

- OpenG2P Registry (the module exposing these APIs)
- Registry Staff Portal (UI consumer of the Staff Portal API)
- DCI (Data and Credential Interoperability) — referenced as a compliance standard for the Partner API search surface

## Notes for synthesis

The page is an index with no implementation detail; the substantive API content lives in `staff-portal-api.md` and `partner-api.md` (sibling pages). Synthesis of entity pages for the Registry should note both API surfaces and pull specifics from those child pages once ingested. The DCI-compliant search claim is worth verifying against the Partner API page — no endpoint details are provided here.
