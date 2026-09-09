---
title: Registry Themes — Gen2 Theme Management Design
type: source
slug: source-gitbook-products-registry-registry-design-registry-themes
sources:
  - gitbook/products/registry/registry/design/registry-themes.md
related: []
tags:
  - registry
  - theming
  - design
  - gen2
  - configuration
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 8e4f3344e81b2b8aed40622b9fa84c20bb2488aad3396b960ef01a352ee409a1
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/registry-themes
---
## Origin

GitBook design document at `gitbook/products/registry/registry/design/registry-themes.md`, covering the Gen2 theme management feature for the OpenG2P Registry.

## Summary

This document specifies the data model and API surface for registry theme management introduced in Registry Gen2. Two new tables (`registry_themes` and `registry_theme_values`) store named themes and their attribute values (colours, fonts, dashboard image); an existing configuration table gains a foreign-key reference to the active theme. A new `/registry-theme` controller exposes CRUD operations for themes, while the existing `/registry-configuration` controller is extended to return and update the theme reference. Factory-shipped themes are protected from deletion; custom themes can be created, updated, and removed freely.

## Key claims

- `g2p_registry_configuration` gains a `registry_theme_id` attribute linking it to the active theme.
- `registry_themes` stores a unique mnemonic and a boolean `is_factory_shipped` flag per theme.
- `registry_theme_values` stores up to 10+ named attributes per theme via an ENUM column (`attribute_name`), with values as LONGTEXT — supporting colours, font family, font URL, and a dashboard image.
- Theme attribute ENUM has 10 defined values: `primary_color_1`, `primary_color_2`, `secondary_color_1/2/3`, `neutral_color_1/2`, `font_family`, `font_url`, `dashboard_image`.
- All API endpoints (both existing and new) use POST, consistent with the registry's RPC-style surface.
- Factory-shipped themes cannot be deleted via `remove_theme`; custom themes can.
- `update_theme_values` expects all 10/12 attributes together — no partial patch.
- Affected repositories are `registry-platform/core/openg2p-registry-core` and `registry-gen2-apis`.

## Terminology introduced

- **registry theme** — a named visual skin for the registry UI, identified by a mnemonic and composed of a fixed set of attribute values.
- **factory-shipped theme** — a theme bundled with the product that cannot be deleted by operators.
- **theme mnemonic** — a short unique string identifier for a theme (max 50 chars).
- **theme attribute** — one of a fixed ENUM of visual properties (colours, fonts, dashboard image) that together define a theme's appearance.

## Cross-references

- OpenG2P Registry (core module) — `registry-platform/core/openg2p-registry-core`
- Registry Gen2 APIs — `registry-gen2-apis`
- Registry configuration controller — existing `/registry-configuration` endpoint extended by this design

## Notes for synthesis

- The document uses `UUID/Integer` as the PK type without resolving which is actually used — a synthesis pass should check the migration files in `openg2p-registry-core` to confirm.
- The comment "all 10/12 attributes together" on `update_theme_values` is ambiguous — the ENUM lists exactly 10 values, but "12" is mentioned without explanation; worth flagging as a potential gap or future extension.
- No authentication or permission details are specified for the new `/registry-theme` endpoints; entity synthesis should cross-check against the registry's IAM permission pattern.
- This is a design doc (not a merged implementation record); confidence that it reflects shipped behaviour depends on corroborating migration files or OpenAPI specs.
