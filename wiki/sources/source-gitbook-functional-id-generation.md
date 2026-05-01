---
title: "Functional ID Generation — Feature Design Document"
type: source
slug: source-gitbook-functional-id-generation
sources: [gitbook/products/registry/registry/design/functional-id-generation.md]
related: []
tags: [registry, functional-id, async, celery, gen2, queue, design]
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook page at `gitbook/products/registry/registry/design/functional-id-generation.md`, part of the OpenG2P Registry Gen2 design documentation, dated 2026-04-10, status "Implemented / Documentation."

## Summary

This document is a feature design specification for Functional ID Generation in the OpenG2P Registry Gen2. It describes a two-stage asynchronous pipeline — allocation and updation — that assigns human-readable, domain-specific identifiers (e.g., `FAR-00001`) to registry records after creation, replacing the system UUID as the user-facing identifier. The feature is opt-in per register, controlled by a boolean flag on the register definition. Allocation calls an external Functional ID Generation Service via HTTP to obtain a numeric ID, which is composed with a domain-specific prefix and suffix provided by an extension-supplied generator; the updation stage then notifies that service that the ID is in use. Both stages use Celery beat producers and workers with configurable retry logic, and all processing state is persisted in a dedicated queue table (`G2PFunctionalIdGenerationQueue`).

## Key claims

- The feature is opt-in per register via the `functional_id_generation_required` boolean on `G2PRegisterDefinition`; it defaults to `false`.
- IDs are generated asynchronously — the API returns immediately and the record receives its functional ID within seconds via background processing.
- The two stages are strictly sequential: allocation must complete before updation begins; the allocation worker sets `id_updation_status = PENDING` upon success to trigger the second stage.
- The queue is populated in the post-approval hook of `G2PRegisterService.approve_change_request()`, only for new record creation — edits to existing records do not trigger re-generation and `functional_record_id` remains stable across a record's lifetime.
- Domain-specific prefix/suffix generation is fully delegated to extension implementations of `G2PIdGeneratorInterface`, discovered at runtime via `importlib` from `openg2p_registry_extensions.register_domain.id_generator.G2PIdGeneratorService`.
- `functional_record_id` carries a `unique=True` database constraint on the `G2PRegister` base model and is `nullable=True` until generation completes or permanently fails.
- Each stage tracks retry count independently; after reaching `worker_max_attempts` (default 5) the status is set to `FAILED` and the item remains in the queue for manual intervention.
- Beat producers poll for `PENDING` items on a configurable schedule defaulting to approximately 20 seconds; batch size per cycle is configurable via `no_of_tasks_to_process` (default 4).
- The external ID allocation service is called via HTTP POST at a URL composed from `functional_id_generation_url` and `id_generation_allocation_path`, with the `{id_type}` placeholder replaced by the resolved prefix (e.g., `FAR-`); the expected response shape is `{ "response": { "id": "00001" } }`.
- The updation worker's `_notify_functional_id_used` function is explicitly a placeholder with a `# TODO` comment — no real HTTP call to the external service is made in the updation stage as of this document.
- The unique constraint on `functional_record_id` makes retries safe (upsert semantics) but means a duplicate allocation from the external service would fail on the second database write.

## Terminology introduced

- **Functional ID** — human-readable, domain-specific identifier (e.g., `FAR-00001`) assigned to a registry record, distinct from the system UUID (`internal_record_id`).
- **functional_record_id** — the field on `G2PRegister` that stores the functional ID; nullable until generation completes or fails permanently.
- **G2PFunctionalIdGenerationQueue** — two-stage queue table that tracks allocation and updation phases for each record, with status, attempt count, timestamp, and error code per stage.
- **ProcessStatusEnum** — status enum with values `NOT_APPLICABLE`, `PENDING`, `PROCESSING`, `COMPLETED`, `FAILED` used to track each pipeline stage independently.
- **Allocation stage** — first pipeline stage: resolves prefix/suffix, calls the external service for a numeric ID, composes the functional ID, and writes it to the register record.
- **Updation stage** — second pipeline stage: notifies the external ID service that the allocated ID is now in use; currently a placeholder.
- **IdAffix** — Pydantic data class with `prefix` and `suffix` string fields, returned by the domain-specific ID generator to the allocation worker.
- **G2PIdGeneratorInterface** — abstract base class that extension-supplied generator services must implement, exposing `generate_prefix_suffix(g2p_register, register_mnemonic) -> IdAffix`.
- **G2PIdGeneratorFactory** — singleton `BaseService` that dynamically loads and returns the extension-provided `G2PIdGeneratorService` via `importlib`.
- **Beat producer** — a Celery periodic task that polls the queue for items in a given status and dispatches them to the corresponding Celery worker.
- **functional_id_generation_required** — boolean flag on `G2PRegisterDefinition` that enables ID generation for a specific register.

## Cross-references

- OpenG2P Registry Gen2 core module (openg2p-registry-gen2-core)
- OpenG2P Registry Gen2 Celery module (openg2p-registry-gen2-celery)
- G2PRegisterService and its `approve_change_request` method
- G2PRegisterDefinition (register metadata model)
- G2PRegister base model
- Change Request workflow in the Registry
- Celery and Celery Beat (task scheduling and async processing infrastructure)
- External Functional ID Generation Service (HTTP dependency, not an OpenG2P component)
- Domain-specific registry extensions (e.g., openg2p-registry-farmer-extension)

## Notes for synthesis

- The updation stage is incomplete as of the document date — `_notify_functional_id_used` logs and returns without calling any endpoint. Entity pages for Registry Gen2 should flag this gap explicitly.
- Source file paths referenced in the document (e.g., `openg2p-registry-gen2-core/.../models/g2p_functional_id_generation_queue.py`) are design-document assertions, not verified against actual repo structure; entity synthesis should confirm paths against ingested repo content.
- No other ingested sources currently describe this feature; there is no cross-source validation possible at this time.
- The document's status field ("Implemented / Documentation") and date (2026-04-10) suggest the feature is shipped, but the updation placeholder introduces a functional gap that warrants a `needs-review` flag on any entity page section covering updation behaviour.
