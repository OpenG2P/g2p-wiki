---
title: Connector Functional Specifications
type: source
slug: source-gitbook-platform-platform-services-connector-functional-specifications
sources:
  - gitbook/platform/platform-services/connector/functional-specifications.md
related: []
tags:
  - connector
  - platform-services
  - pipeline
  - data-ingestion
  - transport
  - webhook
  - scheduled-fetch
  - odk-central
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: 8947da90093b4cba74e2923f10bdeeaa5e178a56d138b294ac27e6485546c984
source_urls:
  - >-
    https://docs.openg2p.org/platform/platform-services/connector/functional-specifications
---
## Origin

GitBook page at `gitbook/platform/platform-services/connector/functional-specifications.md` — describes how the Connector platform service is configured and how data moves through it end-to-end.

## Summary

The Connector is a platform service that moves data from external partner systems into the OpenG2P registry. Its unit of configuration is a **pipeline**, which holds everything needed to handle one source: transport type, authentication credentials, mapping expressions, delivery settings, and target register. Data arrives via two transports — webhook push or scheduled fetch — and is stored as individual records before a separate push worker batches and delivers them to the registry Partner API. Failure handling is per-record, retries are configurable, and exhausted records land in a dead letter queue where an operator can replay them. A known gap exists: delivery signing to the registry is not yet fully implemented and blocks integration with registry deployments that enforce partner signature verification.

## Key claims

- **Pipeline is the unit of configuration.** One pipeline per source; it holds transport, auth, mapping, validation schema, batch size, fetch interval, timeout settings, sender identity, and target register.
- **Two transports:** Webhook (push — partner POSTs to a pipeline URL; signature validated before accepting) and Scheduled fetch (pull — fetch worker reads from source at configured interval using a cursor to track progress).
- **Pipeline can be paused** to hold a source while a mapping or credential is corrected, without losing configuration or history.
- **Five authentication methods to sources:** None, Static token, Session (username/password exchange), OAuth2 client credentials, OAuth2 password.
- **Inbound trust:** Preferred method is partner digital signature checked against partner's public key; shared secrets remain available for simpler sources. Payloads failing verification are rejected at the edge before entering processing.
- **Outbound trust (incomplete):** The connector is meant to sign each delivery batch so the registry can verify it. Currently only a placeholder signature is sent; a JWT in `X-Signature` header is not read by the registry. Registry deployments with **Verify Partner Signature** enabled (the default) will refuse connector batches. Fix planned for OpenAgriStack 1.1.0.
- **Receiving is decoupled from delivery.** On receipt, the payload is stored verbatim and split into per-record entries; the source gets an acknowledgement immediately. The push worker delivers records later, independently.
- **Original payload is always preserved.** This enables tracing and replay after mapping corrections without re-fetching from the source.
- **Push worker batches records** up to the configured batch size (50 is cited as a reasonable default) and sends them to the registry Partner API in a single call.
- **Mapping happens at batch assembly time.** Each record is reshaped by the pipeline's mapping expression; if a validation schema is configured, the mapped record is checked before dispatch.
- **Registry response is stored per record.** Includes the correlation identifier (links connector record to registry change request) and any per-record errors.
- **Registry rejection is distinct from network failure.** Rejection requires data/config correction; network failure just needs another attempt.
- **Dead letter queue:** A record exhausting its retry count is moved to the dead letter queue with its error and stored payload, where an operator can inspect and replay it. Nothing is silently discarded.
- **Fetch cursor** tracks progress by either time or sequence on a chosen field; cursor can be reset by an operator to re-collect a source's history.
- **ODK Central integration** uses scheduled fetch with session auth (ODK Central user credential), progress tracked by submission date. Repeat groups are included; attachments (photos) are not fetched. The resulting records follow the same path as pushed records.

## Terminology introduced

- **Pipeline** — the atomic unit of connector configuration; one per external source.
- **Transport** — the mode data arrives: Webhook (push) or Scheduled fetch (pull).
- **Fetch cursor** — per-pipeline pointer tracking the last-fetched position (by time or sequence) to keep runs incremental.
- **Fetch worker** — background process that reads from pull-mode sources on a configured interval.
- **Push worker** — background process that batches waiting records and delivers them to the registry Partner API.
- **Mapping expression** — per-pipeline expression that reshapes each record into the registry's expected format before delivery.
- **Validation schema** — optional per-pipeline schema checked against each mapped record; failures hold the record back without blocking others.
- **Batch size** — number of records sent to the registry in a single Partner API call; tunable per pipeline.
- **Correlation identifier** — the identifier the registry returns for a delivered record, linking the connector-side record to the registry-side change request.
- **Dead letter queue** — holding area for records that have exhausted all retry attempts, awaiting operator inspection and replay.
- **Pausing** — pipeline state that stops processing without discarding configuration or history.
- **Replay** — reprocessing a stored record from its original payload after a fix, without contacting the source again.

## Cross-references

- Registry Partner API (the delivery endpoint for all connector batches)
- Partner Management (connector's key will need to be registered there once signing is implemented)
- ODK Central (supported as a scheduled-fetch source)
- ODK Collect (offline form collection app whose submissions reach the registry via ODK Central)
- Registry ingestion pipeline (add-and-update pipeline actions determine how a submission becomes a new registration or an update)
- Activity register (has its own ODK Central integration path; does not use the connector)
- OpenAgriStack 1.1.0 (roadmap milestone where delivery signing is planned to be completed)

## Notes for synthesis

- **Known gap, explicitly documented:** Delivery signing is incomplete. The connector sends a placeholder signature today. Registry deployments with Verify Partner Signature enabled (the default) will reject all connector deliveries. This is a material integration blocker that any entity or flow page covering the connector must surface.
- The document references two distinct background workers (fetch worker, push worker) that run on separate intervals — an entity page should model these as separate concerns.
- The pipeline's `Sender` field must match a partner registered with the registry — this creates a dependency on Partner Management configuration that is easy to miss.
- ODK Central is the only specific source platform called out in detail; the document implies others are supported but does not enumerate them.
- The document links to a registry ingestion pipeline page and an activity register page for behaviour that is out of scope here — synthesis of those pages should capture the cross-references.
