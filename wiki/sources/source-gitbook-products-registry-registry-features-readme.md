---
title: OpenG2P Registry Features Overview
type: source
slug: source-gitbook-products-registry-registry-features-readme
sources:
  - gitbook/products/registry/registry/features/README.md
related: []
tags:
  - registry
  - features
  - overview
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 8c691b363689b83d9bb6561325a3504f58486725ffd5f9dfaab01195bd754856
source_urls:
  - 'https://docs.openg2p.org/latest/products/registry/registry/features'
---
## Origin

GitBook documentation page at `gitbook/products/registry/registry/features/README.md`, serving as the top-level feature index for the OpenG2P Registry product.

## Summary

This page is a feature catalogue for the OpenG2P Registry, listing 18 discrete capabilities with brief descriptions and links to dedicated sub-pages. It presents the Registry as a production-grade platform for building functional registries across any domain. The features span data management (unified model, version history, deduplication), pipeline operations (ingestion and outgestion), security and governance (RBAC, encryption, consent-aware sharing), interoperability (standards compliance, partner register search), and operational concerns (observability, cloud-native deployment). Each feature links to a dedicated detail page within the same GitBook section.

## Key claims

- The Registry provides a generic, extensible data model supporting any domain (Unified Registry Model).
- All record modifications flow through a change-request and approval workflow rather than direct edits.
- Audit trails are enforced via immutable logs, timestamps, and digital signatures.
- The ingestion pipeline is asynchronous and supports multiple data standards from external systems.
- An outgestion pipeline pushes data to external systems via templates and events.
- Partner register search is standard-neutral, with a DCI (Data Exchange for Social Protection) adapter available.
- Version history captures snapshots of approved register states.
- An activity register provides an append-only record of events with derived state and summaries.
- UI rendering is schema-driven with custom widget support (Dynamic UI Rendering).
- Event notifications follow standards-based WebSub integration.
- Data sharing enforces consent before any outbound data leaves the registry.
- Deduplication is a first-class feature for identifying and managing duplicate records.
- RBAC is implemented via Keycloak with fine-grained role and permission control.
- Domain customisation is achievable at low-code level through metadata-driven extensibility.
- Standards compliance covers JSON Schema, JSON-LD, Kantara, and SPDci.
- Deployment targets Kubernetes with horizontal scaling and microservices architecture.
- Observability includes metrics, dashboards, and monitoring tooling.

## Terminology introduced

- **Unified Registry Model** — a generic, extensible data model designed to support registry use cases across any domain.
- **Outgestion Pipeline** — the mechanism for pushing registry data to external systems via templates and events (contrast with ingestion).
- **Activity Register** — an append-only log of registry events with derived state and summaries.
- **Dynamic UI Rendering** — schema-driven user interface generation with support for custom widgets.
- **Metadata-Driven Extensibility** — low-code domain customisation achieved through metadata configuration rather than code changes.
- **SPDci** — a data standards protocol referenced under Standards Compliance (alongside JSON Schema, JSON-LD, Kantara).

## Cross-references

- OpenG2P Registry (the product this feature set belongs to)
- DCI (Data Exchange for Social Protection) — referenced as the partner register search adapter
- Keycloak — referenced as the RBAC and permissions engine
- Consent Management — referenced via the Consent-Aware Data Sharing feature
- WebSub — referenced as the event publishing standard

## Notes for synthesis

- This page is purely a navigation index; each feature has its own dedicated sub-page. Entity synthesis for the Registry should consult those sub-pages for substantive detail on each capability.
- The 18 features provide a canonical checklist of Registry capabilities — useful for entity page coverage assessment.
- "SPDci" appears as a standards reference; it may be a variant spelling of "SPDXi" or a domain-specific acronym — worth verifying against sub-pages or other sources.
- The outgestion/ingestion distinction is explicit here and should be reflected in any entity page describing the Registry's data pipeline architecture.
