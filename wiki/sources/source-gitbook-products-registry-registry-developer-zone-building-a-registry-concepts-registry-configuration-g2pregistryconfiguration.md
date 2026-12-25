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
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 255ced7e4a4326b81c5e66ca2d1c6900966f398db523a675dc17c236ec1f1a56
source_urls:
  - https://docs.openg2p.org/products/registry/registry/developer-zone/building-a-registry/concepts/registry-configuration/g2pregistryconfiguration
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/registry-configuration/g2pregistryconfiguration.md`, documenting the `g2p_registry_configuration` model in the `openg2p-registry-core` package.

## Summary

The `g2p_registry_configuration` table holds the identity and branding configuration for a single Registry instance, consumed primarily by the Registry Staff Portal UI. Each record represents one deployed registry scoped to a particular government department or domain (e.g., Farmer Registry, Household Registry, Vehicle Registry). The table is intentionally narrow — only three columns — because its sole purpose is display-layer metadata: a unique ID, a human-readable name shown in the portal header, and a Base64-encoded logo image. A reference SQL script for seeding this table in the Farmer Registry extension is published alongside the core model.

## Key claims

- `g2p_registry_configuration` is a table in the `openg2p-registry-core` model layer that stores registry-level identity metadata.
- The table has three attributes: `configuration_id` (UUID primary key), `registry_name` (official name of the registry and hosting organisation), and `registry_logo` (Base64-encoded logo image).
- `registry_name` is displayed in the **top header** of the Registry Staff Portal.
- `registry_logo` is displayed in the Registry Staff Portal UI as the branding logo.
- A registry instance is domain-scoped: one instance per registry type (e.g., Farmer Registry – Ministry of Agriculture).
- A reference implementation SQL script for `g2p_registry_configuration` is provided in the `farmer-registry` repository under `farmer-extension/src/openg2p_registry_farmer_extension/db_scripts/registry-configurations/`.

## Terminology introduced

- **Registry instance** — a single deployed registry scoped to a domain/department (e.g., Farmer Registry operated by the Ministry of Agriculture).
- **registry_name** — the official display name of a registry instance, shown in the Staff Portal header.
- **registry_logo** — a Base64-encoded image representing the hosting organisation's logo, shown in the Staff Portal UI.
- **g2p_registry_configuration** — the core table storing registry-level branding and identity config.

## Cross-references

- Registry Staff Portal (the primary consumer of this configuration table)
- openg2p-registry-core (the package where the model is defined)
- Farmer Registry (provides a reference implementation SQL seed script)
- Ministry of Agriculture / Ministry of Social Welfare / Transport Department (cited as example registry operators)

## Notes for synthesis

- The table is intentionally minimal (3 columns). Entity synthesis should not infer additional config fields exist — this table is solely for branding/identity, not operational configuration.
- The source does not describe how multiple registry configurations are handled if more than one exists in the table; it implies a one-to-one relationship between a deployment and a configuration record, but this is not stated explicitly.
- The Base64 logo storage approach (column, not object storage) is a design choice worth capturing in any entity or concept page covering the Registry data model — it may have size implications.

## Links in the source

- [g2p_registry_configuration](https://github.com/OpenG2P/registry-platform/blob/develop/core/openg2p-registry-core/src/openg2p_registry_core/models/g2p_registry_configuration.py)
- [here](https://github.com/OpenG2P/farmer-registry/blob/develop/farmer-extension/src/openg2p_registry_farmer_extension/db_scripts/registry-configurations/g2p_registry_configuration.sql)
