---
title: Register Metadata (Registry Developer Zone)
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-and-register-metadata-readme
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/README.md
related: []
tags:
  - registry
  - metadata
  - developer-zone
  - dynamic-ui
  - orm
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: medium
source_hash: da3164f00aa3cc8b0281cb81d813c2d67c97b0f4bf026f53e4549fd6133089ef
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/README.md`, part of the Registry developer zone section on building a registry.

## Summary

Beyond ORM models and Pydantic schemas, the OpenG2P Registry platform requires each register to be declared in platform metadata tables. These metadata definitions drive dynamic platform behaviour: register discovery, UI rendering configuration, API request routing, and loading of service classes and domain models. The primary metadata table is `g2p_register_definition`. Metadata can be populated either via database configuration scripts or through the Configuration section of the Registry Staff UI.

## Key claims

- The platform uses a dedicated metadata layer separate from ORM models and Pydantic schemas to describe registers.
- The primary metadata table is `g2p_register_definition`.
- Platform capabilities driven by this metadata include: register discovery, UI rendering configuration, API routing, and service/domain-model loading.
- The Registry UI layer reads these metadata definitions to dynamically render register interfaces and workflows.
- Metadata can be created via database configuration scripts or through the Registry Staff UI's Configuration section.

## Terminology introduced

- **`g2p_register_definition`** — the primary platform metadata table that stores register definitions used for dynamic behaviour.
- **Register metadata** — platform-level definitions of a register, distinct from its ORM model or Pydantic schema, stored in metadata tables.

## Cross-references

- OpenG2P Registry platform
- Registry Staff UI (Configuration section)
- ORM models (register data storage layer)
- Pydantic schemas (register validation and API data structures)

## Notes for synthesis

The page is a brief conceptual introduction; it names `g2p_register_definition` as the key table but does not document its columns or schema. Deeper detail on the table structure should be sought in migration files or sibling developer-zone pages. The distinction between ORM models, Pydantic schemas, and metadata tables is a three-layer pattern worth capturing in a concept page.
