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
  - registry-adapters
  - developer-guide
  - implementation
created: 2026-12-25T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: high
source_hash: 03cf99fcf79ae29f7ad5b80b127e4837d72287eb82b8addb6142aaec7d468eaf
source_urls:
  - >-
    https://docs.openg2p.org/products/pbms/developer-zone/tech-guides/registry-connectors/example-implementation-workflow
---
## Origin

GitBook page at `gitbook/pbms/developer-zone/tech-guides/registry-connectors/example-implementation-workflow.md`, part of the PBMS developer zone tech guides on registry connectors.

## Summary

This source is a step-by-step developer guide for adding a new register type to the `pbms-connectors` repository, using a `student` register as the worked example. The guide covers seven sequential steps: defining the register type enum, adding the SQLAlchemy model and Pydantic search schema, adding summary models and computation mixins, implementing `DB` and `DCI` connector classes, registering the pair in the factory map, adding Helm chart configuration, and building/deploying. The shipped `farmer`, `household`, and `disability` registers follow the same pattern and serve as reference implementations. A CI test ([`test_register_config.py`](https://github.com/OpenG2P/pbms-connectors/blob/develop/test/test_register_config.py)) enforces consistency between the enums, the registry map, and the Helm values/questions files.

## Key claims

- All register implementations live under `extensions/registry-adapters/src/openg2p_bg_task_registry_adapters/` in the `pbms-connectors` repo.
- The register type must be added to `G2PRegistryType` enum in two places: `models/enum.py` (Python) and `odoo/g2p_registry_type_addon/models/registry_type.py` (Odoo addon); values must match exactly.
- The Odoo file additionally requires a `MODEL_MAPPING` entry mapping the register type string to its Odoo model name (e.g., `"student": "g2p.register.students"`).
- Each register requires a SQLAlchemy model (mapping to a registry DB table/view) and a corresponding Pydantic payload schema; the `db` connector selects every column declared on the model.
- Each register has its own summary statistics table in the bg-task database; the summary model must be added to `get_models()` in `migrate.py` so the table is created.
- Summary computation is implemented as a mixin in [`computations/_summary.py`](https://github.com/OpenG2P/pbms-connectors/blob/develop/extensions/registry-adapters/src/openg2p_bg_task_registry_adapters/computations/_summary.py) with four methods: `get_summary`, `get_summary_sync`, `compute_eligibility_statistics`, and `compute_entitlement_statistics`.
- Each register provides two classes—`<Type>DB` (extends `RegistryDB`) and `<Type>DCI` (extends `RegistryDCI`)—both mixing in the summary mixin. The `DB` class binds the SQLAlchemy model and Pydantic payload; the `DCI` class declares `payload`, `reg_type`, `reg_record_type`, `match_field`, `fields`, and a `flat()` static method.
- `flat()` maps DCI record fields (from the outgoing DCI template) onto the same column names as the DB model, ensuring the same eligibility domain logic works on both connectors.
- The register pair is registered in `registers.py` as a `(DBClass, DCIClass)` tuple keyed by the enum value; no factory code change is needed.
- Helm chart configuration requires adding defaults under `global.registers.<name>` in [`values.yaml`](https://github.com/OpenG2P/pbms-connectors/blob/develop/helm/openg2p-pbms/values.yaml), two environment variables (`REGISTRY_ADAPTERS_<NAME>_CONNECTOR` and `REGISTRY_ADAPTERS_<NAME>_CONNECTION_STRING`) in the `registryAdapterEnv` block, and a UI group in [`questions.own.yaml`](https://github.com/OpenG2P/pbms-connectors/blob/develop/helm/openg2p-pbms/questions.own.yaml) for Rancher.
- The `registryAdapterEnv` block is shared by both Celery workers and the staff portal API.
- CI test [`test/test_register_config.py`](https://github.com/OpenG2P/pbms-connectors/blob/develop/test/test_register_config.py) fails if the two enums, `registers.py`, [`values.yaml`](https://github.com/OpenG2P/pbms-connectors/blob/develop/helm/openg2p-pbms/values.yaml), and [`questions.own.yaml`](https://github.com/OpenG2P/pbms-connectors/blob/develop/helm/openg2p-pbms/questions.own.yaml) are out of sync.
- Merging to `develop` publishes the `openg2p-pbms-odoo`, `openg2p-pbms-celery`, and `openg2p-pbms-staff-api` images and the `openg2p-pbms` Helm chart as `0.0.0-develop.<n>`.

## Terminology introduced

- **`G2PRegistryType`** — Python enum (and mirrored Odoo enum) enumerating all supported register types; the enum value string is the key used in `REGISTERS` and in Helm environment variable names.
- **`G2PTargetModelMapping.MODEL_MAPPING`** — Odoo-side dict mapping register type strings to their Odoo model names.
- **`RegistryDB`** / **`RegistryDCI`** — shared base classes for the two connector variants (direct DB access and DCI protocol access); each register subclasses one of each.
- **`flat()`** — static method on a `RegistryDCI` subclass that maps a raw DCI record dict onto the canonical column-name dict shared with the DB model.
- **`BeneficiaryListSummary`** — base model for per-register summary statistics stored in the bg-task database.
- **`registryAdapterEnv`** — Helm block of environment variables consumed by both Celery workers and the staff portal API, containing one connector-type and one connection-string variable per register.
- **[`questions.own.yaml`](https://github.com/OpenG2P/pbms-connectors/blob/develop/helm/openg2p-pbms/questions.own.yaml)** — Rancher UI questions file; a register block here controls the Rancher UI grouping for that register's configuration.
- **`fetch_by_ids(ids)`** — helper method available on both connector base classes for reading registrant records by ID within summary computations.
- **`apply_quartiles`** / **`gendered_entitlement_values`** — reusable helper functions in the summary computation module.

## Cross-references

- `pbms-connectors` repository (`github.com/OpenG2P/pbms-connectors`)
- Registry Adapters extension (`extensions/registry-adapters/`)
- Registry Database Contract (sibling tech guide page)
- Registry Add-ons (`developer-zone/tech-guides/registry-addons/`)
- Key Components page (sibling tech guide within registry-connectors section)
- Helm chart `openg2p-pbms` (`helm/openg2p-pbms/`)
- Odoo addon `g2p_registry_type_addon`
- Reference register implementations: `farmer`, `household`, `disability`

## Notes for synthesis

- This page is a concrete how-to, not architecture documentation; the entity page for `pbms-connectors` / registry-adapters should characterise the pattern described here (two-class per register, shared `flat()` contract, CI enforcement) rather than reproduce the code.
- The dual-enum requirement (Python + Odoo must match) is a subtle cross-repo contract worth calling out in any entity or concept page covering registry connectors.
- The CI test enforcing consistency across five artifacts (two enums, `registers.py`, [`values.yaml`](https://github.com/OpenG2P/pbms-connectors/blob/develop/helm/openg2p-pbms/values.yaml), [`questions.own.yaml`](https://github.com/OpenG2P/pbms-connectors/blob/develop/helm/openg2p-pbms/questions.own.yaml)) is a notable quality-gate pattern worth surfacing in a concept or entity page.
- The `flat()` method is the key abstraction that makes eligibility domains registry-agnostic; this design rationale should be captured in the entity page, not just in this source.
- The source does not explain why both DB and DCI connectors exist or what trade-offs drive choosing one over the other; that gap belongs in `research-queue.md` or in a sibling source page (e.g., key-components).

## Links in the source

- [pbms-connectors](https://github.com/OpenG2P/pbms-connectors)
- [farmer](https://github.com/OpenG2P/pbms-connectors/blob/develop/extensions/registry-adapters/src/openg2p_bg_task_registry_adapters/computations/farmer.py)
- [household](https://github.com/OpenG2P/pbms-connectors/blob/develop/extensions/registry-adapters/src/openg2p_bg_task_registry_adapters/computations/household.py)
- [disability](https://github.com/OpenG2P/pbms-connectors/blob/develop/extensions/registry-adapters/src/openg2p_bg_task_registry_adapters/computations/disability.py)
- [schema/__init__.py](https://github.com/OpenG2P/pbms-connectors/blob/develop/extensions/registry-adapters/src/openg2p_bg_task_registry_adapters/schema/__init__.py)
- [computations/__init__.py](https://github.com/OpenG2P/pbms-connectors/blob/develop/extensions/registry-adapters/src/openg2p_bg_task_registry_adapters/computations/__init__.py)
