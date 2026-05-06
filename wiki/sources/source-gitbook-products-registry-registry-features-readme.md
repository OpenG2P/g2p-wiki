---
title: Registry Features Overview
type: source
slug: source-gitbook-products-registry-registry-features-readme
sources:
  - gitbook/products/registry/registry/features/README.md
related: []
tags:
  - registry
  - features
  - overview
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: b26269181ca30d1eeacc22cd2d6cf5f19b08cd20c2d4c63eb3b32022a85d75d0
source_urls:
  - 'https://docs.openg2p.org/latest/products/registry/registry/features'
---
## Origin

GitBook documentation page at `gitbook/products/registry/registry/features/README.md`, serving as the feature index for the OpenG2P Registry product.

## Summary

This source is a feature catalogue for the OpenG2P Registry, listing all major capabilities available for building production-grade functional registries. It presents fifteen distinct features in a table format, each with a brief description and a link to a dedicated sub-page. The features span data modelling, workflow, security, integration, UI, standards compliance, and operational concerns. The page serves as a navigational index rather than a deep technical reference — each feature has its own dedicated page for detail.

## Key claims

- OpenG2P Registry provides a unified, generic, and extensible data model supporting any domain (Unified Registry Model).
- All data modifications go through a change request workflow with verification and approval (Change Management & Approval Workflow).
- The registry maintains immutable logs, timestamps, and digital signatures for audit and traceability.
- Data integrity is enforced through column-level encryption, deduplication, and key management.
- Data ingestion is asynchronous and supports multiple standards for importing from external systems (Ingestion Pipeline).
- Data outgestion pushes data to external systems via templates and events (Outgestion Pipeline).
- The UI is schema-driven with custom widget support (Dynamic UI Rendering).
- Event notifications use standards-based publishing via WebSub (Event Publishing & WebSub).
- Outbound data sharing enforces consent before release (Consent-Aware Data Sharing).
- Deduplication capabilities identify and manage duplicate records.
- Role-based access control is fine-grained and implemented via Keycloak (RBAC Roles & Permissions).
- Domain customisation is achieved through metadata with low-code extensibility (Metadata-Driven Extensibility).
- Standards supported include JSON Schema, JSON-LD, Kantara, and SPDci.
- Deployment is cloud-native on Kubernetes with horizontal scaling and microservices architecture.
- Observability is provided through metrics, dashboards, and monitoring (Observability & Operational Control).

## Terminology introduced

- **Unified Registry Model** — a generic, extensible data model designed to support any domain within OpenG2P Registry.
- **Ingestion Pipeline** — asynchronous mechanism for importing data from external systems supporting multiple standards.
- **Outgestion Pipeline** — mechanism for pushing registry data to external systems via templates and events.
- **WebSub** — the standards-based protocol used for event publishing and notification in the registry.
- **Consent-Aware Data Sharing** — a feature enforcing consent verification before any outbound data is shared.
- **Metadata-Driven Extensibility** — low-code approach to domain customisation through metadata configuration.
- **SPDci** — a standards compliance target referenced alongside JSON Schema, JSON-LD, and Kantara.

## Cross-references

- OpenG2P Registry (the product this feature set belongs to)
- Keycloak (referenced as the RBAC implementation provider)
- Kubernetes (referenced as the deployment platform)
- JSON Schema, JSON-LD, Kantara, SPDci (external standards the registry claims compliance with)

## Notes for synthesis

- This page is purely an index; all substantive detail lives in the linked sub-pages (`unified-registry-model.md`, `change-management-and-approval-workflow.md`, etc.). Entity and concept synthesis passes should treat this as a map of topics to investigate rather than a source of deep claims.
- The fifteen features listed here provide a canonical checklist for what capabilities an OpenG2P Registry instance exposes — useful for gap analysis against other registry implementations.
- SPDci is mentioned without expansion; it may require cross-referencing with standards compliance sub-page for full context.
