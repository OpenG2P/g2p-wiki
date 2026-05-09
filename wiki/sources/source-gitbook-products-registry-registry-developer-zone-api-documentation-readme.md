---
title: API Documentation — OpenG2P Registry (1.1.0 overview)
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
  - staff-portal
  - partner-api
created: 2026-05-09T00:00:00.000Z
updated: 2026-05-09T00:00:00.000Z
confidence: high
source_hash: aa0e1c2e0e4dbb21922dbea2ecefaec13dd8bbdfe97baeb0c77bff6dcbf2ec60
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/api-documentation
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/api-documentation/README.md` — the top-level API documentation index for the OpenG2P Registry.

## Summary

This page is an index that introduces the two primary REST API surfaces exposed by the OpenG2P Registry. The Staff Portal API serves the Registry Staff Portal UI, covering registry configuration, record management, change requests, intake forms, and search. The Partner API serves external system integration, including data ingestion and DCI-compliant search. No endpoints, versioning, or authentication details are provided in this index page; those are delegated to the two child pages (`staff-portal-api.md` and `partner-api.md`).

## Key claims

- The OpenG2P Registry exposes exactly two primary API surfaces: the Staff Portal API and the Partner API.
- The Staff Portal API is consumed by the Registry Staff Portal UI and covers registry configuration, record management, change requests, intake forms, and search.
- The Partner API is intended for external system integration and includes data ingestion and DCI-compliant search.

## Terminology introduced

- **Staff Portal API** — REST API surface consumed by the Registry Staff Portal UI.
- **Partner API** — REST API surface for external system integration, with DCI-compliant search support.
- **DCI-compliant search** — a search mode conforming to the DCI (Digital Convergence Initiative) protocol, exposed via the Partner API.

## Cross-references

- Registry Staff Portal (UI consumer of the Staff Portal API)
- Partner systems / external integrators (consumers of the Partner API)
- DCI (Digital Convergence Initiative) — referenced as a compliance standard for the Partner API search

## Notes for synthesis

This is a thin index page with no substantive detail beyond naming the two API surfaces and their audiences. The actual endpoint documentation lives in the sibling pages `staff-portal-api.md` and `partner-api.md`. Synthesis of entity or concept pages should draw from those child pages, not this one.
