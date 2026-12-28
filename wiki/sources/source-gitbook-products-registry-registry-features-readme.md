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
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: 03f5201ab992f43ba5852e526e4540a53b1147cd998a3856ed50831948b985d0
source_urls:
  - 'https://docs.openg2p.org/products/registry/registry/features'
---
## Origin

GitBook documentation page at `gitbook/products/registry/registry/features/README.md`, serving as the top-level index of all OpenG2P Registry features.

## Summary

This page is a feature index for the OpenG2P Registry, listing 19 distinct capabilities that together constitute a production-grade functional registry. Each feature has a brief description and links to a dedicated child page. The features span data modelling, ingestion/outgestion pipelines, change management, security, standards compliance, event publishing, offline support, and cloud-native deployment. The page positions the Registry as a generic, domain-agnostic platform.

## Key claims

- The OpenG2P Registry provides a **Unified Registry Model** — a generic, extensible data model supporting any domain.
- All record modifications flow through a **Change Management & Approval Workflow** that includes verification and approval steps.
- **Audit-ability & Trace-ability** is provided via immutable logs, timestamps, and digital signatures.
- **Data Integrity, Security & Encryption** covers column-level encryption, deduplication, and key management.
- An **Ingestion Pipeline** supports asynchronous, multi-standard data ingestion from external systems.
- An **Outgestion Pipeline** pushes data to external systems via templates and events.
- **Partner Register Search** is standard-neutral, with a DCI adapter available today.
- **Version History** captures snapshots of approved register states.
- An **Activity Register** maintains append-only records of events with derived state and summaries.
- **Offline Capabilities** enable field data collection and credential issuance without network connectivity.
- **Dynamic UI Rendering** is schema-driven with custom widget support.
- **Event Publishing & WebSub** provides standards-based event notifications.
- **Consent-Aware Data Sharing** enforces consent before any outbound data sharing.
- **Deduplication** supports identification and management of duplicate records.
- **RBAC Roles & Permissions** uses fine-grained role-based access control via Keycloak.
- **Metadata-Driven Extensibility** enables low-code domain customisation through metadata.
- **Standards Compliance** includes JSON Schema, JSON-LD, Kantara, and SPDci support.
- **Cloud-Native Deployment & Scaling** is built on Kubernetes with horizontal scaling and microservices.
- **Observability & Operational Control** covers metrics, dashboards, and monitoring.

## Terminology introduced

- **Unified Registry Model** — a generic, extensible data model designed to support any domain, not just social protection.
- **Ingestion Pipeline** — the mechanism for asynchronous, multi-standard data intake from external systems.
- **Outgestion Pipeline** — the mechanism for pushing registry data to external systems via templates and events.
- **Activity Register** — an append-only record of system events with derived state and summaries.
- **Metadata-Driven Extensibility** — the ability to customise domain configuration through metadata rather than code.
- **Partner Register Search** — a standard-neutral search interface for external partners, currently adapted to DCI protocol.
- **WebSub** — a W3C standard for hub-based event notifications, used by the Registry's event publishing feature.
- **SPDci** — a standards body/protocol referenced under Standards Compliance alongside Kantara, JSON Schema, and JSON-LD.

## Cross-references

- OpenG2P Registry (the product this feature set belongs to)
- DCI (Digital Convergence Initiative) — referenced as the current adapter for Partner Register Search
- Keycloak — referenced as the RBAC and permissions backend
- Kantara — referenced under Standards Compliance
- JSON Schema and JSON-LD — referenced under Standards Compliance
- Kubernetes — referenced under Cloud-Native Deployment & Scaling

## Notes for synthesis

- This is an index page; each of the 19 features has a dedicated child page linked from here. Entity synthesis for the Registry should treat these child pages as the authoritative detail source for each capability.
- The claim that Partner Register Search is "standard-neutral" with "a DCI adapter today" implies other adapters are planned but not yet implemented — worth flagging as a gap.
- The combination of Ingestion and Outgestion pipelines as symmetric capabilities is architecturally notable and worth highlighting in any entity page for the Registry.
- "Offline Capabilities" (field collection without connectivity) is an unusual feature for a server-side registry platform and warrants deeper reading in its child page.
