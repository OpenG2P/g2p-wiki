---
title: API Documentation Overview — OpenG2P Registry
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-api-documentation-readme
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/api-documentation/README.md
related:
  - entity-openg2p-staff-portal-ui
tags:
  - registry
  - api
  - staff-portal
  - partner-api
  - dci
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: aa0e1c2e0e4dbb21922dbea2ecefaec13dd8bbdfe97baeb0c77bff6dcbf2ec60
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/api-documentation
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/api-documentation/README.md`, the top-level API documentation index for the OpenG2P Registry.

## Summary

The OpenG2P Registry exposes two distinct REST API surfaces. The Staff Portal API serves the Registry Staff Portal UI, covering registry configuration, record management, change requests, intake forms, and search. The Partner API is intended for external system integration and includes data ingestion and DCI-compliant search endpoints. The README acts as a navigation hub, linking to `staff-portal-api.md` and `partner-api.md` for the full references.

## Key claims

- The Registry has two primary API surfaces: Staff Portal API and Partner API.
- The Staff Portal API is consumed by the Registry Staff Portal UI.
- Staff Portal API covers: registry configuration, record management, change requests, intake forms, and search.
- The Partner API is for external system integration.
- Partner API capabilities include data ingestion and DCI-compliant search.

## Terminology introduced

- **Staff Portal API** — REST API surface consumed internally by the Registry Staff Portal UI.
- **Partner API** — REST API surface for external system integration, including DCI-compliant search.
- **DCI-compliant search** — a search interface conforming to the Digital Convergence Initiative (DCI) standard, used for interoperability with external systems.

## Cross-references

- Registry Staff Portal UI
- Partner API (`staff-portal-api.md`, `partner-api.md` — sibling GitBook pages)
- DCI (Digital Convergence Initiative)

## Notes for synthesis

This page is a thin index; the substantive API details live in `staff-portal-api.md` and `partner-api.md`. When synthesising the Registry entity page, the two API surfaces should be characterised separately. The DCI-compliant search on the Partner API is a notable interoperability signal worth surfacing in any cross-cutting analysis of standards alignment.
