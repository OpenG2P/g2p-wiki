---
title: 'Build Models, Schemas and Services — Registry Developer Guide'
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-building-a-registry-guide-to-building-a-registry-build-models-schemas-and-services
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/building-a-registry/guide-to-building-a-registry/build-models-schemas-and-services.md
related: []
tags:
  - registry
  - developer-guide
  - orm
  - pydantic
  - domain-service
  - gen2
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 7ed5b646699135b46a435c454473162de8c5fbb35c905df9b007a8253f9e685d
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/building-a-registry/guide-to-building-a-registry/build-models-schemas-and-services
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/building-a-registry/guide-to-building-a-registry/build-models-schemas-and-services.md` — part of the Registry Gen2 developer guide series on building a custom registry.

## Summary

This guide describes the six-class set that every register mnemonic must implement: a domain trait mixin, a live ORM model, a history twin, an intake staging twin, three Pydantic schemas, and a domain service. Platform mixins supply IDs, audit fields, person/geo columns, and the parent-link column; the developer's trait mixin adds programme-specific columns only. The domain service is the primary extension point where core calls back into the implementation for validation, display-string construction, post-approval side effects, and post-ingest bulk-load follow-up. `CORE_TABLE` registers (e.g. `Score`) are a lighter variant that only requires seeding metadata and optionally a compute service. Child TABLE registers often omit person/geo mixins and rely on `link_internal_record_id` to attach to a parent.

## Key claims

- Each register mnemonic requires exactly six artefacts: `G2P{DomainTrait}` mixin, `G2PRegister{Mnemonic}` live ORM, `G2PRegisterHistory{Mnemonic}` history twin, `G2PIntakeForm{Mnemonic}` intake staging twin, three Pydantic schemas, and `G2PRegisterDomainService{Mnemonic}`.
- The domain trait class carries domain-specific columns only and has no `__tablename__`; the live ORM model declares `__tablename__` and composes platform mixins (`G2PRegister`, `G2PPerson`, `G2PGeo`) with the trait.
- History models substitute `G2PRegisterHistory` and history mixins; intake models use `G2PIntakeForm` with the same domain trait.
- `G2PRegisterDomainService{Mnemonic}` exposes five hook methods called by core: `validate_domain_attributes`, `construct_record_name`, `construct_search_text`, `post_approve`, and `post_ingest`.
- `validate_domain_attributes` runs on the API controller before save; `post_approve` runs after approval commit; `post_ingest` runs in the Celery worker after pipeline insert.
- Change-request attribute validation rules are read from metadata JSON in Postgres; Pydantic schemas serve API consistency and developer clarity but do not drive validation logic at runtime.
- Multi-step intake (parent + child register) requires overriding `get_link_internal_record_id` on the intake model to resolve the parent register UUID.
- `CORE_TABLE` registers use the core ORM directly; only metadata seeding and an optional `G2PScoreComputeService{Type}` are needed.
- Optional enrichers implement `G2PPayloadEnricherInterface.enrich()`; class name must match the ingestion semantic pattern SQL.
- All classes must be exported from the package `__init__.py`; there is no `app.py` registration step.
- Every custom model must be included in the extension's `migrate_database()` call.

## Terminology introduced

- **Register mnemonic** — the short identifier (e.g. `FarmerReg`) that names a specific register type; used as a suffix in all class names and as a lookup key at runtime.
- **Domain trait** (`G2P{DomainTrait}`) — a Python mixin carrying only programme-specific ORM columns; composed into live, history, and intake models.
- **History twin** (`G2PRegisterHistory{Mnemonic}`) — the ORM model for the audit/history table that shadows the live register table.
- **Intake staging twin** (`G2PIntakeForm{Mnemonic}`) — the ORM model for the intake staging table used during multi-step intake flows.
- **`CORE_TABLE` register** — a register type (e.g. `Score`) that reuses the core ORM table rather than declaring its own; requires only metadata seeding.
- **`link_internal_record_id`** — the inherited column on child TABLE registers that links a child row to its approved parent register record.
- **`G2PRegisterDomainService{Mnemonic}`** — the domain service class that core calls back into for validation, display strings, and lifecycle hooks.
- **`G2PScoreComputeService{Type}`** — optional service invoked by the Celery `score_compute_worker` for score types defined in metadata.
- **`G2PPayloadEnricherInterface`** — the interface that optional enricher classes must implement; matched to ingestion pipelines via semantic pattern SQL.

## Cross-references

- Registry Gen2 core (`openg2p_registry_core`) — supplies `G2PRegister`, `G2PPerson`, `G2PGeo`, `G2PRegisterHistory`, `G2PIntakeForm` platform mixins and schema bases.
- Registry Gen2 Celery worker — invokes `post_ingest` hook and `G2PScoreComputeService` compute workers.
- Registry Gen2 change-request API controller — invokes `validate_domain_attributes` and constructs CR payloads using `construct_record_name` / `construct_search_text`.
- Registry Gen2 approval workflow — invokes `post_approve` after approval commit.
- Registry Gen2 ingestion pipeline — matches enricher class names via semantic pattern SQL in Postgres metadata.

## Notes for synthesis

- This page is one step in a multi-page developer guide; it assumes prior steps (registry metadata registration, `app.py` wiring) are already done and points to a checklist at the end — synthesis should chain this with adjacent guide pages.
- The claim that "Pydantic schemas still matter for API consistency" while "validation rules are read from metadata JSON" is a mild tension worth noting: the runtime validation source of truth is Postgres metadata, not the schema classes.
- The page does not specify what `migrate_database()` looks like or where it is called; entity pages for the core and extension packages should document that hook's contract.
