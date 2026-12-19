---
title: PBMS Country Implementation Guide
type: source
slug: source-gitbook-pbms-developer-zone-tech-guides-country-implementation-guide
sources:
  - gitbook/pbms/developer-zone/tech-guides/country-implementation-guide.md
related: []
tags:
  - pbms
  - country-implementation
  - registry
  - connectors
  - deployment
  - developer-guide
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: abe837063eb70c94dd6d95cae59c3ef8fcc5962706f43f2939f79f766dc8836f
source_urls:
  - >-
    https://docs.openg2p.org/latest/pbms/developer-zone/tech-guides/country-implementation-guide
---
## Origin

GitBook page at `pbms/developer-zone/tech-guides/country-implementation-guide.md` in the OpenG2P documentation repository — the top-level spine guide for building a country-specific PBMS deployment.

## Summary

The guide describes the end-to-end process for taking the generic PBMS platform and wiring it to a country's own registry, branding, and deployment. PBMS is split into two repos: `pbms` (the platform, never modified) and `pbms-connectors` (the registry layer, forked per country). A country implementation is defined by a new `target_registry` string that threads through Odoo model definitions, Python adapter classes, Helm chart values, and connector configuration. The guide presents a seven-step sequence — exposing the register, adding the Odoo add-on, adding the Python registry adapter, defining summary views, optionally extending the theme, building Docker images, and installing and configuring the Helm chart — with an end-to-end checklist tying every artefact to its location in `pbms-connectors`.

## Key claims

- `pbms` (platform) is never modified by a country implementation; all country-specific code lives in a fork of `pbms-connectors`.
- Three registers ship out of the box: `farmer`, `household`, and `disability`; a new register type follows the same pattern.
- PBMS reads from three data stores: the PBMS core DB (Odoo), the source registries, and the Bg-task DB (beneficiary lists and computed summaries).
- The `target_registry` string is the single thread binding Odoo model, Python adapter, connector, and Helm chart together; selecting it on a rule in Odoo drives `RegistryFactory.get_registry_class()` to the correct Python classes.
- Two connector modes exist: `db` (direct SQL against a registry table or view) and `dci` (DCI sync search via the registry's Partner API). The connector must be fixed before programs begin building beneficiary lists — different connectors store different registrant IDs.
- The Odoo model's field names must match the register's column names exactly, because registry adapters evaluate eligibility/entitlement/priority domains against those columns.
- `test/test_register_config.py` enforces consistency across enums, `registers.py`, and the Helm chart values; CI fails if they disagree.
- For a `dci` register, partner signature validation and consent enforcement must be turned off on the registry side.
- pbms-connectors builds three thin Docker images (`openg2p-pbms-odoo`, `openg2p-pbms-celery`, `openg2p-pbms-staff-api`) on top of pbms base images, with the pbms version pinned in each Dockerfile.
- CI builds and publishes images and the chart on every push to `develop` in a fork.

## Terminology introduced

- **`pbms`** — the platform repo (Odoo core, background tasks, APIs, base images, `openg2p-pbms-platform` Helm chart); not modified by country implementations.
- **`pbms-connectors`** — the registry-layer repo (Odoo add-ons, theme extension, registry adapters, images, `openg2p-pbms` Helm chart); forked per country.
- **`target_registry`** — the string key that identifies a register type end-to-end, from Odoo rule definitions through Python adapter dispatch to Helm chart configuration.
- **Registry add-on** — an Odoo module in pbms-connectors that defines a concrete `g2p.register.<types>` model inheriting `g2p.registry`.
- **Registry adapter** — the Python extension (`extensions/registry-adapters`) that runs eligibility, entitlement, search, and summary computations against a register over its connector.
- **`db` connector** — connector mode that reads a register by querying a table or view in a PostgreSQL database; requires an `internal_record_id` primary column.
- **`dci` connector** — connector mode that reads a register via DCI sync search over the registry's Partner API.
- **`REGISTERS`** — the dict in `registers.py` mapping each `target_registry` type to its `(DB, DCI)` adapter pair; consumed by `RegistryFactory`.
- **`RegistryFactory`** — the factory class that resolves a `target_registry` string to its concrete adapter class via `get_registry_class()`.
- **`MODEL_MAPPING`** — dict in `g2p_registry_type_addon` mapping `target_registry` string to Odoo model name.
- **`G2PRegistryType`** — enum appearing in both the Odoo add-on and the registry-adapters extension; values must match.
- **Summary views** — computed aggregate summaries per register type (eligibility and entitlement flavours), stored in the Bg-task DB.
- **`<Type>Summaries`** mixin — shared computation class in `computations/_summary.py` used by both DB and DCI adapter classes of a register type.
- **`pbms_theme_extension`** — the Odoo module for country-specific branding (login page, favicon, logo, fonts, `res.company`/`res.users` overrides).
- **Bg-task DB** — the background-task database that holds beneficiary lists and computed summaries.

## Cross-references

- PBMS platform (`pbms` repo)
- PBMS connectors (`pbms-connectors` repo)
- Registry Database Contract sub-guide
- Registry Add-ons sub-guide (`g2p_registry_addon` Odoo module)
- Registry Connectors sub-guide (DCI sync search, `extensions/registry-adapters`)
- Summary Views sub-guide (eligibility and entitlement summary views)
- Theme Extension sub-guide (`pbms_theme_extension`)
- Odoo (as the PBMS core platform)
- DCI sync search protocol
- `openg2p-pbms` Helm chart
- `openg2p-pbms-platform` Helm chart

## Notes for synthesis

- The guide is written from the perspective of a developer forking `pbms-connectors`; entity pages for `pbms` and `pbms-connectors` should capture this fork-not-modify pattern prominently.
- The `target_registry` string is a cross-cutting key that the entity pages for the Odoo add-on, the registry adapters, and the Helm chart should each reference — a concept page may be warranted.
- The two-connector-mode design (`db` vs `dci`) has a critical operational constraint (IDs differ by connector) that belongs in the entity page for the registry-adapters extension and any playbook covering PBMS deployment.
- The guide references four sub-guides by relative path; those sub-guides should each have their own source pages for full traceability.
- The end-to-end checklist table is authoritative for which artefact lives in which directory of `pbms-connectors`; entity synthesis should use it to map module locations.
