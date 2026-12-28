---
title: Example Implementation Workflow — PBMS Registry Add-ons
type: source
slug: >-
  source-gitbook-pbms-developer-zone-tech-guides-registry-addons-example-implementation-workflow
sources:
  - >-
    gitbook/pbms/developer-zone/tech-guides/registry-addons/example-implementation-workflow.md
related: []
tags:
  - pbms
  - registry
  - add-ons
  - odoo
  - developer-guide
  - implementation
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: 9795fe3413b96856e55f8f7ce4c21864c5d273c6ee965072c29ffa6e9c052206
source_urls:
  - >-
    https://docs.openg2p.org/products/pbms/developer-zone/tech-guides/registry-addons/example-implementation-workflow
---
## Origin

GitBook documentation page under `pbms/developer-zone/tech-guides/registry-addons/example-implementation-workflow.md` in the OpenG2P documentation repository.

## Summary

This guide walks developers through building custom registry add-ons for PBMS within the Odoo framework, using `farmer` and `households` registries as concrete examples. The workflow requires first defining custom views in the registry database, then surfacing those views as Odoo models in the `g2p_registry_addons` module. The add-on structure has three main components: Python model files under `/models` (inheriting from `g2p.registry`), XML view definitions under `/views` (inheriting PBMS views for registry menus, eligibility rules, entitlement, priority, and background-task search), and JavaScript/XML frontend assets under `/static` (Owl components for the beneficiary search widget). A static `MODEL_MAPPING` dict in `g2p_registry_type_addon` ties registry type keys to model names and must be updated for each new registry type. After pushing custom code to GitHub, the deployment follows the existing PBMS Odoo Docker creation guide.

## Key claims

- Registry add-ons must be built on custom views in the registry database, not on direct access to underlying model tables — this hides underlying model names and provides a stable interface for PBMS lookups, queries, and rule configuration.
- New registry models should inherit from `g2p.registry` defined in `/models/registry.py` of the `g2p_registry_addon` module.
- A static `G2PTargetModelMapping.MODEL_MAPPING` dict maps registry type keys (e.g., `"farmer"`, `"households"`) to Odoo model names (e.g., `"g2p.register.farmer"`); this dict must be updated when new registry types are added.
- A `G2PRegistryType` enum defines the valid registry types and drives Odoo selection fields; `OTHER` is provided as a catch-all.
- Odoo security access rules (`/security/ir.model.access.csv`) must be updated for each new model, referencing the `g2p_pbms.group_beneficiary_list_viewer` and `g2p_pbms.group_beneficiary_list_editor` groups.
- Registry list/form views should use `create="0"` because the model data mirrors registry views and does not support direct record creation.
- Eligibility, entitlement, and priority view enhancements use `<xpath>` injection to conditionally show domain widgets keyed on `target_registry`; the widgets reference the specific model for each registry type.
- The `/bgtask` view wires a custom `g2p_beneficiaries_widget` Owl component into the PBMS background-task UI for searching beneficiaries within a specific registry type.
- For custom deployments, the only mandatory change in `/static` is updating the beneficiary info template's table head and data fields to match the response structure defined during registry connector setup.
- After completing the add-on, deployment is done by following the existing PBMS Odoo Docker creation guide and pointing to the extensions package.

## Terminology introduced

- **`g2p_registry_addons`** — the Odoo module that hosts custom registry type models and views as an add-on layer over PBMS Core.
- **`g2p_registry_type_addon`** — a sub-module that owns the `G2PTargetModelMapping` and `G2PRegistryType` definitions used to route PBMS operations to the correct registry model.
- **`g2p.registry`** — the base Odoo model that all custom registry models inherit from.
- **`G2PTargetModelMapping`** — a static class providing a dict-based lookup from registry type key string to Odoo model name.
- **`G2PRegistryType`** — a Python `Enum` listing valid registry type values (`FARMER`, `HOUSEHOLDS`, `OTHER`), used to generate Odoo selection fields.
- **`g2p_beneficiaries_widget`** — a custom Odoo Owl widget defined in `/static/src/js` that provides the beneficiary search UI for a given registry model.
- **`g2p_beneficiaries_info_tpl`** — the XML Owl template that renders the beneficiary search results table, keyed on the registry connector response structure.
- **`pbms_domain`** — the Odoo field on eligibility/entitlement/priority rules that holds a domain expression scoped to a specific registry model.

## Cross-references

- PBMS Core Odoo (`g2p_pbms`) — the parent module whose menus, views, and permission groups the add-on inherits from.
- Registry connectors (`developer-zone/tech-guides/registry-connectors/example-implementation-workflow.md`) — defines the response structure that the `/static` beneficiary info template must match.
- PBMS Odoo Docker creation guide (`developer-zone/pbms-docker.md`) — referenced for the deployment step after pushing custom add-on code.
- Summary View (`developer-zone/tech-guides/summary-view/`) — covers eligibility and entitlement summary views that are not registry-specific and therefore not part of the add-on.
- `pbms-connectors` GitHub repository (`OpenG2P/pbms-connectors`, `develop` branch) — where the reference implementation of `g2p_registry_addon` lives.

## Notes for synthesis

- The guide uses `farmer` and `households` as examples but the pattern is generic for any registry type; synthesis should represent this as a general pattern, not specific to those two domains.
- The relationship between the registry database views (defined externally) and the Odoo models is a key architectural constraint: the Odoo models are read-only projections of database views, not writable tables. This is worth capturing in any entity page for the PBMS registry add-on layer.
- The guide cross-references a sibling page on registry connectors for the response structure — both pages together form the full developer workflow; entity synthesis should link them.
- No versioning or compatibility matrix is provided; confidence in version-specific behaviour is low.

## Links in the source

- [odoo](https://github.com/OpenG2P/pbms-connectors/tree/develop/odoo)
- [G2PBeneficiariesComponent](https://github.com/OpenG2P/pbms-connectors/blob/develop/odoo/g2p_registry_addon/static/src/js/beneficiaries_widget.js)
- [g2p_beneficiaries_info_tpl](https://github.com/OpenG2P/pbms-connectors/blob/develop/odoo/g2p_registry_addon/static/src/xml/g2p_beneficiaries_info_tpl.xml)
- [head](https://github.com/OpenG2P/pbms-connectors/blob/develop/odoo/g2p_registry_addon/static/src/xml/g2p_beneficiaries_info_tpl.xml#L48)
- [data](https://github.com/OpenG2P/pbms-connectors/blob/develop/odoo/g2p_registry_addon/static/src/xml/g2p_beneficiaries_info_tpl.xml#L104)
