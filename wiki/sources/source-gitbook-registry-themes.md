---
title: Registry Themes — Design
type: source
slug: source-gitbook-registry-themes
sources: [gitbook/products/registry/registry/design/registry-themes.md]
related: []
tags: [registry, themes, gen2, ui, configuration, design]
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook documentation page at `gitbook/products/registry/registry/design/registry-themes.md`, describing the theme management design for OpenG2P Registry Gen2.

## Summary

This document specifies the data model and API design for theme management in OpenG2P Registry Gen2. It introduces two new database tables (`registry_themes` and `registry_theme_values`) and extends the existing `g2p_registry_configuration` table with a theme reference. A new `/registry-theme` controller exposes five POST endpoints for listing, creating, deleting, and updating themes, while the existing `/registry-configuration` controller is extended to surface theme data. Factory-shipped themes are protected from deletion; only custom themes can be removed.

## Key claims

- Theme management is part of the Registry Gen2 design, spanning repositories `openg2p-registry-gen2-core` and `registry-gen2-apis`.
- The `g2p_registry_configuration` table gains a new `registry_theme_id` attribute linking configuration to a theme.
- `registry_themes` stores a unique mnemonic and an `is_factory_shipped` flag per theme; the primary key is UUID or Integer.
- `registry_theme_values` stores up to 10–12 named attributes per theme using an ENUM `attribute_name` column and a LONGTEXT `attribute_value` column.
- The ENUM of theme attributes covers: `primary_color_1`, `primary_color_2`, `secondary_color_1`, `secondary_color_2`, `secondary_color_3`, `neutral_color_1`, `neutral_color_2`, `font_family`, `font_url`, `dashboard_image`.
- All API endpoints use POST, not REST-style GET/PUT/DELETE.
- Factory-shipped themes cannot be deleted via `remove_theme`; only custom themes can.
- `update_theme_values` requires all 10 or 12 attributes to be submitted together in a single call.

## Terminology introduced

- **registry_themes** — new table storing theme definitions with a unique mnemonic and factory-shipped flag.
- **registry_theme_values** — new table storing the individual attribute values for a theme, keyed by `theme_id` and an ENUM `attribute_name`.
- **is_factory_shipped** — boolean flag distinguishing built-in (protected) themes from user-created custom themes.
- **theme_mnemonic** — a short unique string identifier for a theme (max 50 characters).
- **dashboard_image** — a theme attribute that sets the image displayed on the registry dashboard.

## Cross-references

- openg2p-registry-gen2-core (repository)
- registry-gen2-apis (repository)
- g2p_registry_configuration (existing model extended by this design)
- Registry Gen2 (product)

## Notes for synthesis

- The document uses `<mark style="color:$primary;">` annotations inline, indicating the source is raw GitBook markup with unresolved template variables — the colour expression `$primary` is a GitBook theme token, not a meaningful value for synthesis.
- The primary key type is listed as "UUID/Integer" without a definitive choice; the entity synthesis pass should treat this as unresolved and flag it.
- The document states "all 10/12 attributes together" for `update_theme_values`, leaving ambiguity about whether the canonical count is 10 or 12 — the ENUM list contains exactly 10 entries, suggesting 12 may be forward-looking or an error.
- No authentication or authorisation requirements are documented for any of the API endpoints.
