---
title: Partner Register Search — Design README
type: source
slug: >-
  source-gitbook-products-registry-registry-design-partner-register-search-readme
sources:
  - gitbook/products/registry/registry/design/partner-register-search/README.md
related: []
tags:
  - registry
  - partner-api
  - search
  - dci
  - architecture
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: f7a28b311174da50b80b9891fc8c2cc04666277f21aeecdf6e9cb0d9a265af8c
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/partner-register-search
---
## Origin

GitBook page at `gitbook/products/registry/registry/design/partner-register-search/README.md`, part of the OpenG2P Registry design documentation.

## Summary

This design document describes the read path for partner register search, explaining how the concern is split across three distinct layers: standard adapters (currently only DCI), the core search engine (`PartnerRegisterSearch` in `openg2p-registry-core`), and a domain extension that supplies register models and Jinja outgoing templates. The DCI adapter in the Partner API translates a DCI-formatted request body into a core search call and constructs the DCI response envelope, while the core search compiles an allowlisted clause, paginates the root register, and batch-loads related rows. Two DCI endpoints — a synchronous one that returns the envelope directly and an asynchronous one that publishes to WebSub — both decode into the same underlying core search; they differ only in delivery mechanism. The design explicitly separates the database search from any single interoperability standard so that future adapters (e.g. UNDP-style) can plug in without modifying the core.

## Key claims

- Partner register search is a read path on the Partner API; staff search is a separate implementation not covered here.
- The database search is designed to be independent of any interoperability standard.
- Three layers own the search: (1) the DCI adapter in Partner API owns DCI controller, query decoders, envelopes, signing, and consent calls; (2) `PartnerRegisterSearch` in `openg2p-registry-core` compiles an allowlisted clause, pages the root register, and loads related rows in batches; (3) the domain extension and object storage supply register models and outgoing Jinja templates.
- DCI is the only standard adapter shipped as of this writing.
- `POST /dci/registry/sync/search` and `POST /dci/registry/async/search` both decode into the same core search; the difference is delivery — synchronous returns the envelope, asynchronous publishes it to WebSub after an acknowledgement.
- A future adapter would own its own routes and body format but would still call `PartnerRegisterSearch` and render through the outgoing template bound to its data model.
- UNDP-style search is cited as an example future extension point; it is not implemented.

## Terminology introduced

- **PartnerRegisterSearch** — the core search class in `openg2p-registry-core` responsible for compiling allowlisted clauses, paginating the root register, and batch-loading related rows.
- **Standard adapter** — a protocol-specific layer (e.g. DCI) that translates an external request format into a core search call and wraps the result in the protocol's envelope.
- **Domain extension** — the layer supplying register models and outgoing Jinja templates, lives outside the core.
- **Outgoing template** — a Jinja template bound to a data model that shapes the payload returned to the external caller.
- **Allowlisted clause** — the search predicate compiled by `PartnerRegisterSearch`, implying field-level access control over what can be queried.

## Cross-references

- Partner API (OpenG2P Registry)
- `openg2p-registry-core` module
- DCI (Data Exchange with DCI sync/async search endpoints)
- WebSub (platform service used for async delivery)
- Partner Register Search feature page (`features/partner-register-search.md`)
- Outgestion Pipeline design page

## Notes for synthesis

- The document states that the asynchronous search path publishes to WebSub, but does not detail the WebSub topic or hub configuration — synthesis of a flow page should pull from the WebSub platform service docs.
- The "allowlisted clause" term implies a field-level or operation-level access control mechanism inside `PartnerRegisterSearch`, but the document does not describe how the allowlist is configured or enforced; this is a gap worth flagging in the entity page for `openg2p-registry-core`.
- Consent calls are attributed to the DCI adapter layer, not the core search — relevant for the consent management entity synthesis.
- UNDP-style search is explicitly called out as a planned but unimplemented extension point; this may be useful context when writing a comparison or roadmap page.
