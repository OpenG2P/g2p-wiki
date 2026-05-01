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
created: 2026-05-01T00:00:00.000Z
updated: 2026-05-01T00:00:00.000Z
confidence: high
source_hash: 06f4d527c2d9d8bd6f5deaecd44d1603942f2b2f8ce87aeeb7e9b00ec9de3330
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/api-documentation/README.md`, the top-level API documentation index for the OpenG2P Registry.

## Summary

The OpenG2P Registry exposes two primary REST API surfaces: a Staff Portal API and a Partner API. The Staff Portal API is consumed by the Registry Staff Portal UI and covers registry configuration, record management, change requests, intake forms, and search. The Partner API is intended for external system integration and supports data ingestion and DCI-compliant search. This page serves as an index, linking to two child pages (`staff-portal-api.md` and `partner-api.md`) that contain the full API references.

## Key claims

- The OpenG2P Registry has exactly two primary API surfaces: Staff Portal API and Partner API.
- The Staff Portal API is a REST API used by the Registry Staff Portal UI.
- Staff Portal API covers: registry configuration, record management, change requests, intake forms, and search.
- The Partner API is a REST API for external system integration.
- Partner API supports data ingestion and DCI-compliant search.

## Terminology introduced

- **Staff Portal API** — REST API consumed internally by the Registry Staff Portal UI.
- **Partner API** — REST API for external integrations, including DCI-compliant search.
- **DCI-compliant search** — a search interface conforming to the DCI (Digital Convergence Initiative) standard, referenced in the Partner API context.

## Cross-references

- OpenG2P Registry (the module these APIs belong to)
- Registry Staff Portal (UI consumer of the Staff Portal API)
- DCI (Digital Convergence Initiative) standard
- Child pages: `staff-portal-api.md` and `partner-api.md`

## Notes for synthesis

This page is an index only; it contains no API endpoint details. The actual API signatures and schemas are in the linked child pages (`staff-portal-api.md`, `partner-api.md`), which should be ingested separately to populate the Registry entity's `## Public surface` section. The mention of "DCI-compliant search" in the Partner API is notable for the concept synthesis pass — it signals interoperability intent with the DCI standard.
