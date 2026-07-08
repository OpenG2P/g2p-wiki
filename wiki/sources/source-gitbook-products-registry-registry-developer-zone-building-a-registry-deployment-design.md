---
title: Deployment Design — Building a Registry (Developer Zone)
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-building-a-registry-deployment-design
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/building-a-registry/deployment-design.md
related:
  - entity-farmer-registry
  - entity-openg2p-deployment
tags:
  - registry
  - gen2
  - orm
  - extension-pack
  - developer-zone
  - deployment
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: medium
source_hash: b46b78a653db7605fa57bcfe885017036ca40fbf654fdd968c51b4ed1ec1f3d4
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/building-a-registry/deployment-design
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/building-a-registry/deployment-design.md`, part of the OpenG2P Registry Gen2 developer documentation under "Building a Registry".

## Summary

This page is a developer walkthrough for standing up a domain-specific registry deployment using the OpenG2P Registry Gen2 extension model. Using a Household Registry as the running example, it explains the distinction between a **Register** (a first-class entity that receives a functional ID) and a **Table** (a peripheral attribute store that does not), and shows how each maps to a different base ORM class. It covers forking the reference extension pack repo, defining SQLAlchemy ORM models by inheriting from `G2PRegister`, `G2PTable`, and optional mix-ins (`G2PGeo`, `G2PPerson`), defining parallel version-history ORM models, and outlines the remaining steps (Pydantic models, service classes, naming conventions, database seed scripts) without fully detailing them.

## Key claims

- A domain-specific registry is built by forking `github.com/OpenG2P/openg2p-registry-gen2-extensions` and creating a folder for the new extension (e.g. `household_extension`).
- The fundamental modelling decision is: entities that require a **functional ID** become **Registers** (extend `G2PRegister`); peripheral attribute stores that do not need functional IDs become **Tables** (extend `G2PTable`).
- `G2PRegister` provides `internal_record_id` (UUID PK), `functional_record_id`, `link_internal_record_id`, `link_foundational_id`, `record_name`, `created_by`/`at`, `last_approved_by`/`at`, and `search_text`.
- `G2PTable` provides a similar audit/linkage skeleton (`internal_record_id`, `link_internal_record_id`, `link_foundational_id`, `created_by`/`at`, `last_approved_by`/`at`) but omits `functional_record_id` and `search_text`.
- Geographic attributes (`latitude`, `longitude`, `plus_code`, `address_line_1/2`, `postal_code`, `country_code`, `geo_lowest_level_value_id`, `geo_code_hierarchy_json`) are mixed in via `G2PGeo`.
- Demographic/person attributes (name parts, gender, birth date, phone/email, marital status, occupation, income level, language, education, registration date) are mixed in via `G2PPerson`.
- Every Register must also have a corresponding version-history ORM model extending `G2PRegisterHistory` (with the same optional mix-ins); every Table has a history model extending `G2PTableHistory`.
- Database seed scripts are categorised into: registry-configurations, register_metadata, lookup-data, registry-inbound-message-rules, registry-outbound-messages-templates, data-models, register-data, and master-data-service.
- The target folder for ORM models inside the extension is `src/openg2p_registry_<domain>_extension/register_domain/`.

## Terminology introduced

- **Register** — a registry entity that is formally managed, including allocation of a functional ID; built by extending `G2PRegister`.
- **Table** — a peripheral attribute store attached to a Register; no functional ID, no formal registry lifecycle; built by extending `G2PTable`.
- **Extension Pack** — a forked repository (from `openg2p-registry-gen2-extensions`) that encapsulates all domain-specific ORM models, Pydantic schemas, services, and seed data for one deployment target.
- **G2PRegister** — abstract SQLAlchemy base class for Register entities; provides functional ID, audit, linkage, and search fields.
- **G2PTable** — abstract SQLAlchemy base class for Table entities; provides audit and linkage fields without functional ID.
- **G2PGeo** — abstract SQLAlchemy mix-in for geographic/address attributes.
- **G2PPerson** — abstract SQLAlchemy mix-in for demographic/person attributes.
- **G2PRegisterHistory / G2PTableHistory** — abstract base classes for version-history counterparts of Register and Table models.
- **functional_record_id** — the domain-allocated functional identifier assigned to a Register record (distinct from the internal UUID PK).
- **internal_record_id** — the internal UUID primary key used for system-level record linkage.
- **link_internal_record_id** — FK-like field linking a record to its parent's `internal_record_id`.

## Cross-references

- OpenG2P Registry Gen2 Extensions repository (`openg2p-registry-gen2-extensions`)
- Farmer Registry extension (`farmer_extension`) — referenced as a working example inside the extensions repo
- Registry Gen2 core platform (provides `G2PRegister`, `G2PTable`, `G2PGeo`, `G2PPerson`, `G2PRegisterHistory`, `G2PTableHistory` base classes)
- Master Data Service — mentioned as a separate target for certain seed database scripts

## Notes for synthesis

- Steps 4–9 (Pydantic models, service classes, naming conventions, database scripts) are listed as section headings but contain no body text; the source is incomplete for those steps. Confidence is set to `medium` accordingly.
- The source shows ORM column definitions in code blocks, which are informative for the base-class contract but should not be reproduced verbatim in entity pages — characterise the mix-in boundaries instead.
- It is not stated which Python package or repo provides the abstract base classes (`G2PRegister` etc.); that detail belongs in the entity page for the Registry Gen2 core package once confirmed.
- The `link_foundational_id` field appears in both `G2PRegister` and `G2PTable`; its relationship to MOSIP or other foundational ID systems is implied but not spelled out here.
