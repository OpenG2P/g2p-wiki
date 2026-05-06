---
title: Deployment Design — Building a Registry (Developer Zone)
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-building-a-registry-deployment-design
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/building-a-registry/deployment-design.md
related: []
tags:
  - registry
  - developer-zone
  - orm
  - deployment-design
  - extension-pack
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: medium
source_hash: b46b78a653db7605fa57bcfe885017036ca40fbf654fdd968c51b4ed1ec1f3d4
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/building-a-registry/deployment-design
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/building-a-registry/deployment-design.md`, part of the OpenG2P Registry developer zone under "Building a Registry."

## Summary

This page walks through the concrete steps for designing a Registry deployment for a target domain, using a Household Registry as the worked example. It distinguishes between Registers (entities that receive a functional ID) and Tables (peripheral data stores without functional ID management), then shows how to fork the `openg2p-registry-gen2-extensions` repo and create an extension pack. The bulk of the page defines the ORM model hierarchy: `G2PRegister` is the base for all register entities, `G2PTable` is the base for peripheral tables, and each can be composed with `G2PGeo` or `G2PPerson` mixins. Version-history counterparts (`G2PRegisterHistory`, `G2PTableHistory`) must be defined for every register or table. The page lists additional steps — Pydantic models, service classes, naming conventions, and database seed scripts — but these sections contain no body content, indicating the document is incomplete.

## Key claims

- A Registry deployment requires forking `https://github.com/OpenG2P/openg2p-registry-gen2-extensions` and creating a domain-specific extension folder (e.g., `household_extension`).
- All REGISTER classes must extend `G2PRegister`, which provides `internal_record_id` (UUID primary key), `functional_record_id` (unique, nullable), `link_internal_record_id`, `link_foundational_id`, `record_name`, audit fields (`created_by`, `created_at`, `last_approved_at`, `last_approved_by`), and `search_text`.
- Address-bearing registers additionally extend `G2PGeo`, which provides latitude, longitude, altitude, plus_code, address lines, postal_code, country_code, and `geo_code_hierarchy_json` (JSONB).
- Person registers additionally extend `G2PPerson`, which provides foundational_id, name fields, gender, birth_date, phone_numbers (JSONB), emails (JSONB), marital_status, occupation, income_level, language_code, education_level, and registration_date.
- Peripheral data stores that do not require functional ID management must extend `G2PTable` instead of `G2PRegister`; `G2PTable` omits `functional_record_id`, `record_name`, `record_image_storage_id`, and `search_text`.
- Every register and table must have a corresponding history class (`G2PRegisterHistory` / `G2PTableHistory`) stored in a separate `_history_` table.
- Database scripts are categorised into: registry-configurations, register_metadata, lookup-data, registry-inbound-message-rules, registry-outbound-message-templates, data-models, register-data, and master-data-service scripts.

## Terminology introduced

- **Register** — a registry entity class that extends `G2PRegister` and is assigned a functional ID for every record.
- **Table** — a peripheral data store extending `G2PTable`, used when no functional ID is required (e.g., vehicles owned by an individual).
- **G2PRegister** — abstract ORM base class for all register entities.
- **G2PTable** — abstract ORM base class for peripheral attribute tables.
- **G2PGeo** — ORM mixin providing geographic/address fields.
- **G2PPerson** — ORM mixin providing person demographic fields.
- **G2PRegisterHistory / G2PTableHistory** — abstract base classes for version-history tables corresponding to each register or table.
- **Extension Pack** — a fork of `openg2p-registry-gen2-extensions` containing domain-specific ORM models, Pydantic models, services, and database scripts for a given deployment.
- **functional_record_id** — the domain-meaningful identifier assigned to a register record, distinct from the internal UUID primary key.
- **internal_record_id** — the UUID primary key used internally across all register and table entities.

## Cross-references

- `openg2p-registry-gen2-extensions` GitHub repository (reference implementation for extension packs, includes `farmer_extension` as example)
- OpenG2P Registry Gen 2 platform (the system being extended)
- Household Registry (the worked deployment example)
- Individuals Register and Household Register (the two registers in the example)
- Vehicles Table (the peripheral table example)
- master-data-service (referenced as a target for a category of database scripts)

## Notes for synthesis

- Steps 4 through 9 (Pydantic models, service classes, naming conventions, database scripts) are listed as headings with no body content — the document is incomplete. Any entity or concept page derived from this source should flag these areas as gaps requiring supplemental sources.
- The `farmer_extension` in `openg2p-registry-gen2-extensions` is mentioned as a reference implementation but not described; entity pages should cross-reference it if richer documentation exists elsewhere.
- The distinction between `G2PRegister` and `G2PTable` is a key architectural decision point that should be surfaced in a concept page on functional ID management or registry extension patterns.
- The `link_internal_record_id` field on both `G2PRegister` and `G2PTable` implies a parent-child linking pattern, but the page does not explain how this linking works at query time — a gap for synthesis.
