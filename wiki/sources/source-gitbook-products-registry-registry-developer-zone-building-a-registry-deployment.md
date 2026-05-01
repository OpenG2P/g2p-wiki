---
title: 'Deployment Design: Building a Registry (Developer Zone)'
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-building-a-registry-deployment
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/building-a-registry/deployment-design.md
related: []
tags:
  - registry
  - developer
  - orm
  - deployment
  - extension-pack
  - data-model
created: 2026-05-01T00:00:00.000Z
updated: 2026-05-01T00:00:00.000Z
confidence: medium
source_hash: b46b78a653db7605fa57bcfe885017036ca40fbf654fdd968c51b4ed1ec1f3d4
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/building-a-registry/deployment-design.md`, part of the OpenG2P Registry developer zone documentation on building a registry deployment for a target domain.

## Summary

This document describes how a developer creates a domain-specific registry deployment by forking the `openg2p-registry-gen2-extensions` repository and defining ORM models for Registers and Tables. It distinguishes between two base types: `G2PRegister` (for entities that require functional ID allocation and formal registry functionality) and `G2PTable` (for auxiliary attribute stores that do not require functional IDs). Mixin classes `G2PGeo` and `G2PPerson` add geographic and personal-demographic fields respectively. Version history ORM models must be defined in parallel for each Register and Table. The document also enumerates nine categories of database scripts required for a deployment, but does not elaborate on steps 4–9 of the overall build process (Pydantic models, service classes, naming conventions, and database scripts).

## Key claims

- A registry deployment is created by forking `https://github.com/OpenG2P/openg2p-registry-gen2-extensions` and creating a domain-specific extension folder within it.
- All REGISTER classes must extend `G2PRegister`, which provides `internal_record_id` (UUID primary key), `functional_record_id`, `link_internal_record_id`, `link_foundational_id`, `record_name`, `record_image_storage_id`, `created_by`, `created_at`, `last_approved_at`, `last_approved_by`, and `search_text`.
- Peripheral data stores that do not require functional ID allocation should extend `G2PTable` instead of `G2PRegister`; `G2PTable` provides `internal_record_id`, `link_internal_record_id`, `link_foundational_id`, and audit fields only.
- The `G2PGeo` mixin adds `latitude`, `longitude`, `altitude`, `plus_code`, `address_line_1`, `address_line_2`, `postal_code`, `country_code`, `geo_lowest_level_value_id`, and `geo_code_hierarchy_json`.
- The `G2PPerson` mixin adds personal demographic fields including name parts, `gender`, `birth_date`, `phone_numbers`, `emails`, `marital_status`, `occupation`, `income_level`, `language_code`, `education_level`, and `registration_date`.
- Version history ORM models must be defined for every Register (`G2PRegisterHistory` subclass) and every Table (`G2PTableHistory` subclass), with their own dedicated database tables.
- Nine categories of database scripts are required: registry-configurations, register\_metadata, lookup-data, registry-inbound-message-rules, registry-outbound-messages-templates, data-models, register-data, and scripts for master-data-service (the ninth is listed separately for master-data-service).
- A reference implementation named `farmer_extension` exists in the extensions repository and can be used as a template.

## Terminology introduced

- **REGISTER** — a domain entity in OpenG2P registry infrastructure that has formal registry functionality, including allocation of a `functional_record_id` to every record.
- **G2PRegister** — the abstract ORM base class all Register models must extend; provides identity, linkage, audit, and search fields.
- **G2PTable** — the abstract ORM base class for auxiliary attribute stores where functional ID management is not required.
- **G2PGeo** — abstract ORM mixin supplying geographic/address fields to a Register or Table class.
- **G2PPerson** — abstract ORM mixin supplying personal demographic fields to a Register class.
- **internal\_record\_id** — UUID primary key generated internally for every Register or Table record.
- **functional\_record\_id** — a unique, externally meaningful identifier assigned to a Register record (absent in G2PTable).
- **link\_internal\_record\_id** — foreign-key-style link to the `internal_record_id` of a parent record.
- **link\_foundational\_id** — link to a foundational identity record (e.g., national ID).
- **Extension Pack** — a domain-specific module forked from `openg2p-registry-gen2-extensions` that defines ORM models, Pydantic models, service classes, and database scripts for a target registry domain.

## Cross-references

- OpenG2P Registry (the platform being extended)
- openg2p-registry-gen2-extensions (GitHub repository, base for extension packs)
- farmer\_extension (reference implementation within the extensions repository)
- master-data-service (requires its own set of database scripts)
- Social Registry (implied consumer of the registry deployment pattern)

## Notes for synthesis

- The source document is incomplete: steps 4 (Pydantic models for Registers and Tables), 5 (Pydantic models for version histories), 6 (Service classes), 7 (Naming conventions), 8 (Database scripts detail), and 9 (master-data-service scripts) are listed as section headings with no body content. Confidence is set to `medium` because the ORM model content is well-specified but the overall build process is only partially documented.
- The target folder path shown in the document references `openg2p-registry-farmer-extension` rather than `household_extension`, which appears to be a copy-paste inconsistency in the source.
- The distinction between G2PRegister and G2PTable (functional ID vs. no functional ID) is a core architectural decision that the entity and concept synthesis passes should surface prominently.
- `G2PRegisterHistory` and `G2PTableHistory` base classes are referenced but their field definitions are not given in this source.
