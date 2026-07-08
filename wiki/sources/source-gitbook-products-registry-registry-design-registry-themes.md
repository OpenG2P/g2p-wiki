---
title: Registry Gen2 — Theme Management Design
type: source
slug: source-gitbook-products-registry-registry-design-registry-themes
sources:
  - gitbook/products/registry/registry/design/registry-themes.md
related:
  - entity-openg2p-staff-portal-ui
tags:
  - registry
  - gen2
  - themes
  - ui
  - configuration
  - design
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 370314274e3b9943e002e9fa308bb575556050c2e846e861d17a09cad7f5b88b
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/registry-themes
---
## Origin

GitBook page at `products/registry/registry/design/registry-themes.md` in the OpenG2P documentation repo, describing the Theme Management design for OpenG2P Registry Gen2.

## Summary

This design document specifies how visual theming is added to Registry Gen2. Two new database models are introduced — `registry_themes` (theme identity and a factory-shipped flag) and `registry_theme_values` (a key-value store for up to ten named colour, font, and image attributes per theme) — and the existing `g2p_registry_configuration` model gains a `registry_theme_id` foreign key. A new `/registry-theme` controller exposes five RPC-style POST endpoints for listing, creating, updating, and deleting themes. Factory-shipped themes are protected from deletion. The design spans two repositories: `openg2p-registry-gen2-core` (models) and `registry-gen2-apis` (controller).

## Key claims

- `registry_themes` stores a `theme_mnemonic` (unique, max 50 chars) and an `is_factory_shipped` boolean; the `remove_theme` endpoint refuses deletion when `is_factory_shipped` is true.
- `registry_theme_values` is a flat key-value table keyed by `theme_id` + `attribute_name` ENUM; all ten attributes must be supplied together on update (`update_theme_values` takes the full attribute list).
- The ten theme attribute names are: `primary_color_1`, `primary_color_2`, `secondary_color_1`, `secondary_color_2`, `secondary_color_3`, `neutral_color_1`, `neutral_color_2`, `font_family`, `font_url`, `dashboard_image` (document mentions "10/12 attributes" in the update endpoint description, suggesting the attribute set may expand).
- `g2p_registry_configuration` is extended with a `registry_theme_id` column linking a registry instance to its active theme.
- All `/registry-theme` endpoints follow the same RPC-style POST convention used elsewhere in the Registry Gen2 API surface.
- The existing `/registry-configuration` controller (`get_registry_configuration`, `update_registry_configuration`) is unchanged except that its response now includes the theme reference.

## Terminology introduced

- **factory-shipped** — a theme bundled with the product at ship time; cannot be deleted via the API, only custom themes can be removed.
- **theme\_mnemonic** — a short human-readable identifier for a theme (unique string, max 50 characters).
- **theme attribute** — one of the ten named visual properties (colours, font family, font URL, dashboard image) stored as a LONGTEXT value in `registry_theme_values`.

## Cross-references

- openg2p-registry-gen2-core (model changes)
- registry-gen2-apis (new `/registry-theme` controller)
- Registry Gen2 configuration system (`g2p_registry_configuration` model)
- Registry Gen2 Staff Portal UI (consumer of theme attributes for rendering)

## Notes for synthesis

- The document mentions "10/12 attributes" in the `update_theme_values` description but the ENUM only lists 10 entries; the discrepancy suggests the attribute set may have been partially updated in this doc — flag when synthesising the entity page for the UI or APIs module.
- No migration file is referenced; the synthesis pass should locate the actual Alembic migration in `openg2p-registry-gen2-core` to confirm column types and constraints.
- The design does not specify how the active theme is resolved at render time (is it per-registry-instance, per-tenant, or global?) — this is a gap worth tracking.
