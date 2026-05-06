---
title: 'Registry Design: Functional ID Generation'
type: source
slug: source-gitbook-products-registry-registry-design-functional-id-generation
sources:
  - gitbook/products/registry/registry/design/functional-id-generation.md
related:
  - concept-functional-id-generation
  - entity-openg2p-registry-gen2-celery
  - entity-openg2p-registry-gen2-core
tags:
  - registry
  - functional-id
  - gen2
  - celery
  - async
  - design
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 8abb192fa16c4bffdebfd77f009877df2381673b0bfb4f9dff7b47f7e73b9580
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/functional-id-generation
---
## Origin

GitBook page at `gitbook/products/registry/registry/design/functional-id-generation.md`, a feature design document for the OpenG2P Registry Gen2 project dated 2026-04-10, status: Implemented / Documentation.

## Summary

Functional ID Generation is an opt-in, asynchronous two-stage pipeline that assigns human-readable, domain-specific identifiers (e.g., `FAR-00001`, `HH-00045`) to registry records in place of system-generated UUIDs. It is enabled per register via a flag on `G2PRegisterDefinition` and triggered automatically when a change request creating a new record is approved. The pipeline uses Celery Beat producers and workers: an allocation stage calls an external HTTP service to obtain a numeric ID, composes it with a domain-specific prefix/suffix, and writes it to the record; an updation stage then notifies the external service that the ID is in use. Both stages have configurable retry logic (default five attempts) and a persistent queue table (`g2p_functional_id_generation_queue`) that tracks all attempts, timestamps, and error codes. Domain-specific prefix/suffix logic is provided by an extension implementing `G2PIdGeneratorInterface`, discovered at runtime via `importlib`.

## Key claims

- The feature is opt-in per register; it is controlled by `functional_id_generation_required: bool` on `G2PRegisterDefinition`.
- Queue items are inserted in the post-approval hook of `G2PRegisterService.approve_change_request()` only for new-record change requests, not edits; `functional_record_id` is stable for a record's lifetime.
- The `g2p_functional_id_generation_queue` table tracks both allocation and updation stages in a single row, with separate status, attempt count, timestamp, and error-code columns for each stage.
- Valid status values are `NOT_APPLICABLE`, `PENDING`, `PROCESSING`, `COMPLETED`, and `FAILED`; the updation stage starts as `NOT_APPLICABLE` and transitions to `PENDING` only after allocation completes.
- The allocation worker calls an external Functional ID Generation Service via `HTTP POST` to `{functional_id_generation_url}{id_generation_allocation_path}` where `{id_type}` is replaced with the resolved prefix; expected response shape is `{ "response": { "id": "00001" } }`.
- The composed functional ID is `prefix + numeric_id + suffix` (e.g., `"FAR-" + "00001" + "" = "FAR-00001"`).
- `G2PRegister.functional_record_id` carries a `unique=True` database constraint; records without an ID (new, pre-feature, or failed) hold `null`.
- Beat producers run on a configurable schedule (default ~20 seconds) and process up to `no_of_tasks_to_process` items (default 4) per cycle.
- Retry strategy: on error, attempt count increments and status resets to `PENDING` until `worker_max_attempts` (default 5) is reached, after which status is set to `FAILED` and manual intervention is required.
- The updation worker's `_notify_functional_id_used` function is explicitly marked as a placeholder with a `TODO` for actual notification logic.
- Domain-specific ID generation is resolved via `G2PIdGeneratorFactory`, which dynamically imports `openg2p_registry_extensions.register_domain.id_generator.G2PIdGeneratorService` at runtime; if the module is absent, the factory returns `None`.
- The only user-facing API change is that `GET /register-data/get_subject_record` will now return a populated `functional_record_id`; no public API exists to manually trigger ID generation.

## Terminology introduced

- **Functional ID** — a human-readable, domain-specific record identifier (e.g., `FAR-00001`) composed of a prefix, a sequential numeric ID, and an optional suffix; distinct from the internal UUID (`internal_record_id`).
- **Functional ID Generation Queue** (`g2p_functional_id_generation_queue`) — the database table that serves as the durable work queue for both allocation and updation pipeline stages.
- **Allocation stage** — the first pipeline stage: obtains a numeric ID from the external service and writes `functional_record_id` to the register record.
- **Updation stage** — the second pipeline stage: notifies the external service that the allocated ID is in use.
- **Beat producer** — a Celery Beat periodic task that polls the queue for `PENDING` items and dispatches them to the corresponding worker task.
- **`G2PIdGeneratorInterface`** — the abstract base class that extension implementations must satisfy to provide domain-specific prefix/suffix logic.
- **`IdAffix`** — a Pydantic model with `prefix: str` and `suffix: str` returned by `generate_prefix_suffix`.
- **`G2PIdGeneratorFactory`** — a `BaseService` singleton that resolves the runtime `G2PIdGeneratorInterface` implementation from extensions via `importlib`.
- **`functional_id_generation_required`** — the boolean flag on `G2PRegisterDefinition` that enables the feature for a register.

## Cross-references

- OpenG2P Registry Gen2 core module (`openg2p-registry-gen2-core`) — hosts the queue model, interface definitions, and `G2PRegisterService`
- OpenG2P Registry Gen2 Celery workers and beat-producers packages — host all task implementations
- External Functional ID Generation Service — an HTTP service (e.g., MOSIP-compatible or custom) called for numeric ID allocation
- Celery and Celery Beat — the task queue and scheduler infrastructure
- Change request approval workflow (`G2PRegisterService.approve_change_request`) — the trigger point for queue population
- Registry extension packages (e.g., farmer extension) — provide concrete `G2PIdGeneratorService` implementations

## Notes for synthesis

- The updation worker is explicitly a placeholder; actual notification logic is not yet implemented. Any entity or concept page for this feature should flag that the updation stage is incomplete as of 2026-04-10.
- The factory returns `None` when no extension is installed; the allocation worker's behavior in that case (whether it raises or silently skips) is not specified in the document — a gap worth tracking.
- The document does not clarify how `_get_register_class(register_mnemonic)` resolves the concrete ORM model class from a mnemonic string; this mapping is an implicit registry that synthesis passes should surface.
- Configuration for the updation path (`id_generation_updation_path`) is listed as `"TBD"` in the checklist, reinforcing that the updation stage is not fully designed.
- The unique constraint on `functional_record_id` creates a potential race condition if the external service allocates the same ID twice; the document notes this as a risk and advises the external service to be stateless and deterministic, but provides no safeguard within the registry itself.
