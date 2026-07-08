---
title: Functional ID Generation — Registry Gen2 Design
type: source
slug: source-gitbook-products-registry-registry-design-functional-id-generation
sources:
  - gitbook/products/registry/registry/design/functional-id-generation.md
related:
  - entity-id-generator
  - entity-openg2p-deployment
tags:
  - registry
  - gen2
  - functional-id
  - celery
  - async
  - design
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 8abb192fa16c4bffdebfd77f009877df2381673b0bfb4f9dff7b47f7e73b9580
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/functional-id-generation
---
## Origin

GitBook design document for OpenG2P Registry Gen2, path `products/registry/registry/design/functional-id-generation.md`, dated 2026-04-10.

## Summary

Functional ID Generation is an opt-in, asynchronous, two-stage pipeline that assigns human-readable domain-specific identifiers (e.g., `FAR-00001`) to registry records after they are created via change-request approval. The feature is controlled by a per-register flag (`functional_id_generation_required` on `G2PRegisterDefinition`) and uses a Celery beat-producer + worker pattern backed by a durable queue table (`G2PFunctionalIdGenerationQueue`). Stage one (allocation) calls an external HTTP service to obtain a numeric ID, composes it with a domain-specific prefix/suffix, and writes `functional_record_id` to the register record; stage two (updation) notifies the external service that the ID is now in use. Both stages share the same retry strategy: up to five attempts, resetting to `PENDING` on transient failure and moving to `FAILED` after exhausting attempts, with failed items requiring manual intervention.

## Key claims

- The feature is **opt-in per register** via `G2PRegisterDefinition.functional_id_generation_required = true`; records in registers with this flag disabled never receive a functional ID.
- Queue items are created inside `G2PRegisterService.approve_change_request()` — only for new records, not for edit change requests; `functional_record_id` is stable across a record's lifetime.
- The queue table `g2p_functional_id_generation_queue` carries a unique constraint on `(register_id, internal_record_id)` and is the audit trail for all allocation and updation attempts, storing attempt counts, timestamps, and error codes.
- `G2PRegister.functional_record_id` is nullable: new records start null, and permanent allocation failures leave it null indefinitely.
- Domain-specific prefix/suffix logic is provided by an extension implementing `G2PIdGeneratorInterface`; the factory (`G2PIdGeneratorFactory`) discovers the implementation at runtime via `importlib`, making the core decoupled from any specific domain.
- The external ID service is called via HTTP POST to a configurable URL template `/idgenerator/{id_type}/id`; the `{id_type}` placeholder is substituted with the resolved prefix (e.g., `FAR-`).
- Beat producers run on a configurable schedule (default ~20 seconds) and process a configurable batch size (`no_of_tasks_to_process`, default 4) per cycle.
- The updation worker is explicitly marked as a placeholder (`TODO: Implement actual notification logic`) — it logs but does not yet call an external endpoint.
- `functional_record_id` carries a `UNIQUE` database constraint; duplicate allocation from the external service would cause the second database update to fail.

## Terminology introduced

- **Functional ID** — human-readable, domain-specific identifier composed as `prefix + numeric_id + suffix` (e.g., `FAR-00001`), distinct from the internal UUID `internal_record_id`.
- **G2PFunctionalIdGenerationQueue** — the durable queue ORM model tracking both allocation and updation stages for a single record's ID generation lifecycle.
- **Allocation stage** — the first pipeline stage: get domain prefix/suffix, call external service for a numeric ID, write `functional_record_id` to the register record.
- **Updation stage** — the second pipeline stage: notify the external ID service that the allocated ID is now in use.
- **Beat producer** — a Celery periodic task that polls for `PENDING` queue items and dispatches them to the appropriate worker task.
- **G2PIdGeneratorInterface** — abstract base class defining `generate_prefix_suffix(g2p_register, register_mnemonic) -> IdAffix` for domain-specific prefix/suffix logic.
- **G2PIdGeneratorFactory** — runtime factory that loads the active `G2PIdGeneratorService` from an extension package via `importlib`.
- **IdAffix** — Pydantic model carrying `prefix` and `suffix` strings returned by the ID generator.
- **ProcessStatusEnum** — state enum used for both stages: `NOT_APPLICABLE`, `PENDING`, `PROCESSING`, `COMPLETED`, `FAILED`.
- **functional_id_generation_required** — boolean flag on `G2PRegisterDefinition` that gates whether ID generation is activated for a register.

## Cross-references

- openg2p-registry-gen2-core (queue model, register base model, `G2PRegisterDefinition`, `G2PIdGeneratorInterface`, `G2PIdGeneratorFactory`)
- openg2p-registry-gen2-celery (beat producers and workers for allocation and updation)
- External Functional ID Generation Service (HTTP, configurable base URL)
- Celery Beat scheduler
- Redis (broker and result backend)
- openg2p-registry-gen2-core `G2PRegisterService.approve_change_request()` (trigger point)

## Notes for synthesis

- The **updation worker is a stub**: it logs but does not yet call an external endpoint. Entity and concept pages should reflect this as an incomplete implementation, not a finished feature.
- The design document is dated 2026-04-10 and status is marked "Implemented / Documentation" — but the placeholder TODO in the updation worker creates a contradiction between the stated status and actual completeness.
- The factory's dynamic `importlib` discovery pattern means the extension package `openg2p_registry_extensions.register_domain.id_generator` must exist at runtime; if absent, `get_id_generator()` returns `None` silently — callers must handle this null case.
- Configuration for the external service URL is split across `celery-beat-producers` config and `celery-workers` config; synthesis of the deployment entity should flag this split configuration surface.
- The document provides a complete end-to-end data flow diagram (section 11) that is useful for a flow page covering the functional ID generation path.
