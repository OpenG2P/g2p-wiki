---
title: Dynamic UI Rendering (Registry Feature)
type: source
slug: source-gitbook-products-registry-registry-features-dynamic-ui-rendering
sources:
  - gitbook/products/registry/registry/features/dynamic-ui-rendering.md
related:
  - concept-openg2p-stack
  - entity-farmer-registry
  - entity-openg2p-deployment
tags:
  - registry
  - ui
  - dynamic-forms
  - json-schema
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: cf0e13d6ba08c0a08208f8ae01a459e42ade8fb172bd51bc59e1665c9e281232
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/features/dynamic-ui-rendering
---
## Origin

GitBook page at `gitbook/products/registry/registry/features/dynamic-ui-rendering.md`, part of the OpenG2P Base Registry product documentation.

## Summary

The Base Registry ships a dynamic form rendering engine that reads the registry's JSON schema at runtime to generate UI forms, detail views, and table listings — eliminating the need for custom screens per registry deployment. Widget specifications and grouping rules are declared in the schema, including custom field types such as lookup widgets that automatically bind to enumerated-value APIs. Implementers can contribute new custom components that the renderer will recognise inside JSON Schema definitions. Regardless of domain customisation, all registry types share a standard hierarchical tab navigation with child registers, verification panels, version history, pending change alerts, and de-duplication screens, ensuring a consistent UX baseline.

## Key claims

- The Base Registry includes a dynamic form rendering engine that generates UI from the registry's JSON schema at runtime.
- Entry forms, detail views, and table listings are all rendered by the same schema-driven engine — no bespoke screens required per registry type.
- The schema supports grouping rules, widget specifications, and custom field types (e.g., lookup widgets linked to enumerated-value APIs).
- UI implementers can register new custom components that the renderer can use within JSON Schema definitions (extensible component model).
- All registry types — including domain-customised and extended variants — render with a consistent hierarchical tab navigation covering child registers, verification panels, version history panels, pending change alerts, and de-duplication screens.

## Terminology introduced

- **Dynamic form rendering engine** — the Base Registry subsystem that reads a JSON schema and generates appropriate UI at runtime.
- **Lookup widgets** — custom field type declared in the schema that binds automatically to a lookup API returning enumerated values from centralised metadata.
- **Extensible Component Model** — the mechanism allowing UI implementers to define new custom components for use inside JSON Schema definitions.
- **Hierarchical tab navigation** — the standard UI shell shared across all registry types, providing tabs for child registers, verification, version history, pending change alerts, and de-duplication.

## Cross-references

- Base Registry (the module this feature belongs to)
- JSON Schema (the declarative configuration driving the rendering engine)
- Centralised metadata / lookup APIs (the backing services for lookup widget enumeration)

## Notes for synthesis

The source is brief and contains no implementation detail beyond the feature description. No mention of the specific technology stack (e.g., React, Angular, or other frontend framework) behind the rendering engine. The claim that all domain-customised registers share the same tab navigation shell is architecturally significant — synthesis of entity pages for specific registry types (e.g., farmer registry, social registry) should cross-check whether that consistency claim holds or whether any variant deviates.
