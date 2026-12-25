---
title: 'Key Components: Registry Add-ons in PBMS'
type: source
slug: source-gitbook-pbms-developer-zone-tech-guides-registry-addons-key-components
sources:
  - gitbook/pbms/developer-zone/tech-guides/registry-addons/key-components.md
related:
  - entity-pbms
tags:
  - pbms
  - registry
  - odoo
  - addon
  - developer-guide
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: e03e929a385d426f9a0daf491f96294b7b6345d9867178ac06afaaadc36d3177
source_urls:
  - https://docs.openg2p.org/products/pbms/developer-zone/tech-guides/registry-addons/key-components
---
## Origin

GitBook page at `gitbook/pbms/developer-zone/tech-guides/registry-addons/key-components.md`, part of the PBMS developer zone tech guides for registry addons.

## Summary

This source documents the two Odoo addon modules that together form the registry framework within PBMS: `g2p_registry_addon` (the core registry module) and `g2p_registry_type_addon` (the registry type/variant module). Both follow standard Odoo addon structure with manifest, models, views, security, and static asset directories. The core addon provides registrant ORM models, UI scaffolding, and access control, all inheriting from a base `g2p.registry` ORM, with access groups sourced from the parent `g2p_pbms` module. The type addon is intentionally minimal — it only stores model names and their target registry names to pre-register registry types with PBMS before the core addon's UI and model enhancements load.

## Key claims

- The repository contains two relevant sub-directories: `g2p_registry_addon` and `g2p_registry_type_addon`, both under [`odoo/extensions/`](https://github.com/OpenG2P/pbms/tree/develop/odoo/extensions/) in the PBMS repo.
- `g2p_registry_addon` declares a dependency on `g2p_pbms` and other modules via its `__manifest__.py`.
- All core registry ORM models inherit from a base `g2p.registry` ORM class.
- Security access groups for the registry addon must reference the main PBMS module (`g2p_pbms.<group_name>`), not define their own.
- `g2p_registry_type_addon` exists to front-load PBMS UI with registry type data before the core addon's enhancements are applied.
- The type addon's models are standalone and minimal — they only store model names and their target registry names.
- Security rules in `g2p_registry_type_addon` are generally not needed.

## Terminology introduced

- `g2p_registry_addon` — the core Odoo addon providing the baseline registry framework within PBMS.
- `g2p_registry_type_addon` — a minimal Odoo addon that registers registry "types" or variants with PBMS ahead of the core addon loading.
- `g2p.registry` — the base ORM model from which all core registry models inherit.
- Registry type — a variant or category of registry that is pre-declared to PBMS to enable UI front-loading.

## Cross-references

- PBMS (Program and Beneficiary Management System) — the parent Odoo application that both addons depend on.
- `g2p_pbms` Odoo module — the main PBMS module whose access groups the registry addon must reference.
- Odoo addon structure — the architectural convention (manifest, models, views, security, static, data) that both modules follow.

## Notes for synthesis

- The source does not specify which version of Odoo or PBMS these addons target; version context would be useful for entity pages.
- The distinction between `g2p_registry_type_addon` (pre-registration of types) and `g2p_registry_addon` (actual registry implementation) reflects a load-order dependency — the type addon must be present first so PBMS can render the correct UI before the full registry addon initialises. This architectural rationale is worth capturing in an entity page.
- No API surface or database schema is described; this is purely a structural/developer guide.
