---
title: "Dynamic UI Rendering in Base Registry"
type: source
slug: source-gitbook-dynamic-ui-rendering
sources: [gitbook/products/registry/registry/features/dynamic-ui-rendering.md]
related: []
tags: [registry, ui, dynamic-forms, json-schema, base-registry]
created: 2026-05-01
updated: 2026-05-01
confidence: medium
---

## Origin

GitBook documentation page at `gitbook/products/registry/registry/features/dynamic-ui-rendering.md`, part of the OpenG2P Registry product documentation.

## Summary

The Base Registry includes a dynamic form rendering engine that reads a registry's JSON schema at runtime to generate UI forms, detail views, and table listings — eliminating the need to build custom screens per registry. UI components interpret schema definitions, grouping rules, and widget specifications. Custom field types such as lookup widgets can be declared in the schema and are automatically linked to lookup APIs that return enumeration values from centralised metadata. UI implementers may extend the renderer by defining new custom components for use inside JSON Schema definitions. All domain registers, whether stock or customised, render using the same hierarchical tab navigation including child registers, verification panels, version history panels, pending change alerts, and de-duplication screens.

## Key claims

- The Base Registry has a dynamic form rendering engine that reads the registry's JSON schema to generate UI at runtime.
- UI forms, detail views, and table listings are all generated from schema definitions — no per-registry custom screens are required.
- Schema definitions include grouping rules and widget specifications that the renderer interprets.
- Lookup widgets are a supported custom field type; they are declared in the schema and automatically linked to lookup APIs returning enumeration values from centralised metadata.
- UI implementers can define new custom components that the renderer can use inside JSON Schema definitions (extensible component model).
- All domain registers (customised or extended) render using a consistent hierarchical tab navigation that includes: child registers, verification panels, version history panels, pending change alerts, and de-duplication screens.

## Terminology introduced

- **Dynamic form rendering engine** — runtime engine in Base Registry that generates UI from JSON schema definitions rather than hand-coded screens.
- **Lookup widget** — a custom field type declared in the JSON schema that is automatically linked to a lookup API returning enumeration values from centralised metadata.
- **Extensible Component Model** — capability allowing UI implementers to define new custom components for use inside JSON Schema definitions.
- **Hierarchical tab navigation** — the consistent navigation structure shared across all domain registers, encompassing child registers, verification panels, version history panels, pending change alerts, and de-duplication screens.

## Cross-references

- Base Registry (the product this feature belongs to)
- JSON Schema (the schema format driving UI generation)
- Centralised metadata / lookup APIs (external data source for enumeration values)
- Domain registers (customised and extended registries built on Base Registry)

## Notes for synthesis

- The source does not describe the specific JSON Schema dialect or version used, nor how widget specifications are structured within the schema. Future sources may clarify the schema contract.
- "Centralised metadata" for lookup APIs is mentioned without identifying the system that hosts it; synthesis should watch for a source that names this system.
- The source does not specify whether the extensible component model requires code deployment or is configurable at runtime — an ambiguity worth flagging in any entity page for the Base Registry.
