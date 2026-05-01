---
title: "G2PRegistryConfiguration — Registry Instance Configuration Table"
type: source
slug: source-gitbook-g2pregistryconfiguration
sources:
  - gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/registry-configuration/g2pregistryconfiguration.md
related: []
tags:
  - registry
  - configuration
  - database
  - branding
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/registry-configuration/g2pregistryconfiguration.md`, documenting the `g2p_registry_configuration` database table in the `openg2p-registry-gen2-core` repository.

## Summary

The `g2p_registry_configuration` table stores high-level identity and branding configuration for a Registry instance. Each record represents a domain-specific registry operated by a government department or organisation (e.g. Farmer Registry, Household Registry, Vehicle Registry). The table contains three columns: a UUID primary key, a human-readable registry name, and a Base64-encoded logo image. This metadata is consumed exclusively by the Registry Staff Portal to populate the top header and visual branding of the UI.

## Key claims

- The `g2p_registry_configuration` table is defined in `openg2p-registry-gen2-core` at `openg2p-registry-core/src/openg2p_registry_core/models/g2p_registry_configuration.py`.
- `configuration_id` is a UUID that serves as the table's primary key.
- `registry_name` holds the official name of the registry and its hosting organisation, displayed in the top header of the Registry Staff Portal.
- `registry_logo` stores the department/organisation logo as a Base64-encoded image, rendered in the Registry Staff Portal UI.
- A reference implementation of the SQL insert script for a Farmer Registry is available in `openg2p-registry-gen2-extensions` at `openg2p-registry-farmer-extension/src/openg2p_registry_farmer_extension/db_scripts/registry-configurations/g2p_registry_configuration.sql`.

## Terminology introduced

- **Registry instance** — a single deployment of the OpenG2P Registry platform configured to represent one domain-specific registry (e.g. Farmer Registry, Vehicle Registry).
- **Registry Staff Portal** — the user-facing web interface for registry administrators; consumes `g2p_registry_configuration` for branding and identity display.
- `g2p_registry_configuration` — the database table (and corresponding model) that stores per-instance branding metadata.

## Cross-references

- OpenG2P Registry (gen2 core) — `openg2p-registry-gen2-core` repository, specifically `openg2p-registry-core`.
- OpenG2P Registry gen2 extensions — `openg2p-registry-gen2-extensions` repository, specifically `openg2p-registry-farmer-extension`.
- Registry Staff Portal — the UI surface that reads this configuration table.
- Reference Farmer Registry — an example registry instance whose SQL seed data is provided in the extensions repo.

## Notes for synthesis

- The table schema is minimal (three columns); entity pages for the Registry core should note this as the branding/metadata surface rather than a functional data table.
- No multi-tenancy semantics are described — it is unclear whether a single deployment can hold multiple `g2p_registry_configuration` rows or whether one row per deployment is the intended model.
- The source links to GitHub at the `develop` branch, not a pinned SHA; the entity synthesis pass should locate a pinned commit reference if available.
