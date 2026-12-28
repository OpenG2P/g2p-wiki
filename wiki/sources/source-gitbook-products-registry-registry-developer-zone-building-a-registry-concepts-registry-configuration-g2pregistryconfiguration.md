---
title: G2PRegistryConfiguration — Registry Instance Configuration Table
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-configuration-g2pregistryconfiguration
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/registry-configuration/g2pregistryconfiguration.md
related: []
tags:
  - registry
  - configuration
  - data-model
  - branding
  - staff-portal
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: 37c8fe0edfa698db6f906b01b5a8ed7faccc8f3d59451c4c68d898d37e50afd3
source_urls:
  - >-
    https://docs.openg2p.org/products/registry/registry/developer-zone/building-a-registry/concepts/registry-configuration/g2pregistryconfiguration
---
## Origin

GitBook page at `products/registry/registry/developer-zone/building-a-registry/concepts/registry-configuration/g2pregistryconfiguration.md` in the OpenG2P documentation repo, describing the `g2p_registry_configuration` table in the `openg2p-registry-core` module.

## Summary

The `g2p_registry_configuration` table stores high-level identity and branding configuration for a single Registry instance — things like its name, logo, favicon, theme, and language. A registry instance represents a domain-specific registry operated by a government department (e.g., Farmer Registry under the Ministry of Agriculture). The stored metadata is consumed primarily by the Registry Staff Portal to render the correct branding in its UI. Each row is keyed by a UUID (`configuration_id`). A reference SQL implementation is available in the `farmer-registry` repo for a Farmer Registry deployment.

## Key claims

- The `g2p_registry_configuration` table is the single store for registry-level identity and branding configuration.
- `configuration_id` is a UUID primary key.
- `registry_name` appears in the top header of the Registry Staff Portal; a typical value includes both the registry name and the owning organisation (e.g., "Farmer Registry – Ministry of Agriculture").
- `registry_logo` and `registry_favicon` are stored as Base64-encoded images, not as file references.
- `registry_theme_id` links to a Registry theme (documented separately under Design > Registry themes).
- `registry_language_id` links to a dynamic language configuration (documented separately under Design > Dynamic languages).
- The primary consumer of this configuration is the Registry Staff Portal UI.
- A reference SQL implementation for a Farmer Registry is available in `github.com/OpenG2P/farmer-registry` under `farmer-extension/src/.../meta_data/registry-configurations/g2p_registry_configuration.sql`.

## Terminology introduced

- **Registry instance** — a domain-specific deployment of the Registry platform operated by a specific government department or organisation.
- **g2p_registry_configuration** — the table (and corresponding model class `G2PRegistryConfiguration`) that holds high-level identity and branding settings for one registry instance.
- **registry_theme_id** — foreign key reference to the registry's active UI theme.
- **registry_language_id** — foreign key reference to the registry's active language setting.

## Cross-references

- Registry Staff Portal (the UI that consumes this configuration for header/branding display)
- Registry themes (linked from `registry_theme_id` — described in the Design section)
- Dynamic languages (linked from `registry_language_id` — described in the Design section)
- `openg2p-registry-core` module (source of the `G2PRegistryConfiguration` model)
- Farmer Registry reference implementation (`github.com/OpenG2P/farmer-registry`)

## Notes for synthesis

- The table schema is fully documented inline in this page (all six columns); no migration file is cited. The entity synthesis pass should note these columns without enumerating them in a data-model table, since the GitBook page itself is the primary spec reference.
- Base64 storage for images (logo and favicon) is a non-obvious design choice — the entity page should call this out as it has practical implications for database row size.
- The page does not describe multi-tenancy behaviour: it is unclear whether a single database instance holds one or many `g2p_registry_configuration` rows, or whether each registry deployment has exactly one row. This is worth flagging as a gap.

## Links in the source

- [g2p_registry_configuration](https://github.com/OpenG2P/registry-platform/blob/develop/core/openg2p-registry-core/src/openg2p_registry_core/models/g2p_registry_configuration.py)
- [here](https://github.com/OpenG2P/farmer-registry/blob/develop/farmer-extension/src/openg2p_registry_farmer_extension/meta_data/registry-configurations/g2p_registry_configuration.sql)
