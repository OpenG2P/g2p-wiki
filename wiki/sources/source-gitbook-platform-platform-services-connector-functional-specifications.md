---
title: Connector Functional Specifications
type: source
slug: source-gitbook-platform-platform-services-connector-functional-specifications
sources:
  - gitbook/platform/platform-services/connector/functional-specifications.md
related: []
tags:
  - connector
  - pipeline
  - data-ingestion
  - transport
  - partner-trust
  - registry
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 94ae5ce98db41298d95c1b43634d9e6c40bf3500a8dcc0e4c5cfe0dd4e67fba9
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/connector/functional-specifications
---
## Origin

GitBook documentation page at `gitbook/platform/platform-services/connector/functional-specifications.md`, describing pipeline configuration, transport modes, partner trust, receive/store/deliver lifecycle, failure handling, and day-to-day operation of the OpenG2P Connector.

## Summary

The Connector is configured via pipeline records, each of which captures everything needed to handle one data source: transport type (webhook push or scheduled fetch), authentication credentials, mapping expression, validation schema, batch size, and delivery target. Data flows through a three-stage lifecycle — receive and store the raw payload, split into individual records, then deliver asynchronously via a push worker. Trust operates in both directions: inbound payloads are verified against the partner's signature or shared secret before acceptance; outbound deliveries carry the connector's own signature for the registry to verify. Failures are handled per record, with configurable retries and a dead letter queue for exhausted records. An Admin UI covers all day-to-day operations including pipeline management, fetch triggering, backlog monitoring, failed-record inspection, and replay.

## Key claims

- A pipeline is the unit of configuration; it holds all settings for one data source including transport, auth, mapping, validation, batch size, timeouts, sender, and target register.
- Two transport modes are supported: webhook (push, payload posted to a connector URL) and scheduled fetch (pull, connector reads the source on a configured interval).
- Payloads are stored verbatim before any transformation, preserving the original for tracing and replay after mapping corrections.
- Multi-record payloads are split into individual records at receive time; each record then carries its own state, attempt count, and outcome.
- The fetch worker tracks a cursor (time- or sequence-based) per pipeline so fetch runs are incremental and the source is never asked for the same records twice.
- The push worker maps each record using the pipeline's mapping expression, optionally validates against a schema, assembles a batch, and sends it to the registry Partner API in a single call.
- The delivery envelope carries the sender and target register from the pipeline, which is how the registry attributes the data to the correct partner.
- Signing deliveries to the registry is **not yet implemented**: the connector currently sends a placeholder signature; a registry with Verify Partner Signature enabled will reject batches. Full signing is planned for OpenAgriStack 1.1.0.
- Secrets are write-only: once saved they are never displayed; leaving a secret field blank during pipeline editing preserves the stored value.
- A record that fails is retried up to a configured limit; on exhaustion it moves to a dead letter queue with its error and stored payload, where an operator can inspect and replay it.
- Replay re-processes from the stored payload, so the source does not need to be contacted again after a fix.
- Pausing a pipeline stops processing without discarding configuration or history, making it the safe way to hold a source during a mapping or credential correction.

## Terminology introduced

- **Pipeline** — the unit of configuration for one data source; holds transport, auth, mapping, validation, timing, sender, and target register.
- **Transport** — the mode by which data arrives: webhook (push) or scheduled fetch (pull).
- **Fetch cursor** — the attribute and progression type (time or sequence) used to track how far a scheduled fetch has read into a source.
- **Push worker** — the background process that batches stored records and delivers them to the registry Partner API.
- **Fetch worker** — the background process that reads from a source on a configured interval and stores the result as payloads.
- **Batch size** — number of records sent to the registry in one call; the primary tuning knob for load on the registry.
- **Dead letter queue** — the holding area for records that have exhausted their retry attempts; operator-managed.
- **Correlation identifier** — the identifier the registry returns for a submitted record, linking the connector record to the change request it became in the registry.
- **Mapping expression** — the expression that reshapes each record into the registry's format before delivery.
- **Sender** — the partner the data is attributed to, as registered with the registry; set on the pipeline.
- **Target register** — the register records are delivered into; set on the pipeline.

## Cross-references

- Registry Partner API (the delivery target for all connector batches)
- Partner Management (the registry component where the connector's key must be registered as a partner, per OpenAgriStack 1.1.0 plan)
- OpenAgriStack roadmap / OpenAgriStack 1.1.0 (the milestone when proper delivery signing is planned)
- Admin UI (the operational surface for pipeline management and monitoring)

## Notes for synthesis

- The delivery-signing gap is a known, documented incomplete feature: the connector sends a placeholder signature and a JWT in `X-Signature`, but the registry does not read it. Any entity page for the Connector must flag this as a current limitation. Registries with Verify Partner Signature enabled (the default) will refuse connector batches until 1.1.0.
- The source does not describe the internal data model in full — it characterises storage (payloads, records, states, attempt counts) but does not name tables or give schema details. An entity page should point at migration files for schema specifics.
- The two trust directions (inbound partner verification, outbound connector signing) are conceptually symmetric but asymmetrically implemented: inbound verification is complete; outbound signing is not.
- Replay semantics are from the stored raw payload, not re-fetched from the source — this is a meaningful property for data lineage and should be surfaced in an entity page.
