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
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: deb26f09c35a81ab6c56b9f8f73d997c4487460967fa72960071c19996884c2c
source_urls:
  - https://docs.openg2p.org/products/registry/registry
---
## Origin

GitBook page at `gitbook/products/registry/registry/README.md` — the top-level README for the OpenG2P Registry (Platform), internally called Gen 2.

## Summary

OpenG2P Registry is an open-source platform for building functional registries of individuals, groups, and non-human entities, designed to fit into a country's digital public infrastructure (DPI). A single deployment can host multiple named Registers (e.g., Farmer Register, Household Register) across any domain, all governed by the same core capabilities: change-management workflows, version history, column-level encryption, and consent-aware data sharing. The platform is architecturally organised into data-entry channels (Staff Portal, Beneficiary Portal, Agency App), system-integration channels (Partner API, Ingestion Pipeline), and downstream capabilities (event publishing via WebSub, outgestion pipeline). It is a complete rewrite from the prior Social Registry built on Odoo; Gen 2 is built on FastAPI with a metadata-driven design. Development has moved to [`github.com/OpenG2P/registry-platform`](https://github.com/OpenG2P/registry-platform).

## Key claims

- OpenG2P Registry is a **core platform** — domain-specific registers (Farmer, Social, Household, Vehicle, Disability, Crop, etc.) are implemented by extending the same core; only the data model differs per domain.
- A **registry** differs from an application database in four key dimensions: purpose (authoritative cross-ecosystem source of truth vs. single-app store), identifiers (unique meaningful IDs vs. app-specific keys), change management (versioned audit trails with approval workflows vs. direct unaudited writes), and interoperability (cross-sector standard APIs vs. tightly coupled).
- Every data modification — regardless of entry channel — passes through a **change request workflow** with verification and approval steps before being applied to the data.
- Records are stored with **column-level encryption at rest**, protecting sensitive fields even under infrastructure compromise.
- The platform maintains a **full version history** of every record, queryable at any time (required for grievance redressal and audit).
- Changes are published to downstream subscribers via **WebSub** (event publishing).
- Data is shared externally only when **consent requirements** are satisfied, governed by configurable consent policies.
- An **outgestion pipeline** proactively pushes data to partner systems on defined schedules and filters.
- The platform is deployed via **Helm charts on Kubernetes** (cloud-native).
- Gen 2 is a major architectural departure from the previous Social Registry (Odoo-based); Gen 2 uses FastAPI services with a metadata-driven design.
- The repository has moved to [`github.com/OpenG2P/registry-platform`](https://github.com/OpenG2P/registry-platform) on GitHub.

## Terminology introduced

- **Register** — a named registry instance hosted within the platform (e.g., Farmer Register, Individual Register, Household Register); one deployment can host many.
- **Functional registry** — a registry that acts as shared authoritative infrastructure for multiple agencies/programmes, as distinct from an isolated application database.
- **Gen 2** — internal name for the current OpenG2P Registry platform (FastAPI-based, metadata-driven), distinguishing it from the legacy Odoo-based Social Registry.
- **Partner API** — the system-integration surface for external systems to push data programmatically into the Registry.
- **Ingestion Pipeline** — bulk and streaming import channel from external systems; data is validated, mapped, and routed through the approval workflow.
- **Outgestion Pipeline** — push-based pipeline for proactively sending data to partner systems on schedules and filters.
- **WebSub** — the event-publishing protocol used to notify downstream subscribers of Registry changes.
- **Change request workflow** — the mandatory approval pipeline that every data modification must pass through before being applied.
- **Programme Register** — a register variant associated with a specific programme (mentioned in the Unified Registry Model capability).

## Cross-references

- Social Registry (legacy, Odoo-based) — predecessor platform, archived
- Staff Portal — data-entry channel feeding the change-management pipeline
- Beneficiary Portal — data-entry channel feeding the change-management pipeline
- Agency App — data-entry channel feeding the change-management pipeline
- Partner API — system integration surface
- WebSub — event-publishing integration
- Unified Registry Model, Change Management, Metadata-Driven Extensibility, Ingestion Pipeline, Data Integrity & Encryption, Consent-Aware Data Sharing, Event Publishing, Audit & Traceability, Dynamic UI Rendering, Cloud-Native Deployment, Standards Compliance, Observability — named feature pages under the Registry documentation
- Dynamic Registry blog post referenced for rationale

## Notes for synthesis

- The page explicitly positions the Registry as DPI-grade shared infrastructure, not application-specific storage — this rationale is load-bearing for the entity page.
- The Gen 2 vs. legacy Social Registry distinction is architecturally significant: FastAPI + metadata-driven vs. Odoo. Entity synthesis should flag that the old Social Registry pages (under `_archive/`) describe a deprecated system.
- The repository location ([`github.com/OpenG2P/registry-platform`](https://github.com/OpenG2P/registry-platform)) is stated as the "new home" — synthesis should verify this against `raw/repos/` manifest if that repo has been ingested.
- The source does not describe internal data-model specifics or API surface details — those will come from deeper feature pages and the repo itself.
- "Programme Register" is introduced in the capabilities table without definition; synthesis should look for a definition in `features/unified-registry-model.md`.
