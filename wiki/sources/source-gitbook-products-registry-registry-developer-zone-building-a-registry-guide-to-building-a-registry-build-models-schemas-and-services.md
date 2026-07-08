---
title: 'Build Models, Schemas and Services — Registry Developer Guide'
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-building-a-registry-guide-to-building-a-registry-build-models-schemas-and-services
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/building-a-registry/guide-to-building-a-registry/build-models-schemas-and-services.md
related:
  - entity-national-social-registry
tags:
  - registry
  - developer-guide
  - orm
  - pydantic
  - domain-service
  - hierarchy
  - mixin
  - ingestion
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 0b6447b84b7f3ae7a86f0862fc13915d7cec4e9bebdbc6f49a452d78719b1c18
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/building-a-registry/guide-to-building-a-registry/build-models-schemas-and-services
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/building-a-registry/guide-to-building-a-registry/build-models-schemas-and-services.md`, part of the Registry developer zone guide to building a custom register.

## Summary

This source describes the six-class set that every register mnemonic requires: a domain trait mixin, a live ORM model, a history twin, an intake staging twin, three Pydantic schemas, and a domain service class. Platform mixins (`G2PRegister`, `G2PPerson`, `G2PGeo`) supply shared columns; the developer adds only programme-specific fields in the trait mixin. The domain service class exposes five hook methods (`validate_domain_attributes`, `construct_record_name`, `construct_search_text`, `post_approve`, `post_ingest`) that the platform calls at well-defined lifecycle points. Register hierarchies are defined in Postgres metadata via `master_register_id`, and hook invocation is per-register-only — cross-register rollups must be implemented in the child domain service that triggers the side effect, not in the parent's service. `CORE_TABLE` registers are a lighter variant requiring only seed metadata and an optional score compute service.

## Key claims

- Each register mnemonic requires exactly six classes: `G2P{DomainTrait}`, `G2PRegister{Mnemonic}`, `G2PRegisterHistory{Mnemonic}`, `G2PIntakeForm{Mnemonic}`, three Pydantic schemas, and `G2PRegisterDomainService{Mnemonic}`.
- `CORE_TABLE` registers (e.g. `Score`) are an exception — they use the core ORM and require only seed metadata plus an optional `G2PScoreComputeService{Type}`.
- The domain trait mixin carries programme-specific columns only; it must not include `__tablename__`.
- Live ORM models compose by multi-inheriting from `G2PRegister`, `G2PPerson`, `G2PGeo`, and the domain trait; history and intake models swap in their respective platform base classes.
- Child TABLE registers typically drop the person/geo mixins; the parent link is expressed via the inherited `link_internal_record_id` column.
- Register hierarchy is encoded in Postgres in `g2p_register_definitions` via `master_register_id` (NULL = root), `register_purpose` (REGISTER or TABLE), and `register_rank` (ordering hint).
- `G2PRegisterHierarchicalService` walks the hierarchy tree using `master_register_id` and `link_internal_record_id`.
- Platform invokes `post_approve` and `post_ingest` only on the domain service for the register currently being saved — hooks do not bubble up the tree.
- Cross-register side effects (e.g. a child save updating a parent aggregate field) must be placed in the child domain service, not the parent's.
- `validate_domain_attributes` runs at API controller time before save; it must not cause DB side effects.
- `post_ingest` is called by the Celery ingestion worker after pipeline insert; `post_approve` is called after an approval commit.
- Multi-step intake requiring parent linking overrides `get_link_internal_record_id` on the intake model.
- Change-request attribute validation rules are stored as metadata JSON in Postgres; Pydantic schemas serve API consistency rather than being the authoritative validation source.
- Score compute services (`G2PScoreComputeService{ScoreType}`) are invoked by the Celery `score_compute_worker` keyed on `score_type` metadata.
- Enricher classes must implement `G2PPayloadEnricherInterface.enrich()` and their class name must match the ingestion semantic pattern SQL.
- All classes must be exported from the package `__init__.py`; there is no `app.py` registration step.

## Terminology introduced

- **Register mnemonic** — the short name (e.g. `Household`, `Individual`) that identifies a register type; used as a class-name suffix and resolved by Core at runtime.
- **Domain trait mixin** (`G2P{DomainTrait}`) — a mixin class holding only programme-specific columns, composed into live, history, and intake ORM models.
- **History twin** (`G2PRegisterHistory{Mnemonic}`) — ORM model mirroring the live model but backed by the history table; managed by the platform.
- **Intake staging twin** (`G2PIntakeForm{Mnemonic}`) — ORM model for pre-approval staging of incoming records.
- **Domain service** (`G2PRegisterDomainService{Mnemonic}`) — the hook class implementing validation, display, and post-event logic for a register.
- **CORE_TABLE register** — a register variant that reuses core ORM with no custom live/history/intake models; lighter setup, used for derived data like scores.
- **`post_approve` / `post_ingest`** — lifecycle hooks on the domain service, invoked by the platform at approval commit and after Celery ingestion respectively.
- **`validate_domain_attributes`** — domain service hook for field-level validation at API time, before any DB write.
- **`master_register_id`** — Postgres column defining the immediate parent register; NULL indicates a root subject register.
- **`register_purpose`** — metadata column distinguishing `REGISTER` (subject or nested subject) from `TABLE` (child table register).
- **`register_rank`** — metadata ordering hint indicating proximity to the root in a register hierarchy.
- **`link_internal_record_id`** — platform-supplied column on ORM models linking a child record to its parent register row.
- **`G2PRegisterHierarchicalService`** — platform service that traverses the register hierarchy tree.
- **`G2PScoreComputeService{ScoreType}`** — optional service for computed scores, invoked by the Celery `score_compute_worker`.
- **`G2PPayloadEnricherInterface`** — interface that enricher classes must implement; class name must match ingestion semantic pattern SQL.

## Cross-references

- National Social Registry (NSR) — referenced as an example implementation demonstrating the Household/Individual/TABLE hierarchy and concrete hook placements.
- Registry Core (`openg2p_registry_core`) — provides the platform base ORM classes, schema bases, and the hierarchical service.
- Celery ingestion worker — invokes `post_ingest` hooks and score compute services.
- Change-request controller — invokes `validate_domain_attributes` before save.
- Postgres `g2p_register_definitions` table — stores register hierarchy metadata.

## Notes for synthesis

- The hook placement rule (side effects belong in the child service, not the parent) is a non-obvious design constraint that would not be recoverable from code alone — high value for entity and concept pages covering the registry extension model.
- The `CORE_TABLE` exception to the six-class rule needs to be surfaced wherever the six-class set is described as the standard.
- The statement that Pydantic schema validation is secondary to metadata JSON rules in Postgres is a potential confusion point for developers expecting schema-level enforcement.
- No file paths to actual NSR implementation are given; the reference to the NSR implementation page should be resolved by the cross-repo synthesis pass.
