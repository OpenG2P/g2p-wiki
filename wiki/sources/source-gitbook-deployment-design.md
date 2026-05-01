---
title: "Deployment Design: Building a Registry Extension"
type: source
slug: source-gitbook-deployment-design
sources:
  - gitbook/products/registry/registry/developer-zone/building-a-registry/deployment-design.md
related: []
tags:
  - registry
  - deployment
  - orm
  - developer
  - extension
created: 2026-05-01
updated: 2026-05-01
confidence: medium
---

## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/building-a-registry/deployment-design.md`, part of the OpenG2P Registry developer zone documentation on building a registry extension.

## Summary

This source describes the step-by-step process for designing a registry deployment for a target domain, using a Household Registry as a worked example. It distinguishes between Registers (entities that receive functional IDs and have formal registry management) and Tables (peripheral attribute stores that do not). Developers extend the `openg2p-registry-gen2-extensions` repo by forking it and creating a domain-specific extension pack. ORM models for each Register inherit from `G2PRegister` plus optional mixins (`G2PGeo`, `G2PPerson`), while peripheral stores inherit from `G2PTable`. Version history models mirror the primary models using `G2PRegisterHistory` and `G2PTableHistory`. The source also outlines that Pydantic models, service classes, and database seed scripts must be defined as subsequent steps, though these steps are only named without detail.

## Key claims

- A Registry deployment requires identifying which domain entities are **Registers** (with functional IDs and formal registry lifecycle) versus plain **Tables** (peripheral attribute stores without functional ID management).
- The canonical starting point is forking `https://github.com/OpenG2P/openg2p-registry-gen2-extensions`; a reference implementation (`farmer_extension`) is available in that repo.
- Every Register ORM class must extend `G2PRegister`, which provides `internal_record_id` (UUID primary key), `functional_record_id`, `link_internal_record_id`, `link_foundational_id`, `record_name`, audit fields (`created_by`, `created_at`, `last_approved_at`, `last_approved_by`), and `search_text`.
- Registers that carry address data must additionally extend `G2PGeo`, which provides latitude, longitude, altitude, plus_code, address lines, postal code, country code, and a JSONB geo code hierarchy.
- Person-type registers extend `G2PPerson`, which contributes name fields, `foundational_id`, gender, birth date, contact fields (JSONB phone numbers and emails), marital status, occupation, income level, language, education level, and registration date.
- Peripheral stores (no functional ID) extend `G2PTable` instead of `G2PRegister`; `G2PTable` provides `internal_record_id`, link fields, and audit fields but omits `functional_record_id` and `record_name`.
- Each Register and Table requires a corresponding history model (`G2PRegisterHistory` / `G2PTableHistory`) stored in a separate history table.
- Database seed scripts are organised into eight categories: registry-configurations, register_metadata, lookup-data, registry-inbound-message-rules, registry-outbound-messages-templates, data-models, register-data, and master-data-service scripts.

## Terminology introduced

- **Register** — a domain entity with full registry lifecycle management, including a functional ID allocation; modelled by extending `G2PRegister`.
- **Table** — a peripheral attribute store attached to a Register record, without functional ID management; modelled by extending `G2PTable`.
- **G2PRegister** — abstract ORM base class for all Register entities, supplying audit and identity fields.
- **G2PTable** — abstract ORM base class for peripheral table entities.
- **G2PGeo** — abstract ORM mixin providing geolocation and address fields.
- **G2PPerson** — abstract ORM mixin providing personal demographic fields for individual-type registers.
- **G2PRegisterHistory / G2PTableHistory** — abstract base classes for version-history mirror tables.
- **Registry Extension Pack** — a forked/extended module that packages the ORM models, Pydantic schemas, service classes, and database scripts for a specific registry domain.
- **functional_record_id** — the domain-level identifier assigned to a registered entity (as opposed to the internal UUID).
- **internal_record_id** — the system-internal UUID primary key for every Register and Table record.

## Cross-references

- OpenG2P Registry (gen2) platform
- `openg2p-registry-gen2-extensions` GitHub repository
- Farmer extension reference implementation
- Social Registry / Household Registry (deployment target used as the running example)
- master-data-service (referenced for a separate category of database seed scripts)

## Notes for synthesis

- Steps 4 through 7 (Pydantic models, history Pydantic models, service classes, naming conventions) are listed as headings with no body content — the source is incomplete for those steps. Any entity page covering registry extension development should flag these as undocumented gaps.
- The source does not describe how `functional_record_id` values are generated or assigned — only that the field exists and is nullable/unique. The ID allocation mechanism is not explained here.
- The distinction between `link_foundational_id` (a link to a national/foundational ID) and `functional_record_id` (a domain-level ID) is present in the field list but not explicitly explained in prose; inference is required.
- The `G2PRegisterHistoryHousehold` and `G2PRegisterHistoryIndividual` example snippets both use the class name `G2PRegisterHistoryHousehold` — the second one appears to be a copy-paste error in the source.
- No version or commit SHA is provided for the extension repo reference.
