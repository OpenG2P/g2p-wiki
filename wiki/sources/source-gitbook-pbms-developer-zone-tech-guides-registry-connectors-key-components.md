---
title: 'Registry Connectors: Key Components of RegistryInterface'
type: source
slug: >-
  source-gitbook-pbms-developer-zone-tech-guides-registry-connectors-key-components
sources:
  - >-
    gitbook/pbms/developer-zone/tech-guides/registry-connectors/key-components.md
related:
  - entity-pbms
tags:
  - pbms
  - registry-connector
  - interface
  - developer-zone
  - eligibility
  - entitlement
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 72d91f16ba41adf379a982937631add4935e9ecd0e0e84cd38c97359b83628d7
source_urls:
  - >-
    https://docs.openg2p.org/latest/pbms/developer-zone/tech-guides/registry-connectors/key-components
---
## Origin

GitBook page at `gitbook/pbms/developer-zone/tech-guides/registry-connectors/key-components.md`, part of the PBMS developer zone tech guides on registry connectors.

## Summary

This source documents the `RegistryInterface` abstract contract that registry connector implementations must satisfy in PBMS. The interface is organised into three groups: computation methods (summary and statistics), registry access methods (fetch and entitlement checks), and SQL query constructor utilities. Computations cover both async and sync variants for summary retrieval, plus eligibility and entitlement statistics updates. Registry methods fetch registrant records, check entitlement for a single registrant via dynamic SQL, and support paginated beneficiary search. SQL constructors produce SQLAlchemy `TextClause` objects for parameterized queries, following a table naming convention keyed on `target_registry`. Data models and schemas are imported from the PBMS and PBMS Background Task packages; custom implementations are expected to inherit from these parent models.

## Key claims

- `RegistryInterface` defines methods across four concerns: summary computation, eligibility/entitlement statistics, registry record access, and SQL query construction.
- Both async (`get_summary`) and sync (`get_summary_sync`) variants exist for summary retrieval, accepting different SQLAlchemy session types accordingly.
- `compute_eligibility_statistics` and `compute_entitlement_statistics` update database tables in place and return `None`.
- `get_is_registant_entitled` accepts a pre-formed `sql_query` string representing eligibility rules and returns a boolean.
- `get_entitlement_multiplier` returns an integer multiplier derived from a field or SQL expression on the registrant record.
- `search_beneficiaries` is async and returns a paginated `BeneficiarySearchResponsePayload`; default sort is `internal_record_id asc`.
- SQL constructor methods (`construct_multiplier_sql_query`, `construct_beneficiary_search_sql_query`, `construct_beneficiary_search_count_sql_query`, `construct_get_is_registrant_entitled_sql_query`) return `TextClause` or `Tuple[TextClause, Dict]` objects and rely on consistent `target_registry` table naming conventions.
- Core data models are `G2PRegistry`, `BeneficiaryListDetails`, `BeneficiaryListSummaryPayload`, `BeneficiarySearchResponsePayload`, and `Disbursement`, sourced from `openg2p-pbms-models` and `openg2p-bg-task-models`.
- Custom connector implementations must inherit from the corresponding parent model/schema classes.

## Terminology introduced

- `RegistryInterface` — abstract base class defining the contract for PBMS registry connectors.
- `target_registry` — string identifier for the registry, used as a table naming key in SQL constructors.
- `BeneficiaryListSummaryPayload` — schema returned by summary computation methods.
- `BeneficiarySearchResponsePayload` — paginated schema returned by beneficiary search.
- `G2PRegistry` — core ORM model for a registry entry.
- `BeneficiaryListDetails` — ORM/schema model for beneficiaries linked to a list.
- `bg_task_session` — SQLAlchemy session connected to the PBMS background task database (distinct from the source registry session).
- `sr_session` — SQLAlchemy session connected to the source registry database.

## Cross-references

- PBMS (OpenG2P PBMS module, `openg2p-pbms-models`)
- PBMS Background Task package (`openg2p-bg-task-models`)
- Registry connectors tech guide (parent section in PBMS developer zone)
- SQLAlchemy (external dependency: `sqlalchemy`, `sqlalchemy.ext.asyncio`)

## Notes for synthesis

- The source documents method signatures and purposes but does not show a concrete implementation example; the interface is abstract (`abc`-based).
- `search_beneficiaries` has a placeholder note for the `search_query` argument type ("Expected structure or type, e.g., dict or SQL clause"), indicating the source itself is incomplete on this point — synthesis should flag this gap.
- The typo `get_is_registant_entitled` (missing 'r' in "registrant") appears in the source; flag if cross-referencing with code to confirm whether the actual method name carries the typo.
- `Disbursement` is listed as a dependency but no method in the documented interface directly references it — its role in connector implementations is unclear from this source alone.
