---
title: 'Registry Themes: Theme Management Design'
type: source
slug: source-gitbook-products-registry-registry-design-registry-themes
sources:
  - gitbook/products/registry/registry/design/registry-themes.md
related:
  - entity-openg2p-registry-gen2-core
tags:
  - registry
  - gen2
  - themes
  - design
  - ui
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 370314274e3b9943e002e9fa308bb575556050c2e846e861d17a09cad7f5b88b
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/registry-themes
---
## Origin

GitBook page at `gitbook/products/registry/registry/design/registry-themes.md`, part of the OpenG2P Registry Gen2 design documentation.

## Summary

This source describes the theme management design for OpenG2P Registry Gen2. It introduces two new database models — `registry_themes` and `registry_theme_values` — and extends the existing `g2p_registry_configuration` model with a `registry_theme_id` foreign reference. Themes are composed of up to ten named visual attributes (colours, fonts, a dashboard image) stored as key-value rows in `registry_theme_values`. The design distinguishes factory-shipped themes (protected from deletion) from custom themes (user-created, fully mutable). A new `/registry-theme` API controller provides CRUD operations over themes, while the existing `/registry-configuration` controller is extended to surface the active theme reference.

## Key claims

- Two repositories are in scope: `openg2p-registry-gen2-core` and `registry-gen2-apis`.
- `g2p_registry_configuration` gains a new `registry_theme_id` attribute linking it to a theme.
- `registry_themes` has columns: `theme_id` (UUID/Integer, PK), `theme_mnemonic` (String 50, NOT NULL UNIQUE), and `is_factory_shipped` (Boolean, NOT NULL).
- `registry_theme_values` stores individual attribute values per theme; `theme_id` is a non-unique index, enabling multiple rows per theme.
- The `attribute_name` column in `registry_theme_values` is an ENUM with ten defined values: `primary_color_1`, `primary_color_2`, `secondary_color_1`, `secondary_color_2`, `secondary_color_3`, `neutral_color_1`, `neutral_color_2`, `font_family`, `font_url`, `dashboard_image`.
- Factory-shipped themes cannot be deleted via the `remove_theme` API.
- All theme attribute values (10 or 12) must be updated together in a single `update_theme_values` call.
- All API methods on the new `/registry-theme` controller use POST.
- `get_all_themes` returns a list of all available themes; `create_theme` returns the new `theme_id`; `get_theme_values` returns all attribute rows for a given theme.

## Terminology introduced

- **registry_themes** — new model representing a named visual theme, identified by a mnemonic and a factory-shipped flag.
- **registry_theme_values** — new model storing the individual attribute key-value pairs for a theme.
- **theme_mnemonic** — unique string identifier for a theme within the registry.
- **is_factory_shipped** — boolean flag marking a theme as system-provided and undeletable.
- **factory-shipped theme** — a pre-installed theme that cannot be removed through the API.
- **dashboard_image** — one of the defined theme attributes, allowing a custom image for the registry dashboard.

## Cross-references

- OpenG2P Registry Gen2 Core (`openg2p-registry-gen2-core`) — primary repository implementing these models.
- Registry Gen2 APIs (`registry-gen2-apis`) — repository providing the API layer for theme management.
- Registry Configuration (`g2p_registry_configuration`) — existing model extended with the `registry_theme_id` attribute.

## Notes for synthesis

- The source mentions "10/12 attributes" in the `update_theme_values` description but only enumerates ten ENUM values; the discrepancy (10 vs 12) is unexplained and may indicate planned future additions or a documentation gap.
- All API methods use POST regardless of operation type (reads, creates, deletes), which is an unconventional REST pattern worth noting for the entity page covering the Gen2 API surface.
- No authentication, authorisation, or multi-tenancy constraints are described for theme management; the entity synthesis pass should flag this gap.
