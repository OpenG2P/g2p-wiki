---
title: 'PBMS Registry Connectors: Example Implementation Workflow'
type: source
slug: >-
  source-gitbook-pbms-developer-zone-tech-guides-registry-connectors-example-implementation-workflow
sources:
  - >-
    gitbook/pbms/developer-zone/tech-guides/registry-connectors/example-implementation-workflow.md
related: []
tags:
  - pbms
  - registry-connectors
  - developer-guide
  - implementation
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: b152e4fa36487a9535ca3f0d3da07dc45e40e69a6164e4424c311eeedbb98655
source_urls:
  - >-
    https://docs.openg2p.org/latest/pbms/developer-zone/tech-guides/registry-connectors/example-implementation-workflow
---
## Origin

GitBook page at `gitbook/pbms/developer-zone/tech-guides/registry-connectors/example-implementation-workflow.md`, part of the PBMS developer zone tech guides on registry connectors.

## Summary

This document is a prescriptive seven-step walkthrough for adding a new register type to the `pbms-connectors` repo, using a `student` register as the running example. The shipped `farmer`, `household`, and `disability` registers follow the same pattern. Each step touches a distinct layer: enum declaration, SQLAlchemy model and Pydantic schema, summary statistics model and computation mixin, DB and DCI connector classes, the central register registry dict, Helm chart values and Rancher questions, and finally the build/deploy pipeline. A CI test (`test_register_config.py`) enforces that the enum, `registers.py`, `values.yaml`, and `questions.own.yaml` all agree, preventing partial implementations from reaching CI.

## Key claims

- A new register requires additions in two enum files (`models/enum.py` and `odoo/g2p_registry_type_addon/models/registry_type.py`); the string values must match exactly.
- The Odoo-side enum also requires a mapping entry in `G2PTargetModelMapping.MODEL_MAPPING` linking the type string to an Odoo model name (e.g. `"student": "g2p.register.students"`).
- The SQLAlchemy model extends `G2PRegistry` and defines the table/view columns; the `db` connector selects every column declared on the model.
- Each register has two connector classes: `RegistryDB` (backed by SQLAlchemy model) and `RegistryDCI` (backed by a `flat()` mapper from DCI record to column names); both are mixed with a register-specific `Summaries` mixin.
- The `flat()` static method on the DCI class maps incoming DCI record fields onto the same column names used by the DB model, ensuring eligibility domains work identically across both connector types.
- Summary statistics extend `BeneficiaryListSummary`; the summary model must be registered in `migrate.py`'s `get_models()` so its table is created in the bg-task database.
- Helm chart integration requires two environment variables per register (`REGISTRY_ADAPTERS_<TYPE>_CONNECTOR` and `REGISTRY_ADAPTERS_<TYPE>_CONNECTION_STRING`) added to the shared `registryAdapterEnv` block used by Celery workers and the staff portal API.
- Merging to `develop` automatically builds and publishes `openg2p-pbms-odoo`, `openg2p-pbms-celery`, and `openg2p-pbms-staff-api` images plus the `openg2p-pbms` chart as `0.0.0-develop.<n>`.
- `test/test_register_config.py` fails CI if the two enums, `registers.py`, `values.yaml`, and `questions.own.yaml` are inconsistent.

## Terminology introduced

- **G2PRegistryType** — Python enum that lists all supported register types; must be kept in sync between the connector package and the Odoo add-on.
- **G2PTargetModelMapping.MODEL_MAPPING** — Odoo-side dict mapping registry type string to Odoo model dotted name.
- **RegistryDB / RegistryDCI** — base classes for the two connector flavours (direct database vs. DCI API); each register subclasses both.
- **`flat()` method** — static method on a `RegistryDCI` subclass that maps a DCI record dict to the register's column-name dict, normalising field access across connector types.
- **`Summaries` mixin** — per-register mixin class (e.g. `StudentSummaries`) that provides `get_summary`, `get_summary_sync`, `compute_eligibility_statistics`, and `compute_entitlement_statistics`.
- **BeneficiaryListSummary** — base SQLAlchemy model for per-register summary statistics stored in the bg-task database.
- **registryAdapterEnv** — Helm values block shared by Celery workers and the staff portal API, holding per-register connector and connection-string env vars.
- **`test_register_config.py`** — CI guard that asserts the register is consistently declared across all four config artefacts.

## Cross-references

- pbms-connectors repository (`github.com/OpenG2P/pbms-connectors`)
- PBMS Registry Adapters extension (`extensions/registry-adapters/`)
- Registry Database Contract (referenced as `../registry-database-contract.md`)
- Key Components guide (referenced as `key-components.md`)
- Registry Add-ons (referenced as `../registry-addons/README.md`)
- Odoo g2p_registry_type add-on (`odoo/g2p_registry_type_addon/`)
- Helm chart `openg2p-pbms` (`helm/openg2p-pbms/`)
- Farmer, Household, and Disability registers as reference implementations
- Celery workers, staff portal API, and `openg2p-pbms-odoo` images as deployment targets

## Notes for synthesis

- The document cross-references two other pages in the same tech-guide tree (`registry-database-contract.md` and `key-components.md`) that should be ingested to complete the picture of the connector contract.
- The Odoo integration step is explicitly deferred to the Registry Add-ons page; entity pages for the Odoo add-on layer should reference that doc.
- The pattern described here (enum + model + schema + summary + DB class + DCI class + registers dict + Helm) is a fixed six-layer contract — any entity page for the registry-adapters component should capture this layered structure as its extension pattern.
- The `flat()` method is architecturally significant: it is the seam that makes eligibility logic connector-agnostic; worth surfacing in any concept page on registry integration or eligibility computation.
