---
title: Registry Themes Design (Registry Gen2)
type: source
slug: source-gitbook-products-registry-registry-design-registry-themes
sources:
  - gitbook/products/registry/registry/design/registry-themes.md
related: []
tags:
  - registry
  - themes
  - design
  - gen2
  - ui
  - configuration
created: 2026-05-01T00:00:00.000Z
updated: 2026-05-01T00:00:00.000Z
confidence: high
source_hash: 370314274e3b9943e002e9fa308bb575556050c2e846e861d17a09cad7f5b88b
---
## Origin

GitBook page at `gitbook/products/registry/registry/design/registry-themes.md`, part of the OpenG2P Registry Gen2 design documentation.

## Summary

This source describes the theme management design for OpenG2P Registry Gen2. It introduces two new database models (`registry_themes` and `registry_theme_values`) and extends the existing `g2p_registry_configuration` model with a `registry_theme_id` foreign reference. Themes are identified by a mnemonic string and hold up to ten named visual attributes (colours, fonts, a dashboard image). A set of API endpoints under `/registry-theme` allows creation, retrieval, update, and deletion of custom themes; factory-shipped themes are protected from deletion. The design spans two repositories: `openg2p-registry-gen2-core` and `registry-gen2-apis`.

## Key claims

- The `g2p_registry_configuration` table gains a `registry_theme_id` attribute linking it to the new themes model.
- `registry_themes` stores one row per theme with a unique `theme_mnemonic` and an `is_factory_shipped` flag.
- `registry_theme_values` stores individual attribute values (colour, font, image) keyed by `theme_id` and an ENUM `attribute_name`.
- The ten defined theme attributes are: `primary_color_1`, `primary_color_2`, `secondary_color_1`, `secondary_color_2`, `secondary_color_3`, `neutral_color_1`, `neutral_color_2`, `font_family`, `font_url`, `dashboard_image`.
- The `/registry-theme` controller exposes five POST operations: `get_all_themes`, `create_theme`, `remove_theme`, `update_theme_values`, `get_theme_values`.
- `remove_theme` enforces that factory-shipped themes cannot be deleted.
- `update_theme_values` requires all theme attribute values to be submitted together (described as "all 10/12 attributes together").
- The existing `/registry-configuration` controller is extended with `get_registry_configuration` and `update_registry_configuration` POST endpoints that return the configuration object including the theme reference.

## Terminology introduced

- **registry_theme** — a named visual skin for a registry instance, consisting of a set of attribute values.
- **theme_mnemonic** — a unique string identifier for a theme (max 50 characters).
- **is_factory_shipped** — boolean flag marking themes bundled with the product; factory-shipped themes are immutable (cannot be deleted or replaced).
- **theme attribute** — one of the enumerated visual properties (colour slots, font family, font URL, dashboard image) stored as a key-value pair in `registry_theme_values`.

## Cross-references

- OpenG2P Registry Gen2 core module (`openg2p-registry-gen2-core`)
- Registry Gen2 APIs layer (`registry-gen2-apis`)
- Registry configuration model (`g2p_registry_configuration`)

## Notes for synthesis

- The source mentions "all 10/12 attributes together" for `update_theme_values` — only 10 attributes are listed in the ENUM; the "12" is unexplained and may indicate future attributes or a documentation error.
- Primary keys are typed as `UUID/Integer`, suggesting the concrete type is not yet decided or is environment-dependent.
- No authentication or authorisation details are specified for the theme endpoints.
- The document is a design spec, not a description of shipped code; confidence in actual implementation state should be verified against the repository.
