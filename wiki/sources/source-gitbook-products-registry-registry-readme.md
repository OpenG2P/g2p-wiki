---
title: OpenG2P Registry Platform — README
type: source
slug: source-gitbook-products-registry-registry-readme
sources:
  - gitbook/products/registry/registry/README.md
related: []
tags:
  - registry
  - platform
  - dpi
  - functional-registry
  - gen2
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: 55819d92f3c5565dd9824d09db452f988060377341ecff3283aab5bb1fb48a39
source_urls:
  - 'https://docs.openg2p.org/latest/products/registry/registry'
---
## Origin

GitBook documentation page at `gitbook/products/registry/registry/README.md` — the top-level README for the OpenG2P Registry (Platform) product.

## Summary

OpenG2P Registry is an open-source platform for building functional registries of individuals, groups, and non-human entities as digital public infrastructure (DPI). A single deployment can host multiple domain-specific Registers (Farmer, Household, Vehicle, etc.) sharing the same core capabilities. The platform is internally called **Gen 2** — a full architectural rewrite from the previous Odoo-based Social Registry — built on FastAPI services with a metadata-driven design. Every data modification, regardless of entry channel, passes through a change-request workflow before being committed, and all changes are versioned, auditable, and published as events via WebSub. Data sharing with external systems is governed by configurable consent policies.

## Key claims

- A registry is distinct from an application database: it provides unique authoritative identifiers, versioned audit trails with approval workflows, and cross-sector interoperability via standard APIs.
- One Registry deployment can host multiple domain Registers; only the domain-specific data model differs — the core (change management, encryption, consent, versioning) is shared.
- All data changes — from Staff Portal, Beneficiary Portal, Agency App, Partner API, or Ingestion Pipeline — pass through the same change-request workflow with verification and approval steps before being applied.
- Records are stored with column-level encryption at rest.
- Full version history of every record is maintained, queryable at any point in time.
- Changes are published via WebSub, enabling near-real-time downstream reactions.
- Data is shared with external consumers only when configurable consent requirements are satisfied.
- An outgestion pipeline supports proactive, schedule-driven push of data to partner systems.
- The platform is cloud-native, deployed via Helm on Kubernetes.
- Gen 2 is built on FastAPI (not Odoo), representing a complete architectural break from the legacy Social Registry.

## Terminology introduced

- **Functional registry** — a registry that serves as an authoritative, interoperable shared infrastructure across government agencies and programmes, as opposed to an isolated application database.
- **Register** — a domain-specific data set hosted within a Registry deployment (e.g., Farmer Register, Household Register).
- **Gen 2** — internal name for the current Registry platform, to distinguish it from the legacy Odoo-based Social Registry.
- **Change request workflow** — the approval pipeline that every data modification must pass through before being committed.
- **Outgestion pipeline** — push-based mechanism for proactively sending Registry data to partner systems on defined schedules.
- **WebSub** — the event-publishing protocol used to notify downstream subscribers of Registry changes.
- **Partner API** — the integration surface allowing external systems to push data into the Registry programmatically.
- **Ingestion Pipeline** — the bulk/streaming import path for external data, with validation and mapping before workflow routing.
- **Consent-aware data sharing** — data-sharing model where external access is gated on configurable consent policies.
- **DPI (Digital Public Infrastructure)** — the broader country-level infrastructure context in which the Registry is designed to operate.

## Cross-references

- Social Registry (legacy Odoo-based predecessor, now archived)
- Farmer Registry (example domain register)
- Staff Portal (data entry channel)
- Beneficiary Portal (data entry channel)
- Agency App (data entry channel)
- MOSIP / identity systems (implied by unique identifier and DPI framing)
- WebSub (event publishing standard)
- OpenG2P blog: "Dynamic Registry: A Foundation for Effective G2P Delivery"

## Notes for synthesis

- The source explicitly frames Gen 2 as a complete architectural break from the Odoo-based Social Registry; entity pages for both should reflect this discontinuity clearly.
- The functional architecture diagram (referenced as an image asset) is not available as text; synthesis cannot derive layer details beyond what the prose describes.
- The source lists twelve named capabilities with links to sub-pages not ingested here; synthesis of feature-level detail requires reading those child pages.
- A Google Drive video embed (`drive.google.com/file/d/1FmAZ4Tf_iFBTtsHJEV4FTm1h95rqq87K`) is referenced but not accessible from this source text.
