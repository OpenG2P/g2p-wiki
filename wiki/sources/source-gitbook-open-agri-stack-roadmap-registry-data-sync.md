---
title: Registry Data Sync (OpenAgriStack Roadmap)
type: source
slug: source-gitbook-open-agri-stack-roadmap-registry-data-sync
sources:
  - gitbook/open-agri-stack/roadmap/registry-data-sync.md
related: []
tags:
  - open-agri-stack
  - registry
  - data-sync
  - roadmap
  - proposal
  - websub
  - ingestion
  - outgestion
  - relay
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 80c43a052dd5f0e8cf235975b195f8d7a6c5899ea40627e092e01f13f36f8d4e
source_urls:
  - 'https://docs.openg2p.org/latest/open-agri-stack/roadmap/registry-data-sync'
---
## Origin

GitBook page at `gitbook/open-agri-stack/roadmap/registry-data-sync.md`, part of the OpenAgriStack documentation section on the roadmap for inter-registry data sharing.

## Summary

This page is an explicitly marked proposal — not a built feature — for how OpenAgriStack registries would share data with one another. The reference design covers two directions: enriching the Farmer Registry (FR) with read-only crop activity data pushed from the Crop Sown Registry (CSR), and optionally mirroring core farmer details from the FR into the CSR and other downstream registries. The sync mechanism relies on a WebSub hub for event-driven delivery and a nightly DCI partner-API pull for aggregates and catch-up. A "relay" service — the central missing piece — would bridge the two registries: subscribing to the CSR's WebSub topic, signing events as the CSR partner, and forwarding them to the FR's ingestion API. The page enumerates seven platform gaps that must be filled before the relay could be replaced by native registry-to-registry configuration, and lists four open questions about data freshness, volume, scope, and extensibility.

## Key claims

- Registry-to-registry sync is classified as architecture path C: one registry acting as a partner of another, distinct from the Composite's per-farmer data-sharing path.
- The relay service is **not built**; all setup steps described are aspirational and conditional on its existence.
- Two sync paths are designed: (1) trigger-based — a CSR record approved → outgestion template → WebSub hub → relay → FR `/partner/ingest_data` → auto-approved change request; (2) nightly — relay DCI-searches the CSR for changed season summaries and ingests them the same way.
- The FR's ingestion must be configured with **no intake form** for the crop-activity data model; without this guard, an unknown Farmer ID would create a new farmer rather than be rejected.
- Auto-approve for partner (`cr_auto_approve_for_partner`) on the Crop activity section removes the staff approval step for sync-driven change requests.
- The standing permission for a purpose (a department-level agreement, not per-farmer consent) is listed as a gap in the Consent Manager; until it exists, the nightly DCI search cannot be authorised through the standard consent flow.
- Seven platform gaps are enumerated: WebSub subscriber in ingestion, outgestion that delivers directly to a partner (alternative to the relay), update-only ingestion, versioned/idempotent updates, scheduled pulls, scope filtering on outgoing events, and monitoring for lag/failed events.
- The mirror-register direction (FR → CSR and others) requires an additional platform concept: a read-only "mirror register" type sourced from another registry, with snapshot-then-stream bootstrap.
- Four alternatives to WebSub/relay were considered and rejected for the mirror direction: shared database, Composite query, Debezium CDC, and raw Kafka feed.

## Terminology introduced

- **Outgestion** — the CSR-side process that renders approved records with a Jinja template and publishes them to a WebSub topic; the complement of ingestion.
- **Relay** — the unbuilt service that subscribes to a registry's WebSub topic, verifies hub signatures, signs events as a partner, and forwards them to another registry's ingestion API; also runs the nightly DCI search.
- **Crop activity section** — a read-only section added to the Farmer Registry record, populated exclusively by the CSR sync; staff cannot edit it.
- **Mirror register** — a proposed platform type for a register that is read-only and sourced entirely from another registry; not yet implemented.
- **Standing permission for a purpose** — a department-level data-sharing agreement in the Consent Manager that would authorise a registry to share a defined set of fields for a stated purpose without per-farmer consent; described as a gap.
- **Update-only data model** — a proposed ingestion configuration that rejects events for unknown record identifiers instead of creating new records; listed as a platform gap.
- **Path C** — the architecture label for one registry acting as a partner of another (as opposed to Path A/B for per-farmer lookups through the Composite).

## Cross-references

- Farmer Registry (FR)
- Crop Sown Registry (CSR)
- OpenAgriStack (OAS) architecture and data-sharing paths
- OpenAgriStack Composite
- WebSub hub (commons-services)
- Partner Management (both FR and CSR sides)
- Consent Manager (standing permission gap)
- DCI sync-search protocol (used for nightly partner-API pull)
- Registry ingestion API (`/partner/ingest_data`)
- Data scopes (referenced for mirror-register direction)
- Access policies in Partner Management functional specifications

## Notes for synthesis

- The entire page is explicitly flagged **proposal, not in use**; any entity or concept page drawing on this must carry that qualifier to avoid overstating current platform capability.
- The relay is the linchpin: without it nothing described here works. Its absence should be surfaced prominently if a playbook or entity page references this sync design.
- The seven platform gaps table is a compact checklist of what the registry platform currently lacks for native registry-to-registry sync; it is a useful input for a gap-analysis section in a playbook or entity page on ingestion/outgestion.
- The standing-permission gap in the Consent Manager is cross-cutting: it also surfaces in the OpenAgriStack Consent/standing-permission page (if one exists) and should be linked to that research thread.
- The Jinja outgestion template and the ingestion configuration tables are illustrative examples (field names marked as "illustrative"), not normative specs; synthesis should not treat them as authoritative schema definitions.
