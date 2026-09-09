---
title: 'OpenG2P Registry: Features Overview'
type: source
slug: source-gitbook-products-registry-registry-features-readme
sources:
  - gitbook/products/registry/registry/features/README.md
related: []
tags:
  - registry
  - features
  - overview
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 7bf4ea7b2264725c04895eafdf9662bcb6352d607f5f39a940681519b6a77665
source_urls:
  - 'https://docs.openg2p.org/latest/products/registry/registry/features'
---
## Origin

GitBook page at `gitbook/products/registry/registry/features/README.md` — the top-level feature index for the OpenG2P Registry product.

## Summary

This page is a structured index of the sixteen production-grade features provided by the OpenG2P Registry. Each entry names a feature, gives a one-line description, and links to a dedicated sub-page. The features span the full lifecycle of a functional registry: data modelling, ingestion and outgestion pipelines, change management, deduplication, access control, event publishing, consent enforcement, audit trails, and cloud-native deployment. The page does not elaborate on any individual feature — it functions as a navigational map to deeper documentation.

## Key claims

- OpenG2P Registry provides a Unified Registry Model described as "generic, extensible" and domain-agnostic.
- All modifications to registry data flow through a Change Management and Approval Workflow involving verification and approval steps.
- Audit-ability is implemented via immutable logs, timestamps, and digital signatures.
- Data integrity is achieved through column-level encryption, deduplication, and key management.
- The Ingestion Pipeline is asynchronous and supports multiple standards for importing data from external systems.
- An Outgestion Pipeline pushes data to external systems using templates and events.
- Version History captures snapshots of approved register states (not every intermediate change).
- UI rendering is schema-driven with custom widget support (Dynamic UI Rendering).
- Event Publishing uses WebSub as the standards-based notification mechanism.
- Data sharing is consent-gated: consent is enforced before any outbound sharing occurs.
- Deduplication is a first-class feature for identifying and managing duplicate records.
- RBAC is implemented via Keycloak with fine-grained role-based access control.
- Domain customisation is described as "low-code" and driven by metadata (Metadata-Driven Extensibility).
- Standards compliance covers JSON Schema, JSON-LD, Kantara, and SPDci.
- Deployment targets Kubernetes with horizontal scaling and a microservices architecture.
- Observability includes metrics, dashboards, and monitoring tooling.

## Terminology introduced

- **Unified Registry Model** — a generic, extensible data model intended to support any domain without domain-specific schema changes.
- **Outgestion Pipeline** — the mechanism for pushing registry data outbound to external systems, distinct from the inbound Ingestion Pipeline.
- **WebSub** — the standards protocol used for event publishing and notification subscriptions.
- **Consent-Aware Data Sharing** — a pattern where consent is enforced as a gate before outbound data sharing occurs.
- **Metadata-Driven Extensibility** — low-code domain customisation achieved through metadata configuration rather than code changes.
- **SPDci** — a standards reference cited under Standards Compliance (context from other sources required to fully define).

## Cross-references

- OpenG2P Registry (the product this feature set belongs to)
- Keycloak (identity provider underpinning RBAC Roles & Permissions)
- JSON Schema, JSON-LD, Kantara, SPDci (external standards referenced under Standards Compliance)
- Kubernetes (deployment target referenced under Cloud-Native Deployment & Scaling)

## Notes for synthesis

- This page is purely an index; every feature deserves a dedicated source page drawn from its linked sub-page. The sub-pages (e.g., `unified-registry-model.md`, `ingestion-pipeline.md`, `outgestion-pipeline.md`) are the primary evidence for any claim about feature behaviour — synthesis should not treat this index page as authoritative on details.
- "SPDci" is listed alongside JSON Schema, JSON-LD, and Kantara but is not a widely known standard by that abbreviation; synthesis should flag this for verification when processing the Standards Compliance sub-page.
- The distinction between Version History (snapshots of *approved* states) and the Audit trail (immutable logs of all changes) is worth preserving in any entity page — these are two separate mechanisms serving different purposes.
