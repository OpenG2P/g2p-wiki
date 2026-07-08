---
title: G2PRegistryConfiguration — Registry Instance Configuration Table
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-configuration-g2pregistryconfiguration
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/registry-configuration/g2pregistryconfiguration.md
related:
  - entity-farmer-registry
  - entity-openg2p-deployment
  - entity-openg2p-staff-portal-ui
tags:
  - registry
  - configuration
  - data-model
  - staff-portal
  - branding
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 3747dc5d0d51327e38ed359b9927a8650b9d70c75ce05781b255100eb272685c
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/building-a-registry/concepts/registry-configuration/g2pregistryconfiguration
---
## Origin

GitBook page at `products/registry/registry/developer-zone/building-a-registry/concepts/registry-configuration/g2pregistryconfiguration.md`, documenting the `g2p_registry_configuration` table in the `openg2p-registry-gen2-core` repository.

## Summary

The `g2p_registry_configuration` table stores the identity and branding configuration for a single Registry instance. Each record identifies a domain-specific registry operated by a government department (e.g., Farmer Registry for the Ministry of Agriculture), carrying a UUID primary key, an official registry name, and a Base64-encoded logo image. The table has exactly three attributes and exists primarily to drive the display of registry-level metadata in the Registry Staff Portal UI — specifically the top header and logo. A reference SQL script for populating this table is available in the `openg2p-registry-farmer-extension` repository.

## Key claims

- The `g2p_registry_configuration` table holds the high-level identity and branding configuration for a Registry instance.
- A registry instance represents a domain-specific registry operated by a government department or organisation.
- The table has three columns: `configuration_id` (UUID primary key), `registry_name` (official name of the registry and hosting organisation), and `registry_logo` (Base64-encoded image of the department/organisation logo).
- `registry_name` is displayed in the top header of the Registry Staff Portal.
- `registry_logo` is displayed in the Registry Staff Portal UI.
- The model is defined in `openg2p-registry-core/src/openg2p_registry_core/models/g2p_registry_configuration.py` within the `openg2p-registry-gen2-core` repo.
- A reference SQL seed script for a Farmer Registry is provided in the `openg2p-registry-farmer-extension` extension repo.

## Terminology introduced

- **Registry instance** — a single deployed registry scoped to a particular domain and operated by a specific government department or organisation.
- **g2p_registry_configuration** — the table (and corresponding model) that stores per-instance identity and branding metadata.

## Cross-references

- Registry Staff Portal (the UI that consumes this configuration for header and logo display)
- openg2p-registry-gen2-core (repository where the model is defined)
- openg2p-registry-farmer-extension (provides a reference SQL seed for this table for the Farmer Registry use case)

## Notes for synthesis

- The table is intentionally minimal (three columns only), suggesting registry-level configuration is kept deliberately thin; deeper per-registry configuration likely lives elsewhere.
- The use of Base64 for the logo is worth noting as a design choice — it embeds the image directly in the database rather than referencing an object-store URL.
- No multi-tenant or multi-instance semantics are described; it is unclear whether one deployment holds one or many `g2p_registry_configuration` rows.
