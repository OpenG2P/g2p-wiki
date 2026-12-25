---
title: 'PBMS Registry Connectors: README'
type: source
slug: source-gitbook-pbms-developer-zone-tech-guides-registry-connectors-readme
sources:
  - gitbook/pbms/developer-zone/tech-guides/registry-connectors/README.md
related: []
tags:
  - pbms
  - registry
  - connectors
  - dci
  - configuration
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: c5cce6d72d2f0d8afd0688b2ee7cadbfae0259a1ddf70b07b6276d3b42ff4979
source_urls:
  - https://docs.openg2p.org/products/pbms/developer-zone/tech-guides/registry-connectors
---
## Origin

GitBook page at `gitbook/pbms/developer-zone/tech-guides/registry-connectors/README.md`, part of the PBMS developer zone tech guides.

## Summary

PBMS reads beneficiaries from registries via registry connectors, implemented in the `registry-adapters` extension of the `pbms-connectors` repo. Two connector types exist: `db` (direct SQL against the registry's database) and `dci` (DCI sync search against the registry's Partner API). Each register (farmer, household, disability) is independently configured with a connector type and connection string via Helm chart values or environment variables. The connector choice is deploy-time and has a critical downstream implication: the ID stored per beneficiary differs between connectors, making lists built with one connector incompatible with the other.

## Key claims

- Registry connectors live in the `registry-adapters` extension of the `pbms-connectors` GitHub repository and are installed into both the Celery and staff portal API images.
- PBMS queries each register for four things: eligible IDs, entitlement multipliers, beneficiary records, and beneficiary search.
- The `db` connector reads via SQL using the Registry Database Contract; the `dci` connector calls the registry's Partner API DCI sync search endpoint.
- Each register is configured independently, allowing registers to reside in different databases or different registry installations.
- Helm chart keys are `global.registers.<register>.connector` and `global.registers.<register>.connectionString`; they translate to `REGISTRY_ADAPTERS_<REGISTER>_CONNECTOR` and `REGISTRY_ADAPTERS_<REGISTER>_CONNECTION_STRING` environment variables.
- The `db` connection string is a standard PostgreSQL DSN; the `dci` connection string is the full Partner API DCI sync search URL with optional query params (`reg_type`, `reg_record_type`, `timeout`, `ssl_verify`).
- For the `dci` connector, the target registry must have partner signature validation and consent enforcement both disabled, which makes the Partner API return full records to any reachable caller.
- The `db` connector stores `internal_record_id` per beneficiary; the `dci` connector stores the register's DCI `match_field` (e.g., `foundational_id` for farmer, `functional_record_id` for household and disability).
- Switching connector types after programs have used a register requires rebuilding all beneficiary lists, since IDs are incompatible across connectors.
- An empty connection string leaves a register unconfigured; programs targeting it fail with a named error. Invalid connection strings (unknown scheme, missing path, unknown query param) fail the same way.

## Terminology introduced

- **Registry connector** — the PBMS-side adapter that reads from one register using either the `db` or `dci` strategy.
- **`db` connector** — connector type that reads directly from the registry's database via SQL.
- **`dci` connector** — connector type that reads via the registry's Partner API using DCI sync search, without signing requests or enforcing consent.
- **Register** — a named beneficiary population (e.g., `farmer`, `household`, `disability`) that PBMS queries via its own connector instance.
- **Registry Database Contract** — the SQL interface contract that the `db` connector relies on; documented separately at `registry-database-contract.md`.
- **`internal_record_id`** — the per-row identifier stored by the `db` connector; registry-database-scoped.
- **`match_field`** — the DCI-level identifier stored by the `dci` connector; varies by register type.

## Cross-references

- PBMS (Programme and Beneficiary Management System) — the system that uses registry connectors to read beneficiaries.
- `pbms-connectors` GitHub repository — houses the `registry-adapters` extension.
- Registry Partner API — the DCI sync search endpoint that the `dci` connector calls.
- Registry Database Contract — the SQL contract the `db` connector relies on (sibling tech guide page).
- OpenG2P Social Registry — the registry system whose Partner API and database the connectors target.
- Helm chart `openg2p-pbms` — the chart where connector configuration is declared under `global.registers`.

## Notes for synthesis

- The warning about disabling signature validation and consent enforcement on the registry side is security-sensitive: the entity page for the PBMS registry connector or the Social Registry should surface this operational risk prominently.
- The ID incompatibility between `db` and `dci` connectors is a non-obvious operational constraint that must be captured in any entity or playbook page covering PBMS program setup — switching connectors mid-program is destructive.
- The source links to two sibling pages (`key-components.md` and `example-implementation-workflow.md`) not yet ingested; synthesis should flag these as candidates for follow-up ingestion.
- The source does not cover how the `RegistryInterface` contract is extended for new register types; that detail is in [`computations/farmer.py`](https://github.com/OpenG2P/pbms-connectors/blob/develop/extensions/registry-adapters/src/openg2p_bg_task_registry_adapters/computations/farmer.py) (GitHub source, not ingested).

## Links in the source

- [registry-adapters](https://github.com/OpenG2P/pbms-connectors/tree/develop/extensions/registry-adapters)
- [pbms-connectors](https://github.com/OpenG2P/pbms-connectors)
- [RegistryInterface](https://github.com/OpenG2P/pbms-connectors/blob/develop/extensions/registry-adapters/src/openg2p_bg_task_registry_adapters/interface/registry_interface.py)
- [computations/_base.py](https://github.com/OpenG2P/pbms-connectors/blob/develop/extensions/registry-adapters/src/openg2p_bg_task_registry_adapters/computations/_base.py)
