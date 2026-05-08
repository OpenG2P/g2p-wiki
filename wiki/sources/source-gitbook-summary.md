---
title: OpenG2P GitBook Documentation — Table of Contents
type: source
slug: source-gitbook-summary
sources:
  - gitbook/SUMMARY.md
related:
  - entity-farmer-registry
tags:
  - gitbook
  - documentation
  - structure
  - registry
  - pbms
  - spar
  - g2p-bridge
created: 2026-05-07T00:00:00.000Z
updated: 2026-05-07T00:00:00.000Z
confidence: high
source_hash: a00745db7eed8d70ccbdc8c75a2936d43ae2be8b2b3add8dda2c557aa64720fc
source_urls:
  - 'https://docs.openg2p.org/latest/SUMMARY'
---
## Origin

Top-level GitBook navigation index at `gitbook/SUMMARY.md`, the master table of contents for the OpenG2P documentation repository.

## Summary

This file is the structural skeleton of the entire OpenG2P GitBook documentation. It organises content into four major products (Registry, PBMS, SPAR, G2P Bridge) and a Platform section covering architecture and shared services. The Registry product has two generations: the current "OpenG2P Registry (Platform)" with comprehensive feature, design, developer, and deployment sections, and an archived "Social Registry (Gen1)" under `_Archive`. PBMS similarly splits into a current-generation design section and a "Previous Generation" section documenting the legacy Odoo-based implementation across approximately 40 individual module pages. SPAR and G2P Bridge each have their own feature, design, deployment, and developer documentation trees. The SUMMARY also reveals which areas have deep documentation versus thin stubs.

## Key claims

- OpenG2P documentation is structured into four product areas: Registry, PBMS, SPAR, and G2P Bridge, plus a Platform section.
- The Registry product has two generations: the current "OpenG2P Registry (Platform)" and the archived "Social Registry (Gen1)" under the `_Archive` path convention.
- PBMS has a current-generation design section and a "Previous Generation" section documenting a legacy Odoo-based implementation with approximately 40 individual Odoo module pages.
- SPAR has two primary components with separate documentation trees: SPAR Mapper and SPAR Self Service, each with separate developer install paths.
- G2P Bridge is the payment disbursement layer with inbound APIs from PBMS, outbound APIs to SPAR (mapper) and sponsor banks, and an example bank implementation for testing.
- The documentation distinguishes "Farmer Registry" and "National Social Registry" as separate registry product variants alongside the main platform registry, each with only a single top-level page.
- Registry design documentation covers: data model, metadata seeding, change management, ingestion/outgestion pipelines, consent management, encryption at rest, partner APIs, deduplication, VC issuance, OIDC registrant authentication, UI engineering, score computation, functional ID generation, audit trail, completion score, dynamic languages, and intake forms.
- PBMS previous-generation Odoo module documentation includes payment managers (G2P Connect, Payment Hub EE, Simple Mpesa, In Files), entitlement types (default, voucher, in-kind, differential), notification managers, and OpenID VCI modules.
- SPAR performance testing documentation is broken down by individual API operation: Resolve, Link, Unlink, Update.
- Registry is at version v4.0.0; PBMS has a Helm Chart 4.x; SPAR has released 1.0.0 and 1.1.0; G2P Bridge has released 1.0.2 — version numbering conventions differ across products.

## Terminology introduced

- **PBMS** — Program and Benefit Management System; the program eligibility, enrolment, and disbursement product.
- **SPAR** — Social Payments Account Registry; the financial address mapper that resolves beneficiary IDs to payment accounts.
- **G2P Bridge** — the disbursement processing layer that sits between PBMS and sponsor banks.
- **Registry vs Register** — a conceptual distinction documented as a dedicated page under the Registry developer zone.
- **Completion Score** — a computed score on registry records; has a dedicated design page.
- **Intake Forms** — a registry data entry mechanism with its own design section.
- **MTS Connector** — a connector type in PBMS previous-generation used to import data from external systems (ODK, OpenG2P Registry).
- **ODK Importer** — a feature in both Registry and PBMS for importing ODK form submissions.
- **WebSub** — event publishing integration used in Registry for data sharing with downstream consumers.
- **G2P Connect** — a payment interoperability standard; referenced as a payment manager type in PBMS.
- **PMT (Proxy Means Test)** — an eligibility scoring mechanism documented in PBMS previous-generation.
- **eSignet** — identity and authentication integration used for registrant authentication and VC issuance.
- **Inji** — a credential wallet used for downloading verifiable credentials issued by Registry and PBMS.
- **4sure** — a repository listed under PBMS previous-generation developer zone; purpose not described in SUMMARY.
- **Enumerator ID** — a field or concept used in the archived Social Registry offline-assisted registration feature.

## Cross-references

- OpenG2P Registry (Platform) — current-generation registry product
- Social Registry (Gen1) — archived previous-generation registry
- Farmer Registry — a registry product variant with a single top-level documentation page
- National Social Registry — a registry product variant with a single top-level documentation page
- PBMS — Program and Benefit Management System
- SPAR Mapper — financial address mapper component of SPAR
- SPAR Self Service — self-service UI and API component of SPAR
- G2P Bridge — disbursement middleware between PBMS and sponsor banks
- Identity and Access Management — platform service (documentation truncated in source)
- Audit Manager — platform service (documentation truncated in source)
- eSignet — external identity and authentication system
- Fayda ID — Ethiopian national ID integration referenced in archived Registry docs
- Keycloak — authentication provider used for staff portal OIDC login in PBMS previous-generation
- Payment Hub EE — payment integration referenced as an Odoo module in PBMS previous-generation
- RabbitMQ — message broker referenced in Registry and PBMS datashare modules

## Notes for synthesis

- The SUMMARY.md content is truncated in the provided source — the Platform Services section cuts off mid-sentence at the Audit Manager entry. Content beyond that point is not captured here.
- The `_Archive` path convention marks deprecated content; the ingest rules specify skipping `_Archive` paths, so archived Social Registry content may not be separately ingested as source pages.
- "Previous Generation" in PBMS and `_Archive` in Registry serve equivalent purposes (legacy content) but use different naming conventions — worth noting in entity pages for Registry and PBMS.
- The path `products/pbms/design/workflow-design.md` mixes a `products/` prefix with an otherwise `pbms/`-rooted tree; this is a potential path inconsistency in the source documentation.
- "Farmer Registry" and "National Social Registry" appear as single-page entries with no sub-pages visible in the SUMMARY — they may be thin stubs rather than fully documented product variants.
