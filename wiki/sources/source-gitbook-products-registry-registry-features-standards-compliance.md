---
title: 'Source: Registry Standards Compliance'
type: source
slug: source-gitbook-products-registry-registry-features-standards-compliance
sources:
  - gitbook/products/registry/registry/features/standards-compliance.md
related:
  - concept-consent-management
tags:
  - registry
  - standards
  - interoperability
  - json-schema
  - json-ld
  - consent
  - spdci
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: medium
source_hash: 5cdfb455f5fccee3f4ec1ffe5415b1e85954335dc1eb2a50052bd499f529ef49
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/features/standards-compliance
---
## Origin

GitBook page at `gitbook/products/registry/registry/features/standards-compliance.md`, part of the OpenG2P Registry product documentation.

## Summary

The Base Registry is designed for interoperability with widely adopted standards across identity, data exchange, and registry events. It supports JSON Schema for structural validation and JSON-LD for semantic enrichment, making registry payloads machine-interpretable across heterogeneous systems. The platform integrates with consent standards (Kantara Consent Receipt) and event exchange standards (SPDci), positioning it for use within large-scale governmental identity and social protection ecosystems.

## Key claims

- The Base Registry supports JSON Schema for structural validation of registry payloads.
- The Base Registry supports JSON-LD for semantic meaning, enabling machine-interpretable payloads across systems.
- Integration with the Kantara Consent Receipt standard is supported for consent management.
- Integration with SPDci (Social Protection Data-exchange initiative) is supported for event exchange.
- These standards together enable the registry to operate within large-scale governmental identity and social protection ecosystems.

## Terminology introduced

- **JSON Schema** — used here for structural validation of registry data payloads.
- **JSON-LD** — used for adding semantic meaning to registry payloads, enabling cross-system machine interpretability.
- **Kantara Consent Receipt** — a consent standard the registry can integrate with.
- **SPDci** — Social Protection Data-exchange initiative; an event exchange standard the registry supports.

## Cross-references

- OpenG2P Base Registry
- Consent management module
- Social protection ecosystem integrations

## Notes for synthesis

The source is brief and high-level; no implementation details or configuration specifics are provided. It is unclear whether these standards are fully implemented, partially implemented, or aspirational. The synthesis pass should flag this ambiguity and set confidence accordingly when building entity pages for the registry. SPDci is referenced as an event exchange standard — verify whether this refers to the G2P Connect / DCI sync-search protocol used elsewhere in the codebase.
