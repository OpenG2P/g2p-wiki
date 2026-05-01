---
title: Functional ID Generation — Registry Gen2 Feature Design
type: source
slug: source-gitbook-products-registry-registry-design-functional-id-generation
sources:
  - gitbook/products/registry/registry/design/functional-id-generation.md
related: []
tags:
  - registry
  - functional-id
  - async
  - celery
  - queue
  - gen2
created: 2026-05-01T00:00:00.000Z
updated: 2026-05-01T00:00:00.000Z
confidence: high
source_hash: 8abb192fa16c4bffdebfd77f009877df2381673b0bfb4f9dff7b47f7e73b9580
---
## Origin

GitBook page at `gitbook/products/registry/registry/design/functional-id-generation.md`, a feature design document for OpenG2P Registry Gen2 dated 2026-04-10, status: Implemented / Documentation.

## Summary

Functional ID Generation is a two-stage asynchronous pipeline that assigns human-readable, domain-specific identifiers (e.g., `FAR-00001`, `HH-00045`) to registry records after creation, replacing or supplementing the system UUID with a user-facing `functional_record_id`. The feature is opt-in per register, controlled by the `functional_id_generation_required` flag on `G2PRegisterDefinition`. When a change request that creates a new record is approved, the system enqueues a `G2PFunctionalIdGenerationQueue` item; Celery beat producers and workers then handle two sequential stages — **allocation** (call an external HTTP service to obtain a numeric ID, compose it with a domain-specific prefix/suffix, and write it to the register record) and **updation** (notify the external service that the ID is now in use). Both stages implement configurable retry logic (default max 5 attempts) and leave failed items in the queue for manual intervention. Domain-specific prefix/suffix logic is supplied by extensions that implement `G2PIdGeneratorInterface` and are discovered at runtime via `G2PIdGeneratorFactory` using `importlib`.

## Key claims

- The feature is **opt-in per register** via `G2PRegisterDefinition.functional_id_generation_required` (boolean, default `false`).
- Queue population is triggered inside `G2PRegisterService.approve_change_request()` only for new-record change requests; edit CRs do not re-generate IDs.
- `G2PFunctionalIdGenerationQueue` is the single queue table tracking both allocation and updation phases; one row per `(register_id, internal_record_id)` pair (unique constraint).
- The `ProcessStatusEnum` for each phase is: `NOT_APPLICABLE → PENDING → PROCESSING → COMPLETED` (or `FAILED` after max retries).
- Allocation phase: the beat producer polls `PENDING` items in batches (`no_of_tasks_to_process`, default 4), sets them to `PROCESSING`, and dispatches to `functional_id_allocation_worker`. The worker calls an external HTTP service at `functional_id_generation_url` + `id_generation_allocation_path` (e.g., `POST /idgenerator/{id_type}/id`) and expects a JSON response with `response.id` containing the numeric ID.
- After successful allocation, the queue row's `id_updation_status` is set to `PENDING`, triggering the updation stage automatically on the next beat cycle.
- Updation phase: `functional_id_updation_worker` notifies the external service that the ID is in use; the updation notification logic is currently a **placeholder** (logs but does not make an actual HTTP call).
- Both beat producers run on a configurable schedule (default ~20 seconds).
- `G2PRegister.functional_record_id` has a `unique=True` database constraint; `nullable=True` because records start without an ID and failed generation leaves it null.
- Domain extensions implement `G2PIdGeneratorInterface.generate_prefix_suffix()` returning an `IdAffix(prefix, suffix)` and are discovered dynamically from `openg2p_registry_extensions.register_domain.id_generator.G2PIdGeneratorService`.
- Key configuration variables: `functional_id_generation_url`, `id_generation_allocation_path`, `worker_max_attempts` (default 5), `no_of_tasks_to_process` (default 4), beat producer frequencies.
- The `GET /register-data/get_subject_record` API surface will include `functional_record_id` once generation completes; no user-facing API exists to manually trigger ID generation.

## Terminology introduced

- **Functional ID** — a human-readable, domain-specific identifier (e.g., `FAR-00001`) assigned to a registry record, distinct from the system UUID (`internal_record_id`).
- **`functional_record_id`** — the field on `G2PRegister` that stores the composed human-readable ID.
- **`G2PFunctionalIdGenerationQueue`** — the queue table tracking both allocation and updation processing state for each record.
- **Allocation stage** — the first processing phase: obtaining a numeric ID from the external service and writing `functional_record_id` to the register record.
- **Updation stage** — the second processing phase: notifying the external service that an allocated ID is now in use.
- **Beat producer** — a Celery task scheduled periodically by Celery Beat that polls for pending queue items and dispatches them to workers.
- **`IdAffix`** — a Pydantic data class with `prefix` and `suffix` fields returned by the domain ID generator.
- **`G2PIdGeneratorInterface`** — the abstract base class that domain extensions implement to supply prefix/suffix logic.
- **`G2PIdGeneratorFactory`** — a `BaseService` singleton that dynamically loads the domain's `G2PIdGeneratorService` via `importlib` at runtime.
- **`functional_id_generation_required`** — the boolean flag on `G2PRegisterDefinition` that enables the feature for a specific register.
- **`ProcessStatusEnum`** — the status enum (`NOT_APPLICABLE`, `PENDING`, `PROCESSING`, `COMPLETED`, `FAILED`) used for both allocation and updation phases.

## Cross-references

- OpenG2P Registry Gen2 core (`openg2p-registry-gen2-core`) — defines the queue model, register model, interface, and factory
- OpenG2P Registry Gen2 Celery workers (`openg2p-registry-gen2-celery`) — houses the beat producers and allocation/updation workers
- OpenG2P Registry Gen2 Celery beat producers (`celery-beat-producers`) — contains beat schedule configuration
- `G2PRegisterService` — the service whose `approve_change_request()` method triggers queue population
- `G2PRegisterDefinition` — register metadata model carrying the `functional_id_generation_required` flag
- External Functional ID Generation Service — an external HTTP service responsible for allocating sequential numeric IDs per `id_type` prefix
- Celery and Redis — the task queue infrastructure (broker and backend)
- Domain-specific registry extensions (e.g., `openg2p-registry-{domain}-extension`) — provide `G2PIdGeneratorService` implementations

## Notes for synthesis

- The updation worker's `_notify_functional_id_used()` is explicitly marked as a **placeholder** with a `TODO` comment; the actual HTTP notification to the external service is not yet implemented. Entity synthesis should flag this as a known incomplete area.
- The document references `openg2p-registry-gen2-core` and `openg2p-registry-gen2-celery` as separate packages/repositories; the exact repo boundary is implied but not explicitly named — cross-reference against repo-level sources to confirm.
- Configuration variable names include a `REGISTRY_CELERY_WORKERS_` prefix for environment variable overrides (e.g., `REGISTRY_CELERY_WORKERS_WORKER_MAX_ATTEMPTS`); the full prefix convention should be verified against actual config files.
- The document states the external ID service should be "stateless and deterministic" to avoid duplicate ID allocation, but the registry itself has no idempotency guard at the external service call level — this is a known risk noted in section 14.
- The `id_generation_updation_path` config value (`/idgenerator/mark-used`) is listed in the configuration checklist as "TBD", corroborating the placeholder status of the updation worker.
