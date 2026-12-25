---
title: Registry Addons — PBMS Developer Guide (README)
type: source
slug: source-gitbook-pbms-developer-zone-tech-guides-registry-addons-readme
sources:
  - gitbook/pbms/developer-zone/tech-guides/registry-addons/README.md
related:
  - entity-farmer-registry
  - entity-pbms
tags:
  - pbms
  - registry
  - odoo
  - addon
  - developer-guide
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: medium
source_hash: fdacc520246647d7afbae99537c0a8da20a77c22534efd6cf342894295429111
source_urls:
  - https://docs.openg2p.org/products/pbms/developer-zone/tech-guides/registry-addons
---
## Origin

GitBook page at `gitbook/pbms/developer-zone/tech-guides/registry-addons/README.md` — the overview page for Registry Addon Odoo Modules in the PBMS developer zone.

## Summary

This page introduces two Odoo addon modules — `g2p_registry_addon` and `g2p_registry_type_addon` — that provide a standardised contract and abstraction layer for integrating G2P Registries with PBMS Odoo. The addons separate registry-specific views, models, security rules, and static files from the core PBMS Odoo module, ensuring consistent behaviour across different registry types. Developers can implement custom versions to add new registry types (farmer, student, worker) without touching core PBMS logic. Importantly, the addons do not replicate data stored in the G2P Registry itself; they exist in PBMS for viewing and ideation purposes only. The page links to child pages covering key components and an example implementation workflow.

## Key claims

- The two addon modules are `g2p_registry_addon` and `g2p_registry_type_addon`.
- Their stated purpose is to standardise the contract for interacting with various G2P Registries within PBMS Odoo.
- They abstract registry-specific views, models, security, and static files away from the main Odoo module.
- Custom implementations allow new registry types (farmer, student, worker) to be integrated without modifying PBMS core logic.
- Registry addons do NOT reflect data stored in G2P Registry; they are present in PBMS for viewing and ideation only.
- Reference implementations for `farmer` and `households` registries exist under [`odoo/extensions/g2p_registry_addon/models`](https://github.com/OpenG2P/pbms/tree/develop/odoo/extensions/g2p_registry_addon/models) in the `pbms` repo.
- The full addon set is in the `pbms` repo at `odoo/extensions/` (develop branch).

## Terminology introduced

- **Registry Addon** — an Odoo module implementing the `g2p_registry_addon` / `g2p_registry_type_addon` contract to integrate a specific registry type with PBMS.
- **g2p_registry_addon** — base addon module providing the standardised registry integration contract.
- **g2p_registry_type_addon** — companion addon defining registry type-level abstractions.

## Cross-references

- PBMS Odoo module (core)
- G2P Registry (the data store these addons present views into)
- Farmer registry custom implementation
- Households registry custom implementation
- Key Components page (`key-components.md` — sibling GitBook page)
- Example Implementation Workflow page (`example-implementation-workflow.md` — sibling GitBook page)

## Notes for synthesis

- The hint block explicitly states these addons are for viewing/ideation only — not a live sync with the G2P Registry data store. Entity pages for PBMS and the Social/G2P Registry should reflect this distinction.
- The page is an overview; substantive technical detail lives in the two child pages (`key-components.md` and `example-implementation-workflow.md`), which should be ingested separately to complete the picture.
- Confidence is medium because this page is introductory prose with no schema, API surface, or implementation detail — claims about behaviour are sourced from the overview text alone.

## Links in the source

- [Registry Addon Odoo Modules](https://github.com/OpenG2P/pbms/tree/develop/odoo/extensions)
