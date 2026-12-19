---
title: 'PBMS Registry Connectors: Key Components'
type: source
slug: >-
  source-gitbook-pbms-developer-zone-tech-guides-registry-connectors-key-components
sources:
  - >-
    gitbook/pbms/developer-zone/tech-guides/registry-connectors/key-components.md
related: []
tags:
  - pbms
  - registry
  - connectors
  - dci
  - sql
  - architecture
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 53d80b700ae46a4fbb04796de0d1c49f06e9b3f3cda11edff27136ce97b8087f
source_urls:
  - >-
    https://docs.openg2p.org/latest/pbms/developer-zone/tech-guides/registry-connectors/key-components
---
## Origin

GitBook page at `gitbook/pbms/developer-zone/tech-guides/registry-connectors/key-components.md`, part of the PBMS developer zone tech guides on registry connectors.

## Summary

Registry connectors in PBMS are built on a small set of base classes that allow callers to query registries using Odoo domain expressions (e.g. `[('gender', '=', 'FEMALE')]`) rather than raw SQL. The base classes compile these domains to either SQL (`RegistryDB`) or DCI sync-search expressions (`RegistryDCI`), hiding the backend differences from callers. Each concrete register provides two small classes (one DB, one DCI) built on these bases, plus a `<Register>Summaries` mixin for statistics. A `RegistryFactory` and a `REGISTERS` map decouple callers from instantiation. `RegistryConnection` handles parsing the per-register connector type and connection string from environment variables, raising `RegistryConnectionError` on invalid input.

## Key claims

- Callers pass Odoo domain expressions (`pbms_domain`) and beneficiary-list IDs; the base classes compile them to SQL or DCI expressions — no raw SQL in callers.
- Two parallel base implementations exist: `RegistryDB` (SQLAlchemy on a local/remote DB) and `RegistryDCI` (DCI sync-search via the Partner API).
- Each register provides only: a `model` (SQLAlchemy), a `payload` (Pydantic schema), and DCI-specific attributes (`reg_type`, `reg_record_type`, `match_field`, `fields`, `flat()`); all registry methods are inherited.
- `RegistryInterface` defines five summary methods (async/sync) and five registry-query methods; `RegistryDB`/`RegistryDCI` implement the query methods; `<Register>Summaries` implements the summary methods.
- `RegistryConnection` is built from two env vars: `REGISTRY_ADAPTERS_<REGISTER>_CONNECTOR` and `REGISTRY_ADAPTERS_<REGISTER>_CONNECTION_STRING`. An invalid string raises `RegistryConnectionError`, which `RegistryFactory` converts into a `BGTaskException` scoped to that register.
- `computations/_dci_records.py` provides helpers (`text`, `code`, `as_bool`, `as_int`, `identifier_of_type`, `age_from_birth_date`) for implementing `flat()` in DCI connectors.
- Base SQLAlchemy models are `G2PRegistry` (register table, supplies `internal_record_id`) and `BeneficiaryListSummary` (summary table), both from `openg2p_pbms_models` / `openg2p_bg_task_models`.
- Registrant IDs in the DB connector are the model's `internal_record_id`; in the DCI connector, `match_field` is the field the Partner API filters on whose value is the PBMS-stored registrant ID.
- `flat()` on `RegistryDCI` must return `match_field` and use names that match the DB model's column names so that domains work identically on both connectors.

## Terminology introduced

- **pbms_domain** — an Odoo-style domain expression (list of `(field, operator, value)` triples) used as the query language for registry filters in PBMS.
- **RegistryInterface** — the abstract contract every register must implement, covering both summary statistics and eligibility/entitlement query methods.
- **RegistryDB** — base class implementing `RegistryInterface` methods via SQLAlchemy SQL queries against a register's table or view.
- **RegistryDCI** — base class implementing `RegistryInterface` methods via DCI sync-search calls to the Partner API.
- **`<Register>Summaries`** — per-register mixin providing summary statistics methods, shared by both DB and DCI classes of that register.
- **RegistryConnection** — parses the connector type and connection string into typed `db` or `dci` configuration objects; exposes `sync_url()` / `async_url()` for SQLAlchemy.
- **REGISTERS** — module-level map from each register name to its `(DB, DCI)` class pair.
- **RegistryFactory** — returns the correct instantiated class for a given register and connection, converting `RegistryConnectionError` into `BGTaskException`.
- **RegistryConnectionError** — raised when a connection string is empty or invalid; scoped per register.
- **`flat(record)`** — static method on `RegistryDCI` subclasses that maps a DCI `reg_record` to the register's column-name schema.

## Cross-references

- PBMS (Payments and Benefits Management System) — the parent system these connectors serve
- Partner API — external DCI sync-search endpoint used by `RegistryDCI`
- DCI (Data and Credential Infrastructure) — the protocol standard for `RegistryDCI` sync-search
- Registry Database Contract — sibling tech guide defining the SQLAlchemy model contract for `RegistryDB`
- Registry Connector README — sibling doc defining configuration format for connection strings
- `openg2p_pbms_models` — package supplying `G2PRegistry` base model
- `openg2p_bg_task_models` — package supplying `BeneficiaryListSummary`, `BeneficiaryListDetails`, `BeneficiarySearchResponsePayload`
- Staff Portal API — referenced in `get_summary()` for reading beneficiary list summaries

## Notes for synthesis

- The dual DB/DCI architecture is a key design pattern in PBMS registry connectors; entity synthesis should capture that this abstraction is what allows PBMS to query both local databases and remote DCI-compliant registries through the same interface.
- The constraint that `flat()` must use column names matching the DB model is a subtle cross-connector invariant — domains must work identically on both backends.
- The source references the "Registry Database Contract" and "Registry Connector README" as sibling documents; those should be ingested to complete the picture of the connector contract.
- `internal_record_id` is the canonical registrant ID within PBMS; its relationship to external IDs (DCI `match_field`) is load-bearing and worth surfacing in a concept page on identity resolution.
