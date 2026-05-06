---
title: G2PRegistryConfiguration — Registry Instance Configuration
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-configuration-g2pregistryconfiguration
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/registry-configuration/g2pregistryconfiguration.md
related:
  - entity-farmer-registry
  - entity-openg2p-registry-gen2-core
tags:
  - registry
  - configuration
  - data-model
  - branding
  - gen2
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 3747dc5d0d51327e38ed359b9927a8650b9d70c75ce05781b255100eb272685c
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/building-a-registry/concepts/registry-configuration/g2pregistryconfiguration
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/registry-configuration/g2pregistryconfiguration.md`, describing the `g2p_registry_configuration` model in the `openg2p-registry-gen2-core` repository.

## Summary

The `g2p_registry_configuration` table stores high-level identity and branding configuration for a Registry instance, primarily consumed by the Registry Staff Portal UI. Each record represents a single domain-specific registry operated by a government department or organisation (e.g., Farmer Registry for the Ministry of Agriculture). The table has three columns: a UUID primary key (`configuration_id`), a human-readable registry name (`registry_name`) displayed in the portal header, and a Base64-encoded logo image (`registry_logo`) representing the hosting department. A reference SQL script for populating this table for a Farmer Registry is provided in the `openg2p-registry-gen2-extensions` repository.

## Key claims

- `g2p_registry_configuration` is the table that defines the identity and branding of a Registry deployment.
- The table is defined in `openg2p-registry-core` within the `openg2p-registry-gen2-core` repository.
- `configuration_id` is a UUID primary key.
- `registry_name` is shown in the top header of the Registry Staff Portal.
- `registry_logo` is stored as a Base64-encoded image and displayed in the Registry Staff Portal UI.
- A reference implementation SQL script for a Farmer Registry is available in the `openg2p-registry-gen2-extensions` repository under `openg2p-registry-farmer-extension`.

## Terminology introduced

- **G2PRegistryConfiguration** — the ORM model (and backing table) that holds registry-level identity and branding metadata for a single Registry instance.
- **Registry instance** — a domain-specific registry deployment operated by a specific government department or organisation.
- **Registry Staff Portal** — the UI component that reads and displays registry name and logo from this configuration table.

## Cross-references

- `openg2p-registry-gen2-core` repository (`openg2p-registry-core` module) — where the model is defined.
- `openg2p-registry-gen2-extensions` repository (`openg2p-registry-farmer-extension` module) — provides reference SQL for populating the table.
- Registry Staff Portal — the UI surface that consumes this configuration for header branding.

## Notes for synthesis

- The source only documents three attributes; it is possible the table has additional columns not covered here.
- The relationship between a `g2p_registry_configuration` record and other registry tables (e.g., registrant, group) is not described — the cardinality (one configuration per deployment vs. multi-tenant) is implied but not stated explicitly.
- The reference SQL script is the closest thing to a canonical schema definition; the entity synthesis pass should prefer it over this prose description if there are discrepancies.
