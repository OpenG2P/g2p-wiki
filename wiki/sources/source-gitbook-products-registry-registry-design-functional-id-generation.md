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
  - design
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: bcc97b6d68df24189bd00d54318b9674bacc201e00db07ccbb0be7dd9fe9df9e
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/functional-id-generation
---
## Origin

GitBook page at `gitbook/products/registry/registry/design/functional-id-generation.md`, a feature design document for OpenG2P Registry Gen2, dated 2026-04-10, status: Implemented / Documentation.

## Summary

Functional ID Generation is an opt-in, asynchronous feature that automatically assigns human-readable, domain-specific identifiers (e.g., `FAR-00001`, `HH-00045`) to registry records after creation, replacing the raw UUID in the user-facing `functional_record_id` field. The feature uses a queue-based, two-stage pipeline implemented with Celery beat producers and workers: the first stage (allocation) calls an external Functional ID Generation Service via HTTP to obtain a sequential numeric ID and composes it with a domain-specific prefix/suffix; the second stage (updation) notifies the external service that the ID is now in use. Both stages are independently retried up to a configurable maximum before being marked `FAILED` and left for manual intervention. Domain-specific prefix/suffix generation is delegated to an extension-provided implementation of `G2PIdGeneratorInterface`, discovered at runtime via a factory using `importlib`. The feature is enabled per register by setting `functional_id_generation_required = true` on `G2PRegisterDefinition`, and the queue is populated only on new-record creation (via change request approval), never on edits.

## Key claims

- The feature is opt-in per register via a `functional_id_generation_required` boolean flag on `G2PRegisterDefinition`; records created before the flag was enabled may have `functional_record_id = null` indefinitely.
- Queue population occurs in the post-approval hook of `G2PRegisterService.approve_change_request()` and is guarded to run only for new records, not edits.
- A single `G2PFunctionalIdGenerationQueue` row tracks both pipeline stages sequentially; the allocation stage must complete before updation status transitions from `NOT_APPLICABLE` to `PENDING`.
- Allocation status state machine: `PENDING → PROCESSING → COMPLETED`; on error with remaining retries, resets to `PENDING`; after max retries, transitions to `FAILED`.
- Updation stage is explicitly a placeholder as of the document date — `_notify_functional_id_used` logs and exits, marked `# TODO: Implement actual notification logic`.
- Beat producers poll every ~20 seconds (default `default_beat_producer_frequency = 20`); batch size defaults to 4 items per cycle (`no_of_tasks_to_process = 4`).
- The external ID service is called via `httpx.post` at a configurable URL with path template `/idgenerator/{id_type}/id`; expected response shape is `{ "response": { "id": "<numeric>" } }`.
- `functional_record_id` carries a database-level `unique=True` constraint; if the external service allocates a duplicate (bug), the second update fails, leaving the record with the first ID.
- Failed queue items remain in the queue indefinitely and require manual operator intervention to reset or remove.
- Domain-specific prefix/suffix generation is entirely delegated to extensions: the factory dynamically imports `openg2p_registry_extensions.register_domain.id_generator.G2PIdGeneratorService` at runtime; if the module is absent, the factory returns `None` and allocation will fail.
- `worker_max_attempts` defaults to 5 and is configurable via environment variable `REGISTRY_CELERY_WORKERS_WORKER_MAX_ATTEMPTS`.
- No user-facing API currently exists to manually trigger ID generation; the document notes a potential future endpoint `/register-config/get_id_generation_queue_status` as optional.

## Terminology introduced

- **Functional ID** — A human-readable, domain-specific identifier (e.g., `FAR-00001`) assigned to a registry record, distinct from the internal UUID primary key.
- **`functional_record_id`** — The nullable, unique field on `G2PRegister` that holds the functional ID; null until allocation completes or permanently if allocation fails.
- **`functional_id_generation_required`** — Boolean flag on `G2PRegisterDefinition` that opts a register into automatic functional ID generation.
- **Allocation stage** — The first pipeline stage: resolves prefix/suffix and calls the external service to obtain a numeric ID, then writes `functional_record_id` to the record.
- **Updation stage** — The second pipeline stage: notifies the external service that an allocated ID is now in use; currently a placeholder.
- **`G2PFunctionalIdGenerationQueue`** — The SQLAlchemy model and database table that tracks both pipeline stages for each record awaiting a functional ID.
- **Beat producer** — A Celery periodic task that polls the queue for `PENDING` items and dispatches them to workers.
- **`IdAffix`** — Pydantic model with `prefix: str` and `suffix: str` returned by the domain-specific ID generator.
- **`G2PIdGeneratorInterface`** — Abstract base class defining the `generate_prefix_suffix` contract for domain-specific ID generation.
- **`G2PIdGeneratorFactory`** — Singleton `BaseService` that dynamically discovers the registered extension's `G2PIdGeneratorService` via `importlib`.
- **Register mnemonic** — A short string code for a register type (e.g., `"FARMER"`, `"HOUSEHOLD"`) used by the factory to route to the correct prefix.
- **`ProcessStatusEnum`** — Enum with values `NOT_APPLICABLE`, `PENDING`, `PROCESSING`, `COMPLETED`, `FAILED` used for both allocation and updation status fields.

## Cross-references

- OpenG2P Registry Gen2 (registry-platform)
- openg2p-registry-core (hosts queue model, interface, factory)
- Celery beat producers and workers (registry-platform/celery)
- Functional ID Generation Service (external HTTP dependency)
- Change request approval workflow (`G2PRegisterService.approve_change_request`)
- `G2PRegisterDefinition` (register metadata model)
- openg2p-registry-{domain}-extension (provides domain-specific `G2PIdGeneratorService`)

## Notes for synthesis

- The updation stage is explicitly unfinished (placeholder `# TODO`); any entity page or flow page describing this feature should flag that the second stage does not currently send a real notification.
- The document is self-described as "Implemented / Documentation" dated 2026-04-10; the allocation stage appears fully implemented but updation is partial.
- The external ID service API contract (`{ "response": { "id": "..." } }`) is assumed but not formally specified — tight coupling to an undocumented external service shape is a fragility worth noting.
- There is no documented cleanup mechanism for `COMPLETED` queue rows; the table may grow unboundedly in production.
- The factory returns `None` silently if no extension is registered, which will cause a runtime `AttributeError` in the worker (calling `.generate_prefix_suffix` on `None`); this gap in error handling is not documented.
- The unique constraint on `functional_record_id` creates a correctness risk if the external service has a bug and returns duplicate numeric IDs; the document notes this but offers no mitigation beyond trusting the external service.
