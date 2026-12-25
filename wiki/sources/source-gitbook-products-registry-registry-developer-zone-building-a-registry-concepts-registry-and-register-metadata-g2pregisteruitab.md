---
title: G2PRegisterUITab — UI Tab Configuration for Registers
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-and-register-metadata-g2pregisteruitab
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/g2pregisteruitab.md
related: []
tags:
  - registry
  - ui-configuration
  - metadata
  - intake-forms
  - tabs
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: cbd77958e99e5fb038ce3ea2d507e4abffbf1a53f77aaceaee0434467c0d98c5
source_urls:
  - https://docs.openg2p.org/products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/g2pregisteruitab
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/g2pregisteruitab.md`, part of the OpenG2P Registry developer zone documentation on register metadata.

## Summary

This document describes the `g2p_register_tabs` table, which stores tab definitions for datasets classified as REGISTER or PROGRAM_REGISTER within the OpenG2P Registry platform. The Registry Staff UI reads this metadata at runtime to dynamically render the tabbed interface when viewing or managing records. Each tab entry carries a translation key label (not display text), a display order, and an active flag that allows retirement without deletion. The table also carries legacy fields for configuring Intake Forms — input channels for creating new records across Staff, Agent, and Beneficiary portals — though newer deployments should prefer the dedicated G2PIntakeFormDefinition tables. Tab sections are linked to tabs through a separate G2PRegisterUITabSection table.

## Key claims

- `g2p_register_tabs` applies only to datasets classified as REGISTER or PROGRAM_REGISTER; other dataset types do not use tabbed UI.
- `tab_label` must be a translation key (lowercase letters, digits, and underscores only) — submitting display text such as "Profile" is silently refused; the reason is documented in a separate "contracts-that-fail-silently" page.
- The Staff UI resolves `tab_label` to display text via the registry's `domain_translation` language table at render time.
- A single register may have multiple intake forms, one per operational channel: Staff Portal, Agent Portal, and Beneficiary Portal.
- Setting `is_active = FALSE` retires a tab without deleting its configuration row.
- Legacy intake-form fields (`used_for_new_intake_form`, `intake_form_name`, `intake_form_description`, `no_of_verifications_required`, `intake_form_auto_approve`) exist on the tab table but new deployments should seed `g2p_intake_form_*` metadata via G2PIntakeFormDefinition instead.
- Sections within a tab are linked through the G2PRegisterUITabSection join table, not stored directly on the tab row.
- A reference implementation for the Farmer Registry is available in the farmer-registry repository under [`farmer-extension/src/openg2p_registry_farmer_extension/db_scripts/register-metadata/g2p_register_ui_tabs.sql`](https://github.com/OpenG2P/farmer-registry/blob/develop/farmer-extension/src/openg2p_registry_farmer_extension/db_scripts/register-metadata/g2p_register_ui_tabs.sql).

## Terminology introduced

- **G2PRegisterUITab** — the model and backing table (`g2p_register_tabs`) representing a UI tab configuration entry for a register or program register.
- **tab_label** — a translation key identifying the tab; resolved to human-readable text by the staff portal via `domain_translation`; must not be a display string.
- **Intake Form** — an input channel for creating new records in a register; bound to a tab and scoped to a specific portal type.
- **REGISTER / PROGRAM_REGISTER** — the two dataset classifications that support tabbed UI configuration; datasets of other types are not affected by this table.

## Cross-references

- Registry platform core (`openg2p-registry-core`, [`g2p_register_metadata.py`](https://github.com/OpenG2P/registry-platform/blob/develop/core/openg2p-registry-core/src/openg2p_registry_core/models/g2p_register_metadata.py))
- G2PRegisterUITabSection (links sections to tabs)
- G2PRegisterSection
- G2PIntakeFormDefinition (preferred replacement for legacy intake-form fields on tabs)
- Farmer Registry (reference implementation of tab metadata seeding)
- Staff Portal, Agent Portal, Beneficiary Portal (operational channels for intake forms)
- Contracts-that-fail-silently documentation (explains why display-text labels are refused)

## Notes for synthesis

- The `tab_label` silent contract (translation key only, display text refused) is a non-obvious runtime trap documented separately; any entity page covering the Registry UI configuration layer should surface this.
- The legacy/migration split between intake-form fields on the tab row vs. G2PIntakeFormDefinition tables creates two code paths in existing deployments; synthesis of the registry entity should flag which path is current and which is deprecated.
- The `is_active` soft-delete pattern (retire without deletion) recurs across registry metadata tables — worth capturing as a cross-cutting pattern in a concept page if confirmed elsewhere.
