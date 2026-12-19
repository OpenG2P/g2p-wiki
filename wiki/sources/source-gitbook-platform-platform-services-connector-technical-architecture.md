---
title: 'Connector Service: Technical Architecture'
type: source
slug: source-gitbook-platform-platform-services-connector-technical-architecture
sources:
  - gitbook/platform/platform-services/connector/technical-architecture.md
related: []
tags:
  - connector
  - platform-services
  - architecture
  - workers
  - task-queue
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 0efc45525ffbf0e0a08c650c8d5a636b68bb1ddea7de6c00ae854cf5c6d7cd0a
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/connector/technical-architecture
---
## Origin

GitBook page at `gitbook/platform/platform-services/connector/technical-architecture.md`, part of the OpenG2P platform services documentation for the Connector Service.

## Summary

The Connector Service is composed of seven components: an Admin UI, a Service API, a fetch worker, a push worker, a job scheduler, a connector database, and a task queue. Data flows into the database from two paths — pushed payloads via the Service API and polled data via the fetch worker — and the push worker drains it toward the registry. The database and task queue serve distinct roles: the database holds actual data and state, while the task queue holds only brief job-dispatch instructions that decouple the scheduler from the workers. The fetch and push workers are intentionally separate so that registry outages delay delivery without interrupting collection, and large imports do not burst traffic at the registry. The connector database stores pipeline configuration, raw received payloads (retention is configurable due to personal data), broken-out records with state and attempt count, run history, duplicate-suppression keys, fetch cursors, and dead-letter entries.

## Key claims

- The connector database is the single place where data waits, enabling receive and send to run at independent speeds.
- The task queue holds only job instructions (e.g., "fetch pipeline X now"); workers read the actual data from the database.
- The fetch worker never contacts the registry; the push worker never contacts a source — they are strictly separated.
- A registry outage delays delivery but never causes a source to be missed, because the fetch worker runs on its own interval regardless.
- Both workers take jobs from the same task queue and can be scaled independently (more fetch workers for many sources, more push workers for delivery backlog).
- Signing of outbound batches with the connector key is noted as not yet finished.
- Storage of received payloads is configurable because payloads may carry personal data and retention policy belongs to the deployment.
- Dead-letter entries hold records that exhausted all retry attempts, with their error details, for manual review and replay.
- Diagram sources are maintained as draw.io files in `.gitbook/assets` alongside PNG exports.

## Terminology introduced

- **Fetch worker** — background worker that reads from configured sources and writes collected data to the connector database; never contacts the registry.
- **Push worker** — background worker that reads pending records from the database, batches them, signs the batch with the connector key, and sends to the registry; never contacts a source.
- **Job scheduler** — starts both workers at their configured intervals by posting job messages to the task queue.
- **Task queue** — holds short job-dispatch instructions only; workers pull the next job when free, enabling independent scaling and restart without work loss.
- **Dead letter entries** — records that have exhausted their retry attempts, stored with error detail for review and replay.
- **Fetch positions / cursors** — stored per pipeline to allow incremental fetch to resume from where it left off.
- **Duplicate keys** — stored set of already-processed record keys used to prevent double-delivery.

## Cross-references

- Connector Service (platform service within OpenG2P platform)
- Social Registry (the registry that the push worker delivers records to)
- Connector Admin UI (operator-facing web application for pipeline management)
- Functional Specifications (linked for the note that connector-key signing is not yet finished)

## Notes for synthesis

- The signing of outbound batches is explicitly flagged as incomplete; the entity page for the Connector should note this as an in-progress capability.
- The document does not specify which task queue technology is used (e.g., Redis, RabbitMQ, Postgres-backed); this is a gap worth flagging.
- Pipeline configuration fields enumerated in the storage table (source, transport, authentication, mapping, sender, target register, intervals, timeouts, cursor, batch size) are a useful signal for the data model section of an entity page but should not be duplicated verbatim.
