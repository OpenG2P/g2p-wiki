---
title: OpenG2P Registry (Platform) — README
type: source
slug: source-gitbook-products-registry-registry-readme
sources:
  - gitbook/products/registry/registry/README.md
related:
  - entity-farmer-registry
  - entity-openg2p-deployment
  - entity-registry-platform
tags:
  - registry
  - gen2
  - platform
  - dpi
  - functional-registry
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 8f3a87f6729926f425691759eef320644356862068c0fdc10be48173bd328d94
source_urls:
  - 'https://docs.openg2p.org/latest/products/registry/registry'
---
## Origin

GitBook documentation page at `gitbook/products/registry/registry/README.md` — the top-level overview of the OpenG2P Registry platform.

## Summary

OpenG2P Registry is an open-source platform for building functional registries of individuals, groups, and non-human entities, designed to fit into a country's digital public infrastructure (DPI). A single deployment can host multiple domain-specific Registers (Farmer, Household, Vehicle, etc.) sharing the same core capabilities: change-management workflows, version history, column-level encryption at rest, consent-aware data sharing, and event publishing via WebSub. The platform is internally designated **Gen 2** and is a complete architectural rewrite of the previous Social Registry (which was Odoo-based), now built on FastAPI services with a metadata-driven design. Every data modification — regardless of entry channel (Staff Portal, Beneficiary Portal, Partner API, Ingestion Pipeline) — passes through a change request workflow with verification and approval before being committed. The key design premise is that a registry is fundamentally different from an application database: it is an authoritative, interoperable, versioned source of truth shared across agencies and programmes, not a private store for a single application.

## Key claims

- OpenG2P Registry is domain-agnostic; only the data model changes between domain deployments — the change management, versioning, encryption, and interoperability capabilities are shared.
- A single deployment hosts one or more Registers; example domains include Farmer, Individual, Household, Vehicle, Disability, and Crop registries.
- All data modifications, from any channel, are routed through a common change request workflow before being applied.
- Records are stored with column-level encryption at rest to protect sensitive fields even in the event of infrastructure compromise.
- Full version history is maintained for every record, enabling historical queries for grievance redressal and audit.
- Events are published via WebSub, allowing downstream systems to react to changes in near real-time.
- Data sharing with external consumers is governed by configurable consent policies.
- An Outgestion Pipeline pushes data proactively to partner systems on defined schedules and filters.
- Gen 2 uses FastAPI services and a metadata-driven design; it is a complete replacement for the legacy Odoo-based Social Registry.
- Deployment is Helm-based on Kubernetes.
- The platform claims alignment with DPI and functional registry standards.

## Terminology introduced

- **Register** — a specific registry instance hosted within the platform (e.g., Farmer Register, Household Register); multiple Registers can coexist in one deployment.
- **Functional registry** — a registry that serves as authoritative, interoperable shared infrastructure across agencies, as distinct from a single-application database.
- **Gen 2** — internal designation for the current Registry platform; signals a major architectural break from the Odoo-based predecessor.
- **Partner API** — the API surface by which external systems push data into the Registry programmatically.
- **Ingestion Pipeline** — the bulk and streaming data import facility for external system integrations.
- **Outgestion Pipeline** — a push-based pipeline for proactively delivering data to partner systems according to schedules and filters.
- **Change request workflow** — the approval mechanism every data modification must traverse before being applied to the registry data.
- **WebSub** — the event publishing protocol used to notify downstream subscribers of Registry changes.

## Cross-references

- Social Registry (legacy, Odoo-based, now archived under `_archive/`)
- Farmer Registry (example domain deployment)
- Staff Portal, Beneficiary Portal, Agency App (data entry channels)
- Partner API (system integration channel)
- Dynamic Registry blog post (linked for rationale on registry as DPI)
- Digital Public Infrastructure (DPI) standards
- Functional registry standards (referenced as a compliance target)

## Notes for synthesis

- The explicit contrast between "Gen 2" and the legacy Odoo-based Social Registry is architecturally significant; entity pages for both should make this lineage clear and avoid conflating the two.
- The "functional registry vs application database" distinction (summarised in the source comparison table) is the foundational concept underpinning the platform's design rationale — a concept page for functional registry or registry-as-DPI would be valuable.
- The source lists twelve named capability areas (Unified Registry Model, Change Management, Metadata-Driven Extensibility, etc.) each linking to a dedicated features page; synthesis passes over those feature pages should cross-reference this overview.
- "Consent-aware data sharing" and "configurable consent policies" are mentioned without specifying the consent protocol or framework — the detail pages would need to be ingested to fill this gap.
- The Outgestion Pipeline is mentioned as a distinct capability but receives no detail in this source; it is a synthesis gap.
