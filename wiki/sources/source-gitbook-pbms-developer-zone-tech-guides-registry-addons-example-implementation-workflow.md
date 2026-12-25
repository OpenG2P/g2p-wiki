---
title: 'Example Implementation Workflow: Registry Add-ons for PBMS'
type: source
slug: >-
  source-gitbook-pbms-developer-zone-tech-guides-registry-addons-example-implementation-workflow
sources:
  - >-
    gitbook/pbms/developer-zone/tech-guides/registry-addons/example-implementation-workflow.md
related:
  - entity-openg2p-deployment
  - entity-pbms
tags:
  - pbms
  - registry
  - odoo
  - addons
  - developer-guide
  - eligibility
  - entitlement
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 0f9622cc24f99a01a2523110b6744940f714195b116ccadf9039dea42ec09781
source_urls:
  - https://docs.openg2p.org/products/pbms/developer-zone/tech-guides/registry-addons/example-implementation-workflow
---
## Origin

GitBook page at `gitbook/pbms/developer-zone/tech-guides/registry-addons/example-implementation-workflow.md`, part of the PBMS developer zone tech guides for registry add-ons.

## Summary

This guide describes how to implement custom registry add-ons for PBMS by first defining database views in the registry database, then modelling those views as Odoo Python models inside the `g2p_registry_addons` module. The models inherit from `g2p.registry` and are registered in a static type-mapping class (`G2PTargetModelMapping`) that maps string keys (e.g. `"farmer"`, `"households"`) to Odoo model names. XML views are defined for the Odoo UI, covering menu entries, tree/form views, eligibility/entitlement rule domain widgets, and a background-task beneficiary search section. Frontend behaviour (beneficiary search widget) is implemented as an Owl component in the `/static` folder. The guide uses a concrete `farmer` and `households` registry example drawn from the `openg2p/pbms` repository's [`odoo/extensions`](https://github.com/OpenG2P/pbms/tree/develop/odoo/extensions) directory.

## Key claims

- Registry add-on models must be backed by **custom views in the registry database** (not direct table access) so PBMS can use them for lookups without exposing underlying model names.
- Each registry model class inherits from the base model `g2p.registry` (defined in `/models/registry.py`).
- A static `G2PTargetModelMapping` class maps registry type string keys to Odoo model names; a companion `G2PRegistryType` enum provides the Odoo selection field values.
- Security access is declared in `/security/ir.model.access.csv` using PBMS groups `g2p_pbms.group_beneficiary_list_viewer` and `g2p_pbms.group_beneficiary_list_editor`.
- Tree and form views should use `create="0"` because data in these models reflects registry views, not directly writable registry data.
- Menu items are injected under the existing PBMS menu parent `g2p_pbms.menu_g2p_registry`.
- Eligibility, entitlement, and priority views inject domain widgets via `<xpath>` into existing PBMS views, with visibility controlled by the `target_registry` field value.
- The `/bgtask` view adds a beneficiary search group per registry type, each powered by a `g2p_beneficiaries_widget` Owl component.
- The only `/static` changes needed per custom implementation are updating the table head and data fields in `g2p_beneficiaries_info_tpl.xml` to match the registry connector's response structure.
- After implementing the add-on, deployment follows the existing PBMS Odoo Docker creation guide, pointing to the custom extensions package.

## Terminology introduced

- **`g2p_registry_addons`** — the Odoo module that houses custom registry model definitions and views as an add-on to PBMS Core.
- **`g2p_registry_type_addon`** — the sub-module within the add-on containing the `G2PTargetModelMapping` and `G2PRegistryType` definitions.
- **`G2PTargetModelMapping`** — static class mapping registry type string keys to Odoo model names.
- **`G2PRegistryType`** — Python Enum providing the registry type values used in Odoo selection fields.
- **`g2p_beneficiaries_widget`** — custom Owl widget implementing the Search Beneficiaries UI in the PBMS background-task view.
- **`target_registry`** — Odoo field on rule and task models that controls which registry-specific UI blocks are visible.
- **`pbms_domain`** — field on eligibility rule definition that holds the domain expression; rendered with a model-aware domain widget per registry type.

## Cross-references

- PBMS Core Odoo (`g2p_pbms` module) — the parent module whose menus, groups, and views are inherited and extended.
- Registry connectors example implementation workflow — defines the response structure that the `/static` beneficiary info template must match.
- PBMS Docker creation guide — referenced for deployment of the custom add-on.
- Summary View tech guide — covers eligibility and entitlement summary view screens (not registry-specific, handled separately).
- `openg2p/pbms` repository, [`odoo/extensions`](https://github.com/OpenG2P/pbms/tree/develop/odoo/extensions) directory — canonical source code location for the `farmer` and `households` example.

## Notes for synthesis

- The guide assumes the registry database views are already designed before starting the Odoo add-on; it does not describe the view design process itself.
- The `G2PTargetModelMapping` pattern implies that adding a new registry type requires code changes in at least three places: the mapping class, the enum, and the XML views — a potential maintenance surface worth noting in a concept page on extensibility.
- The instruction to use `create="0"` on views (because these are read-only mirrors of external registry views) is an important design invariant not obvious from the model definitions alone.

## Links in the source

- [G2PBeneficiariesComponent](https://github.com/OpenG2P/pbms/blob/develop/odoo/extensions/g2p_registry_addon/static/src/js/beneficiaries_widget.js)
- [g2p_beneficiaries_info_tpl](https://github.com/OpenG2P/pbms/blob/develop/odoo/extensions/g2p_registry_addon/static/src/xml/g2p_beneficiaries_info_tpl.xml)
- [head](https://github.com/OpenG2P/pbms/blob/develop/odoo/extensions/g2p_registry_addon/static/src/xml/g2p_beneficiaries_info_tpl.xml#L30)
- [data](https://github.com/OpenG2P/pbms/blob/develop/odoo/extensions/g2p_registry_addon/static/src/xml/g2p_beneficiaries_info_tpl.xml#L57)
