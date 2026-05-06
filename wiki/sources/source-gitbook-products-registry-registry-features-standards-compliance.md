---
title: 'Source: Registry Features — Standards Compliance'
type: source
slug: source-gitbook-products-registry-registry-features-standards-compliance
sources:
  - gitbook/products/registry/registry/features/standards-compliance.md
related: []
tags:
  - registry
  - standards
  - interoperability
  - json-schema
  - json-ld
  - consent
  - spdci
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 5cdfb455f5fccee3f4ec1ffe5415b1e85954335dc1eb2a50052bd499f529ef49
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/features/standards-compliance
---
## Origin

GitBook page at `gitbook/products/registry/registry/features/standards-compliance.md`, part of the OpenG2P Registry product documentation.

## Summary

The Base Registry is built for interoperability with widely adopted standards for identity, data exchange, and registry events. It supports JSON Schema for structural validation and JSON-LD for semantic annotation, making payloads machine-interpretable across heterogeneous systems. It can integrate with consent standards such as the Kantara Consent Receipt and event exchange standards such as SPDci, positioning it for use within large-scale governmental identity and social protection ecosystems.

## Key claims

- The Base Registry supports JSON Schema for structural validation of registry payloads.
- The Base Registry supports JSON-LD for semantic meaning, enabling machine-interpretability across systems.
- The registry can integrate with the Kantara Consent Receipt standard for consent management.
- The registry can integrate with SPDci for event exchange.
- These standards enable the registry to operate within large-scale governmental identity and social protection ecosystems.

## Terminology introduced

- **JSON Schema** — used here for structural validation of registry data payloads.
- **JSON-LD** — used here for semantic annotation of registry payloads to enable cross-system machine interpretation.
- **Kantara Consent Receipt** — a consent management standard the registry can integrate with.
- **SPDci** — an event exchange standard supported for registry event interoperability.

## Cross-references

- Base Registry (OpenG2P Registry product)
- Kantara Initiative (external consent standard body)
- SPDci (Social Protection Data and Communication Initiative, external event standard)

## Notes for synthesis

The source is brief (one paragraph) and states capabilities without configuration detail or code references. It does not specify which version of JSON-LD or JSON Schema, nor how Kantara/SPDci integrations are configured or enabled. Synthesis passes should treat these as declared capabilities requiring corroboration from deeper technical sources before claiming full implementation detail.
