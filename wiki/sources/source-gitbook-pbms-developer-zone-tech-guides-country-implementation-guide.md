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
  - odoo
  - helm
created: 2026-12-25T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: high
source_hash: 140f5518985411edbdc40606d68eefac081df263a792e8e50a63e82843e39c70
source_urls:
  - >-
    https://docs.openg2p.org/products/pbms/developer-zone/tech-guides/country-implementation-guide
---
## Origin

GitBook documentation page at `gitbook/pbms/developer-zone/tech-guides/country-implementation-guide.md`, part of the PBMS developer zone tech guides.

## Summary

This guide is the end-to-end spine for a country-specific PBMS implementation, explaining how to take the generic PBMS platform and wire it to a country's own registry type, branding, and deployment. PBMS is split into two repos: `pbms` (the platform, not modified per country) and `pbms-connectors` (the country-specific registry layer, intended to be forked). The central abstraction is the `target_registry` string, which flows from Odoo rule definitions through Python factory classes to the correct connector, model, and computation classes. Three built-in register types (`farmer`, `household`, `disability`) serve as reference examples. The guide sequences seven ordered steps — exposing the register, adding an Odoo model, adding registry adapters, defining summary views, optional branding, building images, and deploying the Helm chart — and ties each step to its focused sub-guide.

## Key claims

- **Two-repo split**: `pbms` is the unmodified platform (Odoo core, background tasks, APIs, base images, `openg2p-pbms-platform` Helm chart); `pbms-connectors` is the country layer (registry add-ons, theme extension, registry adapters, images, `openg2p-pbms` Helm chart) and is what a country forks.
- **Three data stores**: PBMS core DB (Odoo — programs, eligibility/entitlement/priority rules, register type definitions), registers (source registries, one per connector/connection string), and a bg-task DB (beneficiary lists and computed summaries).
- **`target_registry` is the central thread**: selected on a rule in Odoo, it selects the register's Odoo model via `MODEL_MAPPING` and its Python computation classes via `REGISTERS` in `registers.py` through `RegistryFactory.get_registry_class()`.
- **Two connector kinds**: `db` (reads a table or view in a registry database with an `internal_record_id` primary column) and `dci` (calls the registry's Partner API via DCI sync search).
- **Column names are the contract**: the column names settled on when exposing the register (Step 1) are referenced by every subsequent step — the Odoo model fields, the SQLAlchemy model, the adapter schema, and the summary computations must all agree.
- **Odoo registry add-on requirements**: a concrete model inheriting `g2p.registry`, its type registered in `MODEL_MAPPING` and the `G2PRegistryType` enum in [`registry_type.py`](https://github.com/OpenG2P/pbms-connectors/blob/develop/odoo/g2p_registry_type_addon/models/registry_type.py), and read/write security rules in [`ir.model.access.csv`](https://github.com/OpenG2P/pbms-connectors/blob/develop/odoo/g2p_registry_addon/security/ir.model.access.csv).
- **Registry adapters requirements**: a parallel `G2PRegistryType` enum (values must match Odoo's), a SQLAlchemy model, a search-result schema, a `computations/<type>.py` with `RegistryDB` and `RegistryDCI` subclasses, entry in `REGISTERS`, summary table in `migrate.py`, and chart values in [`helm/openg2p-pbms/values.yaml`](https://github.com/OpenG2P/pbms-connectors/blob/develop/helm/openg2p-pbms/values.yaml).
- **CI consistency check**: [`test/test_register_config.py`](https://github.com/OpenG2P/pbms-connectors/blob/develop/test/test_register_config.py) fails CI if the adapters enum, `registers.py`, and the Helm chart disagree.
- **Three container images** are built in `pbms-connectors`: `openg2p-pbms-odoo` (Odoo with add-ons), `openg2p-pbms-celery` (registry adapters for workers and beat producers), `openg2p-pbms-staff-api` (registry adapters for beneficiary search and summaries). All pin the pbms platform version via `ARG PBMS_VERSION`.
- **Connector choice is permanent per beneficiary list**: switching a register's connector type after beneficiary lists are built causes ID mismatch because the two connectors store different registrant IDs.
- **DCI registers require disabling partner signature validation and consent enforcement** on the upstream registry.
- **Branding step is independent**: the `pbms_theme_extension` Odoo module (login-page templates, favicon/logo, fonts, `res.company`/`res.users` overrides) can be done at any time, decoupled from registry work.

## Terminology introduced

- **`target_registry`** — the string key that ties an Odoo rule definition to a specific register's model and computation classes.
- **Register type** — a named kind of register (e.g., `farmer`, `household`, `disability`); its string value must be consistent across the Odoo `G2PRegistryType` enum, the adapters `G2PRegistryType` enum, `MODEL_MAPPING`, `REGISTERS`, and the Helm chart.
- **`db` connector** — registry adapter mode that reads from a PostgreSQL table or view in the registry database.
- **`dci` connector** — registry adapter mode that queries the registry's Partner API via DCI sync-search protocol.
- **`internal_record_id`** — the mandatory primary column name in the `db` connector's table or view, used as the registrant identifier stored in beneficiary lists.
- **`REGISTERS`** — the `dict` in `registers.py` mapping each `(G2PRegistryType, connector_kind)` pair to the DB and DCI computation class pair; consumed by `RegistryFactory`.
- **`<Type>Summaries`** — a mixin class in [`computations/_summary.py`](https://github.com/OpenG2P/pbms-connectors/blob/develop/extensions/registry-adapters/src/openg2p_bg_task_registry_adapters/computations/_summary.py) that both the DB and DCI classes for a register type share, implementing summary statistics (e.g., age quartiles, gender splits).
- **`openg2p-pbms` Helm chart** — the country-layer chart in `helm/openg2p-pbms/` of `pbms-connectors`; wraps the platform chart (`openg2p-pbms-platform`) as a dependency.
- **`pbms_theme_extension`** — Odoo module in `pbms-connectors` for country-specific branding.

## Cross-references

- pbms repository (`github.com/OpenG2P/pbms`) — the unmodified platform
- pbms-connectors repository (`github.com/OpenG2P/pbms-connectors`) — the country implementation layer
- Registry Database Contract sub-guide — specifies the `db` connector table/view schema
- Registry Add-ons sub-guide — Odoo model and type mapping details
- Registry Connectors sub-guide — DCI connector and configuration details
- Summary Views sub-guide — eligibility and entitlement summary computation
- Theme Extension sub-guide — branding customisation
- Example Implementation Workflow — step-by-step registry adapter walkthrough
- Odoo (platform component for program management and rule definitions)
- DCI sync-search protocol (used by `dci` connector)
- Celery (background task workers running registry adapters)
- Rancher (referenced as the UI for configuring chart register values)

## Notes for synthesis

- The guide explicitly states the `db` and `dci` connectors produce different registrant IDs — this is a critical operational constraint that belongs on any entity page for PBMS or the registry adapters.
- The enum values must match across two independent enums (Odoo's `G2PRegistryType` in `odoo/g2p_registry_type_addon` and the adapters' `G2PRegistryType` in `extensions/registry-adapters`); the CI test [`test_register_config.py`](https://github.com/OpenG2P/pbms-connectors/blob/develop/test/test_register_config.py) enforces this, but the duplication is a known coupling point worth flagging in an entity page.
- The guide does not describe how to handle register schema evolution (adding/removing columns) after a country goes live — this is a gap.
- DCI connector requires disabling partner signature validation and consent enforcement on the upstream registry; this is an upstream registry configuration requirement that could conflict with registry security posture.
- The `flat()` method on `RegistryDCI` subclasses maps DCI outgoing template field names to column names — the guide mentions it but does not specify the mapping format in detail; the sub-guide is the authoritative source.

## Links in the source

- [pbms](https://github.com/OpenG2P/pbms)
- [pbms-connectors](https://github.com/OpenG2P/pbms-connectors)
- [odoo/g2p_registry_addon/models/farmer_registry.py](https://github.com/OpenG2P/pbms-connectors/blob/develop/odoo/g2p_registry_addon/models/farmer_registry.py)
- [models/enum.py](https://github.com/OpenG2P/pbms-connectors/blob/develop/extensions/registry-adapters/src/openg2p_bg_task_registry_adapters/models/enum.py)
- [helm/openg2p-pbms/questions.own.yaml](https://github.com/OpenG2P/pbms-connectors/blob/develop/helm/openg2p-pbms/questions.own.yaml)
- [docker/odoo/Dockerfile](https://github.com/OpenG2P/pbms-connectors/blob/develop/docker/odoo/Dockerfile)
- [docker/celery/Dockerfile](https://github.com/OpenG2P/pbms-connectors/blob/develop/docker/celery/Dockerfile)
- [docker/staff-portal-api/Dockerfile](https://github.com/OpenG2P/pbms-connectors/blob/develop/docker/staff-portal-api/Dockerfile)
- [helm/openg2p-pbms/Chart.yaml](https://github.com/OpenG2P/pbms-connectors/blob/develop/helm/openg2p-pbms/Chart.yaml)
