---
title: Standards Compliance — Base Registry Features
type: source
slug: source-gitbook-products-registry-registry-features-standards-compliance
sources:
  - gitbook/products/registry/registry/features/standards-compliance.md
related: []
tags:
  - registry
  - standards
  - interoperability
  - dci
  - json-ld
  - json-schema
  - consent
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 1af1f76331dae2dcc79dbbec1fffa1add7e90cb5b9d7cdea0e4151125720c77c
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/features/standards-compliance
---
## Origin

GitBook page at `gitbook/products/registry/registry/features/standards-compliance.md`, part of the Base Registry product documentation.

## Summary

The Base Registry is designed for interoperability with widely adopted standards for identity, data exchange, and registry events. It uses JSON Schema for structural validation and JSON-LD for semantic enrichment, making registry payloads machine-interpretable across heterogeneous systems. The platform can integrate with consent standards such as Kantara Consent Receipt and event exchange standards such as SPDci. For partner search, the DCI adapter handles DCI request/response envelopes while the underlying search engine remains DCI-agnostic, allowing additional registry-search profiles to be added without reimplementing the query layer.

## Key claims

- Base Registry supports JSON Schema for structural validation of payloads.
- Base Registry supports JSON-LD for semantic meaning, enabling machine interpretation across systems.
- Integration with Kantara Consent Receipt standard is supported.
- Integration with SPDci (event exchange standard) is supported.
- Partner search uses a layered architecture: a DCI adapter wraps a DCI-agnostic search engine.
- The DCI adapter speaks DCI request/response envelopes; the search engine does not, allowing other registry-search profiles to be plugged in without a second query implementation.

## Terminology introduced

- **JSON Schema** — used for structural validation of registry payloads.
- **JSON-LD** — used for semantic meaning, making payloads machine-interpretable across systems.
- **Kantara Consent Receipt** — a consent interoperability standard the registry can integrate with.
- **SPDci** — event exchange standard enabling registry operation within governmental identity and social protection ecosystems.
- **DCI adapter** — the layer that translates between DCI request/response envelopes and the underlying registry search engine.

## Cross-references

- Base Registry (the OpenG2P registry product)
- Partner Register Search feature (referenced for the DCI adapter architecture detail)
- DCI (G2P Connect / Digital Convergence Initiative) standard
- Consent Management module (implied by Kantara Consent Receipt integration)

## Notes for synthesis

The source is brief and high-level; it asserts standard compatibility but does not describe configuration, schema locations, or how JSON-LD contexts are served. The DCI adapter / search engine split is architecturally significant and worth capturing in an entity page for the registry — it means the DCI integration is a thin translation layer, not a core query reimplementation. The reference to `partner-register-search.md` suggests a sibling source page should be ingested for full coverage of the DCI search flow.
