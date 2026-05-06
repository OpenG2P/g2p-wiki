---
title: OpenG2P Registry (Platform) — README
type: source
slug: source-gitbook-products-registry-registry-readme
sources:
  - gitbook/products/registry/registry/README.md
related:
  - entity-farmer-registry
tags:
  - registry
  - platform
  - functional-registry
  - dpi
  - gen2
  - fastapi
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: fb0961abf4588f7b1ed83e58768fd1e79d1b4a5276443e310b73515d111940cb
source_urls:
  - 'https://docs.openg2p.org/latest/products/registry/registry'
---
## Origin

GitBook documentation page at `gitbook/products/registry/registry/README.md`, serving as the top-level README for the OpenG2P Registry (Platform) product.

## Summary

OpenG2P Registry is an open-source platform for building functional registries of individuals, groups, and non-human entities, designed to fit into a country's digital public infrastructure (DPI). A single deployment can host multiple domain-specific Registers (e.g., Farmer, Social, Household, Vehicle) all sharing the same core capabilities: change-management workflows, versioned history, column-level encryption, consent-aware data sharing, and event publishing via WebSub. The platform is referred to internally as Gen 2, representing a complete architectural rewrite from the previous Odoo-based Social Registry, now built on FastAPI services with a metadata-driven design. Its core premise is that a registry is fundamentally different from an application database — it is shared, authoritative infrastructure rather than an isolated data store.

## Key claims

- OpenG2P Registry is a core platform that can manifest as any domain registry (Farmer, Social, Household, Vehicle, Disability, Crop, etc.) by extending with domain-specific data models while reusing the same underlying capabilities.
- A registry differs from an application database in four key dimensions: purpose (authoritative vs. single-app store), identifiers (unique real-world IDs vs. app-specific keys), change management (versioned audit trails with approval workflows vs. direct unaudited writes), and interoperability (cross-sector standard APIs vs. tightly coupled system-specific access).
- Every data modification — regardless of entry channel (Staff Portal, Beneficiary Portal, Agency App, Partner API, or Ingestion Pipeline) — passes through a change request workflow with verification and approval steps before being applied.
- Records are stored with column-level encryption at rest, protecting sensitive fields even in the event of infrastructure compromise.
- The Registry maintains a full version history of every record, queryable at any time for grievance redressal and audit purposes.
- Changes are published via WebSub, enabling downstream systems to react to data updates in near real-time.
- Data is shared with external consumers only when configurable consent requirements are satisfied.
- An outgestion pipeline supports proactive push-based data delivery to partner systems on defined schedules and filters.
- Gen 2 is a major architectural evolution from the prior Social Registry (built on Odoo); Gen 2 uses FastAPI services and a metadata-driven design.
- Deployment is Helm-based on Kubernetes.

## Terminology introduced

- **Registry** — an authoritative, interoperable, shared data platform serving multiple agencies and programmes, as distinct from an application database.
- **Register** — a domain-specific instance hosted within the Registry platform (e.g., Farmer Register, Household Register).
- **Gen 2** — the internal name for the current FastAPI-based Registry platform, distinguishing it from the older Odoo-based Social Registry.
- **Change management** — the workflow of verification and approval steps that every data modification must pass through before being applied.
- **Ingestion Pipeline** — the mechanism for bulk and streaming import of data from external systems into the Registry.
- **Outgestion pipeline** — a push-based pipeline for proactively sending Registry data to partner systems on defined schedules.
- **Consent-aware data sharing** — the capability to share records with external consumers only when configurable consent policies are satisfied.
- **Metadata-driven extensibility** — the ability to configure registers, sections, and UI through metadata rather than code changes.
- **WebSub** — the protocol used for publishing Registry change events to downstream subscribers.

## Cross-references

- Farmer Registry (domain-specific register built on this platform)
- Social Registry (prior Odoo-based platform that Gen 2 supersedes)
- Partner API (system integration surface for external data push)
- Staff Portal, Beneficiary Portal, Agency App (data entry channel UIs)
- Unified Registry Model feature page
- Change Management and Approval Workflow feature page
- Metadata-Driven Extensibility feature page
- Ingestion Pipeline feature page
- Data Integrity and Encryption feature page
- Consent-Aware Data Sharing feature page
- Event Publishing and WebSub Integration feature page
- Audit and Traceability feature page
- Dynamic UI Rendering feature page
- Cloud-Native Deployment and Scaling feature page
- Standards Compliance feature page
- Observability and Operational Control feature page
- Blog: "Dynamic Registry: A Foundation for Effective G2P Delivery"

## Notes for synthesis

- The page references a `registr-gen2-functional-architecture.jpg` diagram that is not available as text; synthesis passes should note the architecture description is prose-only from this source.
- The explicit comparison table (registry vs. application database) is a strong definitional anchor that concept pages on the registry concept should cite directly.
- The hint block confirming "Gen 2" nomenclature and the Odoo-based predecessor is the authoritative source for that lineage distinction.
