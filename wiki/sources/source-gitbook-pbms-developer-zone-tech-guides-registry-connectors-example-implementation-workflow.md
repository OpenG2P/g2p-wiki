---
title: 'PBMS Registry Connector: Example Implementation Workflow'
type: source
slug: >-
  source-gitbook-pbms-developer-zone-tech-guides-registry-connectors-example-implementation-workflow
sources:
  - >-
    gitbook/pbms/developer-zone/tech-guides/registry-connectors/example-implementation-workflow.md
related:
  - entity-farmer-registry
  - entity-openg2p-deployment
  - entity-pbms
tags:
  - pbms
  - registry-connector
  - background-tasks
  - developer-guide
  - extensibility
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 933f7bc64b6872e49c195dc35ce37ac3ec2f8ee1118089e6258b9e593006f9ef
source_urls:
  - >-
    https://docs.openg2p.org/latest/pbms/developer-zone/tech-guides/registry-connectors/example-implementation-workflow
---
## Origin

GitBook page at `gitbook/pbms/developer-zone/tech-guides/registry-connectors/example-implementation-workflow.md`, part of the PBMS developer zone tech guides on registry connectors.

## Summary

This source documents the step-by-step workflow for implementing a custom registry connector in PBMS, using `RegistryFarmer` as a concrete reference implementation. The pattern requires subclassing `RegistryInterface`, registering the new class in `RegistryFactory`, defining registry-specific Pydantic schemas and SQLAlchemy models, and updating the migration script. The interface contract exposes eleven methods covering summary retrieval (sync and async), eligibility/entitlement statistics computation, registrant lookup, search, and SQL utility builders. After implementation, the custom adapter is packaged as a Docker image following the PBMS Background Tasks deployment standard.

## Key claims

- Custom registry connectors subclass `RegistryInterface` and must implement all abstract methods including summaries, searches, and entitlement computations.
- `RegistryFactory.get_registry_class()` dispatches to the correct connector class by `G2PRegistryType` enum value; adding a new registry type requires an `elif` branch in this factory.
- Registry-specific summary schemas extend `BeneficiaryListSummaryPayload`; registry-specific summary models extend the `BeneficiaryListSummary` SQLAlchemy base, inheriting common fields automatically.
- All new models must be registered in `migrate.py` to ensure database migration coverage.
- Registry view models (`G2PFarmerRegistry` extending `G2PRegistry`) map to actual table names in the registry database via `__tablename__`.
- `registry_type.py` is the canonical location for all target model mappings.
- The interface provides SQL utility methods (`construct_*_sql_query`) that return `TextClause` objects; connectors call these rather than writing raw SQL inline.
- `get_registrants_by_ids` uses `yield_per(500)` chunked loading for performance on large datasets.
- `get_is_registant_entitled` validates that the caller-supplied SQL starts with `SELECT` before executing it dynamically.
- `search_beneficiaries` builds dynamic SQL with pagination and applies caching.
- `compute_eligibility_statistics` uses NumPy for percentile and mean computations.
- Deployment of a custom adapter requires building a custom Docker image following the PBMS Background Tasks Docker creation guide.

## Terminology introduced

- **RegistryInterface** — the abstract base class all registry connectors must implement in PBMS.
- **RegistryFarmer** — the reference custom implementation of `RegistryInterface` for a Farmer Registry data source.
- **RegistryFactory** — factory class that maps `G2PRegistryType` enum values to concrete `RegistryInterface` implementations.
- **G2PRegistryType** — enum whose values identify registry types (e.g., `FARMER`) used as dispatch keys in `RegistryFactory`.
- **BeneficiaryListSummaryPayload** — base Pydantic schema that registry-specific summary payloads extend.
- **BeneficiaryListSummary** — base SQLAlchemy model for persisting beneficiary list summary statistics; extended per registry type.
- **G2PRegistry** — base SQLAlchemy model for registry view records; extended per registry type with registry-specific fields.
- **registry_type.py** — module housing all target model mappings for registry connectors.
- **BGTaskException / BGTaskErrorCodes** — exception and error-code types used when an invalid registry type is requested.
- **TextClause** — SQLAlchemy type returned by the interface's SQL utility methods.

## Cross-references

- PBMS (Programme and Beneficiary Management System) — the parent system this connector framework belongs to.
- PBMS Background Tasks — the deployment component that runs registry connector logic; custom adapters are packaged as extensions to this component.
- Farmer Registry — the external registry data source used as the reference example.
- PBMS Docker creation guide — referenced for packaging a custom adapter as a Docker image.
- `openg2p-bg-task-registry-adapters` — the PBMS extension package where registry connector implementations live.
- `openg2p-bg-task-models` — upstream package providing the `BeneficiaryListSummary` and related base models.

## Notes for synthesis

- The source is a developer how-to; it does not describe the production deployment topology or how connectors are selected at runtime beyond the factory pattern.
- The `get_is_registant_entitled` method accepts a caller-supplied SQL string and validates only that it starts with `SELECT` — synthesis passes covering security or SQL injection risk should note this as a potential surface.
- The source uses `get_is_registant_entitled` (missing second 't' in "registrant") — this appears to be a typo in the codebase itself, not the source document; worth flagging if an entity page for PBMS Background Tasks is written.
- No mention of how the registry database connection (`sr_session`) is provisioned or what credentials/config drives it — a gap for any entity page covering PBMS Background Tasks deployment.
