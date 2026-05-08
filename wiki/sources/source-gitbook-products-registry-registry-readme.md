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
  - dpi
  - functional-registry
  - gen2
created: 2026-05-08T00:00:00.000Z
updated: 2026-05-08T00:00:00.000Z
confidence: high
source_hash: 8f3a87f6729926f425691759eef320644356862068c0fdc10be48173bd328d94
source_urls:
  - 'https://docs.openg2p.org/latest/products/registry/registry'
---
## Origin

GitBook page at `gitbook/products/registry/registry/README.md` — the top-level README for the OpenG2P Registry (Platform) product.

## Summary

OpenG2P Registry is an open-source platform for building functional registries of individuals, groups, and non-human entities designed to fit into a country's digital public infrastructure (DPI). A single deployment can host multiple named Registers (e.g., Farmer, Household, Vehicle) governed by shared change-management, version history, and consent-aware data sharing workflows. The platform is internally called **Gen 2**, a major architectural evolution from the previous Odoo-based Social Registry; it is built on FastAPI services with a metadata-driven design. Every data modification — regardless of entry channel — passes through a change-request workflow before being committed, and all changes are published via WebSub for downstream consumption. The core platform is domain-agnostic; domain specificity is achieved by extending metadata-driven register definitions.

## Key claims

- A registry differs from an application database in four dimensions: purpose (authoritative cross-ecosystem truth vs. single-app store), identifiers (unique real-world-mapped IDs vs. app-specific keys), change management (versioned audit trails with approval vs. direct unaudited writes), and interoperability (standard cross-sector APIs vs. tightly coupled system-specific access).
- One deployment of OpenG2P Registry can host multiple Registers of any domain (Farmer, Social, Household, Vehicle, Disability, Crop, etc.) on the same underlying platform.
- Data entry channels include Staff Portal, Beneficiary Portal, and Agency App; all feed the same change-management pipeline.
- External systems integrate via a Partner API and an Ingestion Pipeline; data is validated, mapped, and routed through the standard approval workflow.
- Records are stored with column-level encryption at rest.
- A full version history of every record is maintained and queryable at any time.
- Changes are published via WebSub, enabling near-real-time downstream reactions.
- Data sharing with external consumers is governed by configurable consent policies.
- An Outgestion Pipeline provides push-based proactive data delivery to partner systems.
- Gen 2 is a complete rewrite from the Odoo-based predecessor; it uses FastAPI services and a metadata-driven architecture.

## Terminology introduced

- **Registry** — the OpenG2P platform; an authoritative, interoperable data platform serving multiple agencies and programmes simultaneously.
- **Register** — a named, domain-specific dataset hosted within the Registry (e.g., Farmer Register, Household Register).
- **Gen 2** — the internal name for this version of the Registry, distinguishing it from the Odoo-based Social Registry predecessor.
- **Partner API** — the programmatic integration surface for external systems to push data into the Registry.
- **Ingestion Pipeline** — the bulk/streaming data import subsystem.
- **Outgestion Pipeline** — the push-based pipeline for proactively sending data to partner systems.
- **Change request workflow** — the verification and approval process every data modification must pass through.
- **WebSub** — the event-publishing mechanism used to notify downstream subscribers of Registry changes.
- **Consent-aware data sharing** — the pattern of sharing data with external consumers only when configurable consent requirements are satisfied.
- **Metadata-driven extensibility** — the design approach where registers, sections, fields, and UI are configured through metadata rather than code.
- **Functional registry** — a registry that serves as shared, interoperable infrastructure (as opposed to an application-specific database).

## Cross-references

- Social Registry (predecessor, Odoo-based, archived)
- Staff Portal (data entry channel)
- Beneficiary Portal (data entry channel)
- Agency App (data entry channel)
- Partner API (system integration surface)
- Ingestion Pipeline (bulk/streaming import)
- Outgestion Pipeline (push-based export)
- WebSub (event publishing)
- OpenG2P DPI concepts (digital public infrastructure context)
- Blog: "Dynamic Registry: A Foundation for Effective G2P Delivery"

## Notes for synthesis

- The source explicitly positions the Registry as DPI-layer infrastructure, not an application — this is architecturally significant and should be surfaced in any entity page.
- The Gen 2 / Odoo distinction is flagged prominently; the archived Social Registry docs may contain conflicting or complementary detail that should not be merged silently.
- The functional architecture diagram is referenced but not reproduced here (`registr-gen2-functional-architecture.jpg`); the synthesis pass cannot inspect the image content.
- The source links to several feature sub-pages (change management, ingestion pipeline, consent-aware sharing, etc.) that are likely ingested separately and should be cross-linked when those source pages exist.
