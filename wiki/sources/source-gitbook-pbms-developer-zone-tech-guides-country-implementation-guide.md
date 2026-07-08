---
title: Country Implementation Guide (PBMS)
type: source
slug: source-gitbook-pbms-developer-zone-tech-guides-country-implementation-guide
sources:
  - gitbook/pbms/developer-zone/tech-guides/country-implementation-guide.md
related:
  - entity-openg2p-deployment
  - entity-pbms
tags:
  - pbms
  - country-implementation
  - registry
  - developer-guide
  - odoo
  - docker
  - helm
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 0061c2e1df6b80648abf156c2a7d7610ef8dd63878ff7dde857092f1d59f5c67
source_urls:
  - >-
    https://docs.openg2p.org/latest/pbms/developer-zone/tech-guides/country-implementation-guide
---
## Origin

GitBook page at `gitbook/pbms/developer-zone/tech-guides/country-implementation-guide.md`, part of the PBMS developer zone tech guides.

## Summary

This guide is the authoritative end-to-end sequence for building a country-specific PBMS deployment — taking the generic platform and wiring it to a country's own registry type, branding, and deployment infrastructure. It organises seven ordered steps spanning database view definition, Odoo model and type registration, Python bg-task adapter implementation, summary view computation, optional theme forking, Docker image builds, and Helm chart configuration. The two built-in registry types (`farmer` and `households`) are used throughout as worked examples; a new country type (`<type>`) follows the identical pattern. The central thread is the `target_registry` string, which names the source view, selects the Python adapter via `RegistryFactory`, and appears in Odoo rule dropdowns.

## Key claims

- A PBMS deployment uses three databases: the PBMS core DB (Odoo), the Registry DB (`sr_session`, where `g2p_register_<type>` views live), and the Bg-task DB (beneficiary lists and summaries).
- The `target_registry` string is the single thread connecting Odoo rules, the registry DB view name (`g2p_register_<type>`), and the Python adapter selected by `RegistryFactory.get_registry_class(target_registry)`.
- Step 1 requires creating a `g2p_register_<type>` view (or table) in the Registry DB with an `internal_record_id` primary column, per the Registry Database Contract sub-guide.
- Step 2 requires an Odoo model named `g2p.register.<type>` inheriting `g2p.registry`, registered in `MODEL_MAPPING` and the `G2PRegistryType` enum in `g2p_registry_type_addon`, plus security rows in `ir.model.access.csv`.
- Step 3 requires a SQLAlchemy model mirroring the view, an adapter subclassing `RegistryInterface` implementing eight abstract methods, registration in `RegistryFactory`, an enum entry in the adapters' `G2PRegistryType`, and registration of the summary table in `migrate.py`.
- Step 4 requires defining a per-type summary ORM model and computing eligibility and entitlement statistics in the adapter; the farmer adapter is the fullest reference implementation.
- Step 5 (optional) forks the `pbms_theme_extension` Odoo module for country branding (login page, favicon, logo, fonts).
- Step 6 requires building five custom Docker images: Odoo, bg-task celery worker, bg-task celery beat, bene-portal-api, and staff-portal-api.
- Step 7 requires updating `deployment/charts/openg2p-pbms/values.yaml` to point each component at the custom images and the registry DB, then configuring the Target Registry value in Odoo to close the loop.
- The Odoo `g2p_registry_type_addon` `MODEL_MAPPING` dict is the lookup that translates a `target_registry` string to an Odoo model name (`get_target_model_name`) and populates the Target Registry dropdown.
- The registry view itself is not created by PBMS migrations; only the per-type summary table is created by `migrate.py` in the bg-task adapters extension.

## Terminology introduced

- **`target_registry`** — the string key (e.g., `"farmer"`, `"households"`) that identifies a registry type end-to-end across Odoo, the Registry DB view name, and the Python adapter factory.
- **`g2p_register_<type>`** — the naming convention for the registry DB view or table that PBMS reads for a given registry type.
- **`internal_record_id`** — the required primary column in every `g2p_register_<type>` view, uniquely identifying a registrant record.
- **`g2p.register.<type>`** — Odoo model naming convention for a registry type model.
- **`RegistryFactory`** — Python factory class in `openg2p-bg-task-registry-adapters` that maps a `target_registry` string to the appropriate `RegistryInterface` subclass.
- **`RegistryInterface`** — abstract base class defining the eight methods an adapter must implement: `get_summary`, `get_summary_sync`, `compute_eligibility_statistics`, `compute_entitlement_statistics`, `get_registrants_by_ids`, `get_is_registant_entitled`, `get_entitlement_multiplier`, `search_beneficiaries`.
- **`G2PRegistryType`** — enum used in both Odoo (`g2p_registry_type_addon`) and the bg-task adapters (`models/registry_type.py`); string values must match across both.
- **`MODEL_MAPPING`** — dict in `g2p_registry_type_addon` mapping `target_registry` strings to Odoo model names.
- **`sr_session`** — the SQLAlchemy session name for the Registry DB.
- **`pbms_theme_extension`** — the optional Odoo module to fork for country-specific branding.
- **`migrate.py`** — the bg-task adapters script that creates per-type summary tables in the Bg-task DB.

## Cross-references

- PBMS core (Odoo) — the program management platform that hosts eligibility, entitlement, and priority rules
- Registry Database Contract sub-guide — specifies exact view columns for `farmer` and `households`
- Registry Add-ons sub-guide — covers creating the Odoo model and type registration
- Registry Connectors sub-guide — covers the bg-task Python adapter implementation
- Summary Views sub-guide — covers eligibility and entitlement summary ORM models and computation
- Theme Extension sub-guide — covers forking `pbms_theme_extension` for country branding
- `openg2p-bg-task-registry-adapters` — Python extension containing adapters, factory, and SQLAlchemy models
- `g2p_registry_addon` — Odoo module housing the concrete registry models
- `g2p_registry_type_addon` — Odoo module housing `MODEL_MAPPING` and the `G2PRegistryType` enum
- Helm chart at `deployment/charts/openg2p-pbms/` — deployment configuration for all PBMS services
- Docker images at `docker/openg2p-pbms-odoo/`, `docker/openg2p-pbms-bg-tasks/`, `docker/openg2p-pbms-apis/`

## Notes for synthesis

- This page is a spine document that explicitly defers detail to six sub-guides; entity pages for PBMS should reference those sub-guides rather than treating this page as the sole source for any individual step.
- The `G2PRegistryType` enum exists independently in both the Odoo layer and the bg-task adapters layer, with the constraint that string values must match — this is a cross-layer coupling that a future entity or comparison page should call out explicitly.
- The source is silent on how the Registry DB (`sr_session`) connection is established at runtime (connection pooling, credentials injection) — this is a gap worth tracking.
- Step 3 states eight abstract methods on `RegistryInterface` without specifying their signatures; the sub-guide (Registry Connectors) is the authoritative source for those.
