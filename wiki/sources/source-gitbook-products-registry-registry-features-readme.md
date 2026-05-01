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
created: 2026-05-01T00:00:00.000Z
updated: 2026-05-01T00:00:00.000Z
confidence: high
source_hash: b26269181ca30d1eeacc22cd2d6cf5f19b08cd20c2d4c63eb3b32022a85d75d0
---
## Origin

GitBook page at `gitbook/products/registry/registry/features/README.md`, serving as the feature index for the OpenG2P Registry product.

## Summary

This source is a feature overview table for the OpenG2P Registry, listing all major capabilities available for building production-grade functional registries. It enumerates fifteen distinct features spanning data modelling, workflow, security, integration, UI, events, consent, deduplication, access control, extensibility, standards compliance, deployment, and observability. Each feature entry includes a brief description and a link to a dedicated detail page within the same documentation section.

## Key claims

- The OpenG2P Registry provides a Unified Registry Model described as a generic, extensible data model supporting any domain.
- All modifications to registry data go through a Change Management and Approval Workflow involving change requests with verification and approval.
- Audit-ability and Trace-ability is achieved via immutable logs, timestamps, and digital signatures.
- Data Integrity, Security and Encryption includes column-level encryption, deduplication, and key management.
- An Ingestion Pipeline supports asynchronous, multi-standard data ingestion from external systems.
- An Outgestion Pipeline pushes data to external systems via templates and events.
- Dynamic UI Rendering is schema-driven and supports custom widgets.
- Event Publishing uses WebSub for standards-based event notifications.
- Consent-Aware Data Sharing enforces consent before any outbound data sharing occurs.
- Deduplication functionality identifies and manages duplicate records.
- RBAC Roles and Permissions are implemented via Keycloak for fine-grained access control.
- Metadata-Driven Extensibility enables low-code domain customisation through metadata.
- Standards Compliance covers JSON Schema, JSON-LD, Kantara, and SPDci.
- Cloud-Native Deployment and Scaling uses Kubernetes, horizontal scaling, and a microservices architecture.
- Observability and Operational Control includes metrics, dashboards, and monitoring.

## Terminology introduced

- **Unified Registry Model** — a generic, extensible data model for any registry domain used by OpenG2P Registry.
- **Ingestion Pipeline** — asynchronous mechanism for importing data from external systems into the registry.
- **Outgestion Pipeline** — mechanism for pushing registry data to external systems via templates and events.
- **WebSub** — the standards-based protocol used for event publishing and notifications.
- **Consent-Aware Data Sharing** — a feature enforcing consent checks before registry data is shared outbound.
- **Metadata-Driven Extensibility** — low-code customisation of registry domains through metadata configuration.
- **SPDci** — a data standards framework referenced as part of OpenG2P Registry standards compliance.

## Cross-references

- OpenG2P Registry (the product this feature set belongs to)
- Keycloak (referenced as the RBAC and permissions provider)
- WebSub (event publishing protocol)
- Kantara (standards compliance target)
- SPDci (standards compliance target)
- JSON Schema and JSON-LD (data standards compliance targets)
- Kubernetes (deployment platform)

## Notes for synthesis

This page is purely an index/overview with no deep technical content; all substantive detail lives in the linked child pages. Each of the fifteen features has its own dedicated GitBook page that should be ingested and summarised individually to populate entity and concept pages fully. The feature list can serve as a canonical checklist for verifying coverage of Registry feature source pages.
