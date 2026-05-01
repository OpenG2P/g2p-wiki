---
title: Standards Compliance — Base Registry
type: source
slug: source-gitbook-standards-compliance
sources: [gitbook/products/registry/registry/features/standards-compliance.md]
related: []
tags: [registry, standards, interoperability, json-schema, json-ld, consent, spdci]
created: 2026-05-01
updated: 2026-05-01
confidence: medium
---

## Origin

GitBook documentation page at `gitbook/products/registry/registry/features/standards-compliance.md`, part of the OpenG2P Base Registry product documentation.

## Summary

The Base Registry is designed for interoperability with widely adopted standards. It uses JSON Schema for structural validation of registry payloads and JSON-LD for semantic annotation, making data machine-interpretable across heterogeneous systems. The registry supports consent standards such as the Kantara Consent Receipt and event exchange standards such as SPDCi, positioning it to interoperate within large-scale governmental identity and social protection ecosystems.

## Key claims

- The Base Registry supports JSON Schema for structural validation of payloads.
- The Base Registry supports JSON-LD for semantic meaning, enabling machine-interpretability across systems.
- Integration with the Kantara Consent Receipt standard is supported for consent management.
- Integration with the SPDCi event exchange standard is supported.
- These standards enable the registry to operate within governmental identity and social protection ecosystems.

## Terminology introduced

- **JSON Schema** — used for structural validation of registry payloads.
- **JSON-LD** — used to attach semantic meaning to registry data, making it machine-interpretable.
- **Kantara Consent Receipt** — a consent standard the registry can integrate with.
- **SPDCi** — a social protection data exchange event standard the registry supports.

## Cross-references

- Base Registry (the subject product)
- Social protection ecosystems and governmental identity platforms (implied integration targets)

## Notes for synthesis

The source is a single short paragraph with no implementation detail, configuration examples, or links to code. Claims about JSON Schema, JSON-LD, Kantara, and SPDCi support are stated without citing specific modules, endpoints, or configuration options — synthesis passes for entity pages should treat these as declared capabilities pending corroboration from repository sources. "SPDci" in the source appears to be a capitalisation variant of "SPDCi"; standardise on SPDCi in synthesis.
