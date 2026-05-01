---
title: Partner APIs (Registry)
type: source
slug: source-gitbook-partner-apis
sources: [gitbook/products/registry/registry/design/partner-apis.md]
related: []
tags: [registry, partner-api, integration, design]
created: 2026-05-01
updated: 2026-05-01
confidence: low
---

## Origin

GitBook page at `gitbook/products/registry/registry/design/partner-apis.md`, part of the Registry product design documentation.

## Summary

This page is a design stub for the Partner API surface of the OpenG2P Registry. It indicates that the Registry exposes partner-facing APIs intended for external system integration, covering at minimum an ingestion endpoint, a DCI search endpoint, authentication with signature verification, and error handling. No substantive content has been written yet — the page carries an explicit "under development" notice and all sections are empty.

## Key claims

- The Registry has a Partner API surface designed for external system integration.
- A dedicated ingestion endpoint is planned or exists for partners to push data into the Registry.
- A DCI (Digital Convergence Initiative) search endpoint is planned or exists for partners to query registry data.
- Authentication and signature verification are part of the Partner API design.
- Error handling is a documented concern of the Partner API surface.
- A separate, more detailed Partner API reference exists in the developer zone at `registry/developer-zone/api-documentation/partner-api.md`.

## Terminology introduced

- **Partner API** — the API surface of the Registry exposed to external (partner) systems for integration.
- **DCI search endpoint** — an endpoint aligned with the Digital Convergence Initiative standard for searching registry records.
- **Ingestion endpoint** — an endpoint through which external systems push data into the Registry.

## Cross-references

- Registry (OpenG2P Registry product)
- Partner API documentation (developer zone API reference)
- DCI (Digital Convergence Initiative)

## Notes for synthesis

The source is entirely a stub — every section (Overview, Ingestion endpoint, DCI search endpoint, Authentication and signature verification, Error handling) is empty. No claims can be derived from the body beyond the section headings themselves. The only substantive pointer is the cross-reference to the developer-zone Partner API page. Any entity or concept page built from this source should be marked `low` or `needs-review` until the developer-zone API documentation is also ingested and reconciled. Synthesis should prefer the developer-zone page (`registry/developer-zone/api-documentation/partner-api.md`) for actual API details.
