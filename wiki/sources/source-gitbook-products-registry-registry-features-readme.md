---
title: Registry Features Overview
type: source
slug: source-gitbook-products-registry-registry-features-readme
sources:
  - gitbook/products/registry/registry/features/README.md
related:
  - entity-openg2p-deployment
tags:
  - registry
  - features
  - overview
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: b26269181ca30d1eeacc22cd2d6cf5f19b08cd20c2d4c63eb3b32022a85d75d0
source_urls:
  - 'https://docs.openg2p.org/latest/products/registry/registry/features'
---
## Origin

GitBook documentation page at `gitbook/products/registry/registry/features/README.md`, serving as the feature index for the OpenG2P Registry product.

## Summary

This page is a structured index of the fifteen features that make up the OpenG2P Registry. It does not describe any feature in depth; each entry links to a dedicated child page. The features span the full lifecycle of a functional registry: data modelling, ingestion and outgestion pipelines, change management, security and encryption, consent, deduplication, access control, standards compliance, UI rendering, event publishing, and cloud-native operations.

## Key claims

- The OpenG2P Registry provides a **Unified Registry Model** — a generic, extensible data model supporting any domain.
- All data modifications go through a **Change Management & Approval Workflow** that includes verification and approval steps.
- The registry supports **immutable audit logs**, timestamps, and digital signatures for audit-ability and trace-ability.
- **Column-level encryption**, deduplication, and key management are provided as data integrity and security features.
- Data ingestion is **asynchronous** and supports multiple standards from external systems.
- An **Outgestion Pipeline** pushes data to external systems via templates and events.
- The UI is **schema-driven** with custom widget support (Dynamic UI Rendering).
- Event notifications use a **standards-based** approach including WebSub (Event Publishing & WebSub).
- **Consent enforcement** is applied before any outbound data sharing.
- **Deduplication** is a named, distinct feature for identifying and managing duplicate records.
- Access control uses **fine-grained RBAC via Keycloak**.
- Domain customisation is achieved through **metadata-driven extensibility** (low-code).
- Standards supported include **JSON Schema, JSON-LD, Kantara, and SPDci**.
- Deployment is **cloud-native**: Kubernetes, horizontal scaling, microservices.
- **Observability** covers metrics, dashboards, and monitoring.

## Terminology introduced

- **Unified Registry Model** — a generic, extensible data model designed to support any domain within the registry.
- **Outgestion Pipeline** — the mechanism for pushing registry data to external systems via templates and events.
- **WebSub** — the standards-based protocol used for event notification and publishing.
- **Metadata-Driven Extensibility** — low-code domain customisation through metadata configuration.
- **SPDci** — a data exchange standard listed under registry standards compliance (alongside JSON Schema, JSON-LD, Kantara).

## Cross-references

- OpenG2P Registry (the product these features belong to)
- Keycloak (referenced as the RBAC/permissions backend)
- Kantara, JSON Schema, JSON-LD, SPDci (external standards)
- Kubernetes (deployment platform)

## Notes for synthesis

This page is purely a feature catalogue with no implementation detail — each feature is one sentence and a link to a child page. The synthesis pass should treat each child page (e.g., `unified-registry-model.md`, `ingestion-pipeline.md`, `consent-aware-data-sharing.md`) as the authoritative source for that feature's content. The fifteen features listed here are the canonical enumeration of Registry capabilities and are useful for entity-page "Purpose" and "Public surface" sections. The SPDci acronym appears without expansion; synthesis should resolve it when the child pages are ingested.
