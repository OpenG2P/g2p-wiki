---
title: Dynamic UI Rendering (Registry Feature)
type: source
slug: source-gitbook-products-registry-registry-features-dynamic-ui-rendering
sources:
  - gitbook/products/registry/registry/features/dynamic-ui-rendering.md
related: []
tags:
  - registry
  - ui
  - dynamic-forms
  - json-schema
  - frontend
created: 2026-05-01T00:00:00.000Z
updated: 2026-05-01T00:00:00.000Z
confidence: high
source_hash: cf0e13d6ba08c0a08208f8ae01a459e42ade8fb172bd51bc59e1665c9e281232
---
## Origin

GitBook documentation page at `gitbook/products/registry/registry/features/dynamic-ui-rendering.md`, part of the Base Registry product feature documentation.

## Summary

The Base Registry includes a dynamic form rendering engine that reads the registry's JSON schema at runtime and generates UI forms, detail views, and table listings without requiring custom screens per registry type. Schema definitions drive UI component selection, grouping rules, and widget specifications, including custom field types such as lookup widgets that automatically connect to lookup APIs for enumeration values. UI implementers can define new custom components usable within JSON Schema definitions. All domain registers — including customized and extended ones — render themselves through the same hierarchical tab navigation structure covering child registers, verification panels, version history panels, pending change alerts, and deduplication screens, ensuring consistent UX while permitting domain-specific customizations.

## Key claims

- The Base Registry has a dynamic form rendering engine driven by the registry's JSON schema.
- UI forms, detail views, and table listings are all generated at runtime from schema definitions — no custom screens are required per registry.
- Schema definitions include grouping rules and widget specifications.
- Custom field types (e.g., lookup widgets) can be declared in the schema and are automatically linked with lookup APIs that return enumeration values from centralised metadata.
- UI implementers may define new custom components for use inside JSON Schema definitions (extensible component model).
- All domain registers (customized and extended) use the same hierarchical tab navigation, covering child registers, verification panels, version history panels, pending change alerts, and deduplication screens.
- The rendering approach ensures consistent UX across all registry types while allowing domain-specific customisation.

## Terminology introduced

- **Dynamic form rendering engine** — runtime engine that reads a registry's JSON schema and generates UI components.
- **Lookup widget** — custom field type declared in schema that is auto-linked to a lookup API returning enumeration values from centralised metadata.
- **Extensible component model** — mechanism allowing UI implementers to define new custom components usable within JSON Schema definitions.
- **Hierarchical tab navigation** — the shared UI navigation structure used across all domain registers, covering child registers, verification panels, version history panels, pending change alerts, and deduplication screens.

## Cross-references

- Base Registry (the product this feature belongs to)
- JSON Schema (used as the schema definition format driving the rendering engine)
- Lookup APIs / centralised metadata (external data sources for lookup widget enumeration values)
- Deduplication screens (referenced as part of the standard tab navigation rendered for all domain registers)

## Notes for synthesis

- The source does not specify which JSON Schema version or dialect is used.
- No detail is given on how the lookup API integration is configured beyond "automatically linked."
- The extensible component model is described in broad terms with no API or registration contract documented here.
- The relationship between this dynamic renderer and any specific frontend framework (React, Vue, etc.) is not mentioned.
