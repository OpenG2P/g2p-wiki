---
title: PBMS Registry Addons — Key Components
type: source
slug: source-gitbook-pbms-developer-zone-tech-guides-registry-addons-key-components
sources:
  - gitbook/pbms/developer-zone/tech-guides/registry-addons/key-components.md
related: []
tags:
  - pbms
  - registry
  - odoo
  - addon
  - developer-guide
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: 9a134a95d40c47f350ffa725c775548e4d7dababc729a6c70ac12c037afb0ea0
source_urls:
  - >-
    https://docs.openg2p.org/products/pbms/developer-zone/tech-guides/registry-addons/key-components
---
## Origin

GitBook documentation page at `pbms/developer-zone/tech-guides/registry-addons/key-components.md`, part of the OpenG2P PBMS developer zone tech guides. Source repository referenced: `github.com/OpenG2P/pbms-connectors`, path `odoo/`.

## Summary

This page documents two Odoo addon modules within the `pbms-connectors` repository that together form the registry extension layer for PBMS. The first, `g2p_registry_addon`, is the core registry framework providing ORM models, XML views, security rules, and static UI assets; it declares a dependency on `g2p_pbms` and is the foundation for all registrant data handling. The second, `g2p_registry_type_addon`, is a lightweight companion that pre-registers registry type metadata with PBMS so the UI can be front-loaded with registry type information before the full core addon is activated. Both modules follow standard Odoo addon structure (`__manifest__.py`, `models/`, `views/`, `security/`, `static/`).

## Key claims

- `g2p_registry_addon` resides at [`odoo/g2p_registry_addon`](https://github.com/OpenG2P/pbms-connectors/tree/develop/odoo/g2p_registry_addon) in `pbms-connectors` and provides the baseline registry framework including registrant ORM models, list/form/search views, and access control rules.
- All core registry ORM models inherit from a base `g2p.registry` ORM class.
- Security access groups in `g2p_registry_addon` must reference groups defined in the main PBMS module using the pattern `g2p_pbms.<group_name>`.
- `g2p_registry_addon` declares a manifest dependency on `g2p_pbms` and other modules.
- `g2p_registry_type_addon` resides at [`odoo/g2p_registry_type_addon`](https://github.com/OpenG2P/pbms-connectors/tree/develop/odoo/g2p_registry_type_addon) and stores only minimal ORM models mapping model names to their target registry names.
- `g2p_registry_type_addon` exists specifically to allow PBMS to pre-load registry type data in the UI before the core registry addon performs its full model and UI enhancements.
- The `static/` directory in `g2p_registry_type_addon` generally contains only an icon in the `/description` folder; JS/CSS is typically not needed.
- Both addons may include an optional `data/` directory for seed data such as default ID type entries or registry tags.

## Terminology introduced

- **`g2p_registry_addon`** — the core Odoo addon module providing the registry framework within PBMS.
- **`g2p_registry_type_addon`** — a lightweight Odoo addon that registers registry type metadata with PBMS ahead of the core addon's model and view loading.
- **Registry type** — a variant or category of registry used to categorise and present core registry modules within the PBMS UI.
- **`g2p.registry`** — the base ORM class from which all core registry models inherit.
- **`pbms-connectors`** — the repository hosting PBMS-specific Odoo addon extensions, including both registry addon modules.

## Cross-references

- PBMS (Payments and Benefits Management System) — the parent module that registry addons extend.
- `g2p_pbms` Odoo module — declared dependency of `g2p_registry_addon`; provides the access groups referenced by the registry addon's security rules.
- Odoo addon structure (`__manifest__.py`, models, views, security, static, data) — framework convention both addons follow.

## Notes for synthesis

- The document is developer-facing and describes internal file structure rather than user-facing behaviour; synthesis of an entity page for `pbms-connectors` or the PBMS registry should treat these as implementation details pointing at the source repo rather than enumerating them.
- The stated purpose of `g2p_registry_type_addon` (front-loading PBMS UI before the core addon runs) implies a specific Odoo module loading sequence dependency that may warrant capture in a cross-module flow or deployment ordering note.
- No version numbers or commit SHAs are cited; confidence in exact file-level details depends on the `develop` branch state at the time of documentation.
