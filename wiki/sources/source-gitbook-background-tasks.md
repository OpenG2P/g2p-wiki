---
title: "Background Tasks Infrastructure (Registry Developer Zone)"
type: source
slug: source-gitbook-background-tasks
sources: [gitbook/products/registry/registry/social-registry/developer-zone/background-tasks.md]
related: []
tags: [registry, background-tasks, celery, async, developer-zone]
created: 2026-05-01
updated: 2026-05-01
confidence: medium
---

## Origin

GitBook page at `gitbook/products/registry/registry/social-registry/developer-zone/background-tasks.md`, part of the OpenG2P Social Registry developer documentation.

## Summary

This source describes the background task infrastructure available within the OpenG2P Social Registry (Odoo-based). Long-duration operations are executed asynchronously via Celery workers. Tasks are initiated by inserting records into the `g2p_que_background_task` database table, which serves as the queue. Each task record carries a worker type, a payload, a status, and retry/audit metadata. A model worker named `EXAMPLE_WORKER` is provided as a baseline for developers implementing new business logic.

## Key claims

- Long-duration tasks in the Social Registry are handled via an asynchronous background task infrastructure.
- Tasks are initiated by inserting a record into the `g2p_que_background_task` table.
- Each task has a `worker_type` field that determines which dedicated Celery worker picks it up.
- The `worker_payload` field is the integration contract between the Odoo registry application and the Celery worker module; the worker uses it to drive business logic and write results back to the Odoo-registry database.
- Task status values are: `PENDING`, `COMPLETE`, `FAILED`.
- The table tracks `queued_datetime`, `number_of_attempts`, `last_attempt_datetime`, and `last_attempt_error_code` for observability and retry auditing.
- A model/example Celery worker named `EXAMPLE_WORKER` is provided in the baseline for developers to reference.
- A Miro board diagram illustrates the background process flow (URL embedded in source but not reproducible here).

## Terminology introduced

- **g2p_que_background_task** — the database table used as the task queue for asynchronous background jobs in the Social Registry.
- **worker_type** — a field identifying which dedicated Celery worker should process a given task.
- **worker_payload** — the data payload passed from the Odoo registry application to the Celery worker; drives the worker's business logic.
- **EXAMPLE_WORKER** — a baseline model Celery worker provided for developer reference.

## Cross-references

- Social Registry (OpenG2P Registry module, Odoo-based)
- Celery (external task queue framework used as the worker runtime)

## Notes for synthesis

- The source is sparse: it lists the table schema and references an external Miro diagram for the process flow, but the Miro board is not captured in the raw content and cannot be cited.
- No information is given about retry policies, maximum attempt limits, or how failed tasks are remediated.
- No code examples or Celery worker registration details are included beyond the existence of `EXAMPLE_WORKER`.
- The relationship between `worker_type` values and actual worker module paths/class names is not documented here.
