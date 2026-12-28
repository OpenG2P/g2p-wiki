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
  - functional-registry
  - dpi
  - gen2
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: 941eb552b03704979348e757a2e782044106e1022d3301b4b778b74d816b8f7d
source_urls:
  - 'https://docs.openg2p.org/products/registry/registry'
---
## Origin

GitBook page at `gitbook/products/registry/registry/README.md`; the top-level overview of the OpenG2P Registry Platform product. Source code referenced at [`github.com/OpenG2P/registry-platform`](https://github.com/OpenG2P/registry-platform).

## Summary

OpenG2P Registry is an open-source platform for building functional registries of individuals, groups, and non-human entities as shared digital public infrastructure. A single deployment hosts one or more domain-specific Registers (e.g., Farmer, Social, Household, Vehicle), all governed by the same change-management workflows, version history, encryption, and consent-aware data sharing. The platform is architecturally layered: data entry channels (Staff Portal, Beneficiary Portal, Agency App) and system integration channels (Partner API, Ingestion Pipeline) all funnel through a unified change-request workflow before data is committed. It is referred to internally as "Gen 2" — a full architectural rewrite based on FastAPI services with a metadata-driven design — superseding the previous Odoo-based Social Registry. Key distinguishing traits vs. a plain application database are authoritative unique identifiers, versioned audit trails with approval workflows, and cross-sector interoperability via standard APIs.

## Key claims

- OpenG2P Registry is a **functional registry platform**, not an application database — it is designed to be shared infrastructure used by multiple government agencies and programmes simultaneously.
- A single deployment can host multiple **Registers** (domain-specific datasets such as Farmer Register, Individual Register, Household Register).
- Every data modification — regardless of channel — passes through a **change-request workflow** with verification and approval steps before being committed.
- Records are stored with **column-level encryption at rest** to protect sensitive fields even in the event of infrastructure compromise.
- The platform maintains **full version history** of every record, enabling queries against past states for grievance redressal and audit.
- Changes are published via **WebSub**, enabling downstream systems to react to data updates in near real-time.
- **Consent-aware data sharing** governs what is shared with external consumers, following configurable consent policies.
- An **outgestion pipeline** proactively pushes data to partner systems on defined schedules and filters.
- The platform is referred to internally as **Gen 2** and represents a complete architectural rewrite from the earlier Odoo-based Social Registry (Gen 1).
- Gen 2 is built on **FastAPI** services with a metadata-driven design.
- The platform is deployed via **Helm on Kubernetes** (cloud-native).
- The UI is dynamically rendered from register metadata and JSON schemas rather than being statically coded.

## Terminology introduced

- **Functional registry** — an authoritative, interoperable data platform serving multiple programmes/agencies, as distinct from an application-specific database.
- **Register** — a domain-specific dataset hosted within the Registry platform (e.g., Farmer Register, Household Register).
- **Programme Register** — a register scoped to a specific programme (mentioned alongside Registers and Tables in the unified registry model).
- **Gen 2** — the internal designation for the current FastAPI-based Registry platform; contrasted with the prior Odoo-based "Social Registry" (Gen 1).
- **Change request workflow** — the approval pipeline through which every data modification must pass before being committed.
- **Outgestion pipeline** — a push-based pipeline for proactively sending data to partner systems on defined schedules and filters.
- **WebSub** — the event-publishing mechanism used by the Registry to notify downstream subscribers of data changes.
- **Partner API** — the system-integration surface allowing external systems to push data into the Registry programmatically.
- **Ingestion pipeline** — the bulk/streaming data import facility from external systems.
- **DPI (Digital Public Infrastructure)** — the broader ecosystem context into which the Registry is designed to fit.

## Cross-references

- Social Registry (the previous Odoo-based product, referred to as Gen 1 / archive)
- Staff Portal (a data entry channel for the Registry)
- Beneficiary Portal (a data entry channel for the Registry)
- Agency App (a field data entry channel; supports offline capabilities)
- Partner API (system integration surface)
- OpenG2P blog post: "Dynamic Registry: A Foundation for Effective G2P Delivery"
- Unified Registry Model feature page
- Change Management and Approval Workflow feature page
- Metadata-Driven Extensibility feature page
- Ingestion Pipeline feature page
- Offline Capabilities feature page
- Data Integrity & Encryption feature page
- Consent-Aware Data Sharing feature page
- Event Publishing and WebSub Integration feature page
- Audit & Traceability feature page
- Dynamic UI Rendering feature page
- Cloud-Native Deployment and Scaling feature page
- Standards Compliance feature page
- Observability and Operational Control feature page

## Notes for synthesis

- The document draws a sharp contrast between Gen 2 (current, FastAPI-based) and Gen 1 (Odoo-based Social Registry, now archived). Entity synthesis should capture this generational distinction clearly and avoid conflating the two.
- The "unified registry model" encompasses Registers, Tables, and Programme Registers — the exact structural relationships between these three constructs are not defined in this README and will need to be resolved from the `features/unified-registry-model.md` source.
- The functional architecture diagram (`registr-gen2-functional-architecture.jpg`) is referenced but not available as text; the description in prose is the only machine-readable rendering of it.
- The source confirms the source code repository is [`github.com/OpenG2P/registry-platform`](https://github.com/OpenG2P/registry-platform) — this should be the authoritative repo slug for the entity page.
- Consent policies are described as "configurable" but no detail on the configuration mechanism is given here; this is a gap to surface in synthesis.
- The platform is explicitly positioned as domain-agnostic ("only the domain-specific data model changes"), which is architecturally significant for the entity page.
