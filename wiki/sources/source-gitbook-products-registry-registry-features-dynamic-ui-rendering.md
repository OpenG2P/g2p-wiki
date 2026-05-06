---
title: Dynamic UI Rendering — Registry Feature
type: source
slug: source-gitbook-products-registry-registry-features-dynamic-ui-rendering
sources:
  - gitbook/products/registry/registry/features/dynamic-ui-rendering.md
related: []
tags:
  - registry
  - dynamic-ui
  - json-schema
  - forms
  - rendering
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: cf0e13d6ba08c0a08208f8ae01a459e42ade8fb172bd51bc59e1665c9e281232
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/features/dynamic-ui-rendering
---
## Origin

GitBook page at `gitbook/products/registry/registry/features/dynamic-ui-rendering.md` in the OpenG2P documentation repository.

## Summary

The Base Registry includes a dynamic form rendering engine that generates UI forms at runtime by reading the registry's JSON schema, rather than requiring custom screens per registry. UI components interpret schema definitions, grouping rules, and widget specifications to render entry forms, detail views, and table listings. Custom field types — such as lookup widgets linked to centralised metadata APIs — can be declared directly in the schema. Implementers can also define new custom components for use inside JSON Schema definitions. Extended domain registers render themselves through the same hierarchical tab navigation, including child registers, verification panels, version history panels, pending change alerts, and de-duplication screens, ensuring a consistent UX across all registry types while permitting domain-specific customisations.

## Key claims

- The Base Registry ships a dynamic form rendering engine that reads the registry's JSON schema and generates UI forms at runtime.
- No custom screens need to be built per registry; a single renderer interprets schema definitions, grouping rules, and widget specifications.
- Custom field types (e.g. lookup widgets) can be declared in the schema and automatically linked to lookup APIs returning enumeration values from centralised metadata.
- UI implementers may define new custom components that the renderer can consume inside JSON Schema definitions.
- All domain registers (customised or extended) use the same hierarchical tab navigation for child registers, verification panels, version history panels, pending change alerts, and de-duplication screens.
- This shared rendering approach guarantees a consistent user experience across all registry types while still permitting domain-specific customisations.

## Terminology introduced

- **Dynamic form rendering engine** — a runtime component in the Base Registry that generates UI forms from JSON schema definitions rather than from hand-coded screens.
- **Lookup widget** — a custom field type declared in the schema that binds automatically to a lookup API returning enumeration values from centralised metadata.
- **Extensible Component Model** — the pattern by which UI implementers can define new custom components for use inside JSON Schema definitions.
- **Hierarchical tab navigation** — the shared navigation structure (child registers, verification panels, version history panels, pending change alerts, de-duplication screens) rendered uniformly across all domain registers.

## Cross-references

- Base Registry (the module that contains this rendering engine)
- JSON schema (the configuration artefact driving form generation)
- Lookup APIs / centralised metadata (external endpoints supplying enumeration values for lookup widgets)
- Domain registers / customised registries (consumers of the shared rendering framework)

## Notes for synthesis

- The source does not specify which JSON Schema version or any schema validation library is in use; this detail may be in adjacent technical documentation.
- The claim that "UI implementers may define new custom components" is stated without describing the extension mechanism, API, or registration process — a gap for deeper technical synthesis.
- No mention of accessibility, internationalisation, or mobile rendering constraints.
