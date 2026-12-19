---
title: Partner Register Search (Registry Features)
type: source
slug: source-gitbook-products-registry-registry-features-partner-register-search
sources:
  - gitbook/products/registry/registry/features/partner-register-search.md
related: []
tags:
  - registry
  - partner-api
  - dci
  - search
  - websub
  - consent
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 78b6e24fbf0f0d544af9b025f2b33ad6145b1a3b72086d1c5c550bcda3ca1fc5
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/features/partner-register-search
---
## Origin

GitBook page at `gitbook/products/registry/registry/features/partner-register-search.md`, part of the OpenG2P Registry product documentation under the "features" section.

## Summary

Partners search registry records exclusively through the Partner API — not through staff screens or direct table access. The search engine is designed as a standard-neutral core with pluggable adapters: DCI is the adapter shipped today, but a second adapter (e.g., UNDP-style) could be introduced without replacing the SQL engine. Results can be delivered synchronously in the HTTP response or asynchronously via a WebSub callback. When consent enforcement is enabled, the Consent Manager is invoked to filter each result to only the data-scope fields permitted by consent before the outgoing template renders them.

## Key claims

- Partners access register records only through the Partner API, never through staff UI or direct table reads.
- Two delivery modes are supported: synchronous (records in HTTP response) and asynchronous (acknowledgement now, records later on a WebSub topic).
- The DCI adapter accepts four query styles: identifier lookup, filter expression, ordered predicate list, and closed GraphQL filter.
- Results are rendered through a register-specific outgoing template so partners see the agreed external shape, not internal columns.
- The search architecture has three distinct layers: standard adapter, core search (allowlisted filters, SQL, sorting, pagination, related-register loading), and extension (register tables, relationships, outgoing templates).
- DCI is the only adapter implemented today; additional standards would implement their own adapter decoding into the same core search.
- Register names, searchable columns, and template documents are deployment-supplied and not hard-coded in core search.
- Signature checks and consent checks apply to both synchronous and asynchronous delivery modes.
- Business-layer failures are returned inside the protocol body (typically with HTTP 200), not as HTTP error codes.
- Asynchronous results use a partner WebSub topic; topic configuration belongs to the Outgestion Pipeline; hub subscription and callback verification belong to the WebSub platform service.

## Terminology introduced

- **Standard adapter** — the layer that owns request/response body encoding for one interoperability profile (e.g., DCI); decodes into core search inputs.
- **Core search** — the standard-neutral engine: allowlisted filters, SQL, sorting, pagination, and related-register loading.
- **Extension** — the deployment-specific layer: register tables, inter-register relationships, and outgoing templates.
- **DCI partner search** — the DCI-specific adapter for register search, following the DCI search envelope.
- **Outgoing template** — a per-register document that shapes the external payload a partner receives, hiding internal column names.
- **Data scopes** — the set of fields a consent grants access to; used to filter records before outgoing template rendering.

## Cross-references

- DCI partner search design page (`design/partner-register-search/dci-search.md`)
- Core register search design page (`design/partner-register-search/core-search.md`)
- Outgestion Pipeline (registry feature)
- WebSub platform service
- Consent Manager (for consent-aware data sharing)
- Consent-Aware Data Sharing (registry feature)

## Notes for synthesis

- The layered adapter architecture (standard adapter / core search / extension) is an important design decision worth capturing in an entity page for the registry — it explains why adding a new interoperability standard does not require a new SQL engine.
- The claim that business failures return HTTP 200 is protocol-specific to DCI and may surprise integrators; worth flagging in any entity or concept page covering the Partner API.
- The asynchronous path depends on three separate components (Partner API, Outgestion Pipeline, WebSub); a flow page would be valuable to trace the full async search journey.
