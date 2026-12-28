---
title: Registry Addons — PBMS Developer Guide (README)
type: source
slug: source-gitbook-pbms-developer-zone-tech-guides-registry-addons-readme
sources:
  - gitbook/pbms/developer-zone/tech-guides/registry-addons/README.md
related: []
tags:
  - pbms
  - registry
  - odoo
  - addons
  - developer-guide
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: medium
source_hash: 866cadf57faf4d02efc00a88990e819c17762f487034b8c330747f51fa6a86d7
source_urls:
  - >-
    https://docs.openg2p.org/products/pbms/developer-zone/tech-guides/registry-addons
---
## Origin

GitBook documentation page at `pbms/developer-zone/tech-guides/registry-addons/README.md` in the OpenG2P documentation repository. Source code referenced lives at `https://github.com/OpenG2P/pbms-connectors/tree/develop/odoo`.

## Summary

This page introduces the Registry Addon pattern for integrating external G2P registries into PBMS Odoo. Two Odoo modules — `g2p_registry_addon` and `g2p_registry_type_addon` — define a standardised contract and abstraction layer for registry interaction. The pattern separates registry-specific views, models, security rules, and static files from PBMS core logic, allowing developers to add new registry types (e.g., farmer, student, worker) without touching core PBMS modules. The guide explicitly notes that these addons are for viewing and ideation within PBMS only, and do not replicate data stored in the G2P Registry itself. Reference implementations for `farmer` and `households` registries are available in the pbms-connectors repo.

## Key claims

- Two modules define the addon contract: `g2p_registry_addon` and `g2p_registry_type_addon`.
- The addon pattern standardises the interface for interacting with various G2P Registries within PBMS Odoo.
- Registry-specific views, models, security rules, and static files are abstracted away from core PBMS Odoo modules to ensure consistent behaviour across different registry integrations.
- Custom implementations can add new registry types (farmer, student, worker) without modifying PBMS core logic.
- Registry addons within PBMS do **not** store or replicate G2P Registry data — they exist for viewing and ideation purposes only.
- Reference implementations for `farmer` and `households` registry addons exist in `pbms-connectors/odoo/g2p_registry_addon/models`.
- The full set of Odoo addons is maintained in the `pbms-connectors` repository under `develop/odoo`.
- The page links to two child pages: `key-components.md` and `example-implementation-workflow.md`.

## Terminology introduced

- **Registry Addon** — an Odoo module implementing the standardised contract for a specific G2P Registry type within PBMS; not a data store, but a view/interaction layer.
- **`g2p_registry_addon`** — the base Odoo addon module providing the registry integration contract.
- **`g2p_registry_type_addon`** — a companion module to `g2p_registry_addon` that handles type-level registry abstractions.
- **pbms-connectors** — the GitHub repository (`OpenG2P/pbms-connectors`) housing the Odoo addon implementations, including reference farmer and household registry addons.

## Cross-references

- PBMS Odoo (the core module these addons extend without modifying)
- G2P Registry (the external registry system these addons connect to; data remains there, not in PBMS)
- pbms-connectors repository (GitHub source for all addon implementations)
- Farmer registry addon (reference implementation)
- Households registry addon (reference implementation)
- Key Components child page (`key-components.md`)
- Example Implementation Workflow child page (`example-implementation-workflow.md`)

## Notes for synthesis

- The README is an introduction only; substantive detail lives in the two child pages (`key-components.md` and `example-implementation-workflow.md`) which are not included in this source. Confidence is medium because the full picture requires those sibling pages.
- The explicit disclaimer that addons do not reflect data stored in G2P Registry is an important boundary condition for any entity or concept page covering registry integration — it distinguishes display/ideation from data replication.
- The addon pattern is extensible by design; any synthesis of PBMS architecture should capture that registry integration is intentionally plugin-shaped.

## Links in the source

- [Registry Addon Odoo Modules](https://github.com/OpenG2P/pbms-connectors/tree/develop/odoo)
- [farmer and households registries](https://github.com/OpenG2P/pbms-connectors/tree/develop/odoo/g2p_registry_addon/models)
