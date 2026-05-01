---
title: OpenG2P Registry (Platform) — README
type: source
slug: source-gitbook-products-registry-registry-readme
sources:
  - gitbook/products/registry/registry/README.md
related: []
tags:
  - registry
  - platform
  - social-registry
  - digital-public-infrastructure
  - gen2
created: 2026-05-01T00:00:00.000Z
updated: 2026-05-01T00:00:00.000Z
confidence: high
source_hash: fb0961abf4588f7b1ed83e58768fd1e79d1b4a5276443e310b73515d111940cb
---
## Origin

GitBook page at `gitbook/products/registry/registry/README.md` — the top-level README for the OpenG2P Registry (Gen 2) platform product.

## Summary

OpenG2P Registry is an open-source platform for building functional registries of individuals, groups, and non-human entities, designed to fit into a country's digital public infrastructure (DPI). A single deployment can host multiple Registers (e.g., Farmer Register, Household Register) governed by change-management workflows, version history, and consent-aware data sharing. The platform is explicitly distinguished from application databases: it is an authoritative, interoperable shared infrastructure layer with versioned audit trails and cross-sector API access. It is internally labelled Gen 2, a full architectural rewrite away from the earlier Odoo-based Social Registry, now built on FastAPI services with a metadata-driven design. Key architectural layers include data entry channels (Staff Portal, Beneficiary Portal, Agency App), system integration (Partner API, Ingestion Pipeline), change management, column-level encryption, version history, event publishing via WebSub, and consent-aware outgestion.

## Key claims

- OpenG2P Registry hosts one or more Registers within a single deployment; domain examples include Farmer, Household, Vehicle, Disability, and Crop registries.
- Every data modification — regardless of entry channel — passes through a change-request workflow with verification and approval before being applied.
- Records are stored with column-level encryption at rest.
- The Registry maintains a full version history of every record, queryable at any time.
- Changes are published via WebSub for near-real-time consumption by downstream systems.
- Data sharing with external consumers is governed by configurable consent policies (consent-aware data sharing).
- An outgestion pipeline supports push-based, schedule-driven data delivery to partner systems.
- Gen 2 is built on FastAPI services with a metadata-driven, domain-agnostic design; it replaces a previous Odoo-based Social Registry.
- The UI is dynamically rendered from register metadata and JSON schemas, not hard-coded.
- Deployment is Helm-based on Kubernetes (cloud-native).

## Terminology introduced

- **Registry** — an authoritative, interoperable data platform serving multiple agencies; contrasted explicitly with an application database.
- **Register** — a domain-specific data set hosted within the Registry platform (e.g., Farmer Register, Household Register).
- **Gen 2** — internal label for the current FastAPI-based Registry, distinguishing it from the legacy Odoo-based Social Registry.
- **Partner API** — the integration surface through which external systems push data into the Registry programmatically.
- **Ingestion Pipeline** — bulk and streaming data import mechanism from external systems.
- **Outgestion Pipeline** — push-based pipeline for proactively sending data to partner systems on defined schedules and filters.
- **WebSub** — the publish/subscribe protocol used for event publishing when records change.
- **Consent-aware data sharing** — the policy mechanism that governs whether and how data is shared with external consumers.
- **Change management** — the verification and approval workflow applied to every data modification before it is committed.

## Cross-references

- Social Registry (legacy, Odoo-based — predecessor to Gen 2)
- Staff Portal, Beneficiary Portal, Agency App (data entry channels)
- Partner API (system integration surface)
- WebSub (event publishing protocol)
- Inji / Verifiable Credentials (implied by DPI and credential references elsewhere in the product)
- OpenG2P blog post: "Dynamic Registry: A Foundation for Effective G2P Delivery"
- Features sub-pages: Unified Registry Model, Change Management and Approval Workflow, Metadata-Driven Extensibility, Ingestion Pipeline, Data Integrity and Encryption, Consent-Aware Data Sharing, Event Publishing and WebSub Integration, Audit and Traceability, Dynamic UI Rendering, Cloud-Native Deployment and Scaling, Standards Compliance, Observability and Operational Control

## Notes for synthesis

- This README is the canonical orientation document for the Registry platform; entity and concept pages for the Registry should treat it as the primary source for architectural layer descriptions and the registry-vs-database distinction.
- The page explicitly positions Gen 2 as a complete rewrite; any entity page for the legacy Social Registry should be kept separate and cross-linked with a "superseded by" note.
- The table distinguishing a registry from an application database is a reusable concept claim worth surfacing in a `concept-registry.md` page.
- No version numbers, commit SHAs, or release dates are mentioned; confidence in deployment-specifics is limited to what the source states.
