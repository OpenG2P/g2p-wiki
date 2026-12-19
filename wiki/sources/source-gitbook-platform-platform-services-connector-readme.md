---
title: 'Connector: README (GitBook)'
type: source
slug: source-gitbook-platform-platform-services-connector-readme
sources:
  - gitbook/platform/platform-services/connector/README.md
related: []
tags:
  - connector
  - registry
  - ingestion
  - integration
  - pipeline
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 17b73ff4b1ae180750ce20b46894c18072914414ebb9dad06d2382407394f631
source_urls:
  - 'https://docs.openg2p.org/latest/platform/platform-services/connector'
---
## Origin

GitBook page at `gitbook/platform/platform-services/connector/README.md` — the top-level overview of the Connector platform service.

## Summary

The Connector is OpenG2P's integration layer that brings external data (from survey platforms, partner ministries, agency systems, and other registries) into the OpenG2P Registry. It accepts data via push or fetch transports, validates sender identity, reshapes records into the registry's expected format, and delivers signed batches to the Registry Partner API where they enter the normal change-request and approval workflow. Each integration is modelled as a **pipeline** — a configuration unit describing one source's transport, authentication, record transformation, partner attribution, and target register — created and managed through the Connector Admin UI without requiring code changes or redeployments. A significant known gap exists: batch signing is not yet fully implemented, so a registry with "Verify Partner Signature" enabled (the default) will reject connector deliveries; a placeholder signature is sent instead of a properly registered partner key.

## Key claims

- The Connector delivers records to the Registry **Partner API**, where they become change requests entering the existing verification and approval workflow; the registry retains authority over what is accepted.
- Each integration is a **pipeline** configuration; adding a new data source requires no code change or redeployment.
- Data arrives by **push** (external system sends to connector) or **fetch** (connector pulls from source).
- Partner signatures are validated on inbound data; anything failing is rejected at the edge.
- Everything received is written to the connector database unchanged (raw copy for tracing, retry, and replay).
- The push worker reads from the connector database, signs each batch with the connector key, and delivers to the registry.
- **Batch signing is incomplete**: the connector currently sends a placeholder signature; a registry with Verify Partner Signature enabled will refuse its batches. Full signing is planned for OpenAgriStack 1.1.0.
- The connector does **not** deduplicate against registry contents, assess record correctness, or approve records — those responsibilities belong to the registry.
- The connector is **not** a long-term store of registry data; retained copies exist only for tracing, retry, and replay.

## Terminology introduced

- **Pipeline** — a configuration unit describing one external data source: its transport, authentication, record reshaping rules, partner attribution, and target register.
- **Connector Admin UI** — the operator interface for creating and adjusting pipelines without code changes.
- **Push worker** — the internal component that reads received records from the connector database and delivers them to the registry in controlled batches.
- **Verify Partner Signature** — a registry-side setting (on by default) that validates the connector's batch signature before the Partner API accepts delivery.

## Cross-references

- OpenG2P Registry (target of all connector deliveries)
- Registry Partner API (the specific endpoint where connector delivers change requests)
- Registry ingestion pipeline (downstream processing after connector delivery)
- OpenAgriStack 1.1.0 roadmap (planned fix for batch signing gap)
- Partner Management (where connector partner keys will need to be registered once signing is complete)

## Notes for synthesis

- The incomplete batch signing is a **blocking interoperability gap** for any deployment with the default registry configuration. Entity and concept pages covering the connector or registry ingestion should flag this explicitly.
- The source does not describe the data model of the connector database, the specific transports supported (HTTP push? SFTP fetch? others?), or the retry/hold logic in detail — those details are likely in sibling pages under `connector/`.
- The description says the connector "verifies who sent it" on inbound data, but the signing gap note reveals this verification is currently only inbound (from external partner to connector), not outbound (connector to registry). This asymmetry is worth surfacing in synthesis.
