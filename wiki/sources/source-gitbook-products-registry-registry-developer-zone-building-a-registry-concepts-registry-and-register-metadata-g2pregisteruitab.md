---
title: G2PRegisterUITab — UI Configuration (Tabs) for Registers & Program Registers
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-and-register-metadata-g2pregisteruitab
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/g2pregisteruitab.md
related: []
tags:
  - registry
  - metadata
  - ui-configuration
  - tabs
  - database-schema
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: 4134cdfbc46e5f63aff082d123b5e4edf4a39d692f1d931e651e821aa5be312f
source_urls:
  - >-
    https://docs.openg2p.org/products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/g2pregisteruitab
---
## Origin

GitBook documentation page under the OpenG2P Registry developer zone, path: `products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/g2pregisteruitab.md`. Canonical source model file: [`openg2p-registry-core/src/openg2p_registry_core/models/g2p_register_tab.py`](https://github.com/OpenG2P/registry-platform/blob/develop/core/openg2p-registry-core/src/openg2p_registry_core/models/g2p_register_tab.py).

## Summary

The `g2p_register_ui_tabs` table stores tab definitions used by the Registry Staff UI to dynamically render a tabbed interface when viewing or managing records within a register. It applies only to datasets of type `REGISTER` or `PROGRAM_REGISTER` — not to intake forms, which have their own separate tab configuration table (`g2p_intake_form_ui_tabs`). Each row associates a tab with a register, specifies its display order, and carries a translation key (not raw display text) as its label. Tabs can be retired via an `is_active` flag without deleting the configuration. Sections within a tab are linked through the `g2p_register_ui_tab_sections` join table.

## Key claims

- The `g2p_register_ui_tabs` table is applicable only to datasets classified as `REGISTER` or `PROGRAM_REGISTER`; intake forms have their own tab table.
- The `tab_label` field must be a **translation key** (lowercase letters, digits, and underscores only); display text such as `Profile` is rejected — the staff portal resolves it via `domain_translation` from the registry's languages.
- `tab_order` controls display sequence; lower values appear first.
- `is_active = FALSE` retires a tab without deleting the configuration row.
- Sections are linked to tabs through the `g2p_register_ui_tab_sections` join table, not stored directly on `g2p_register_ui_tabs`.
- A reference SQL implementation for a Farmer Registry is maintained in the `farmer-registry` repository under [`farmer-extension/src/openg2p_registry_farmer_extension/meta_data/register-metadata/g2p_register_ui_tabs.sql`](https://github.com/OpenG2P/farmer-registry/blob/develop/farmer-extension/src/openg2p_registry_farmer_extension/meta_data/register-metadata/g2p_register_ui_tabs.sql).

## Terminology introduced

- **tab_id** — Primary key uniquely identifying a tab definition row in `g2p_register_ui_tabs`.
- **register_id** — Foreign key linking a tab to its owning register.
- **tab_label** — A translation key (not display text) used to look up the tab's visible label via the registry's `domain_translation` mechanism.
- **tab_order** — Integer display-order field; lower values render first.
- **is_active** — Boolean lifecycle flag; `FALSE` retires the tab without deleting it.
- **REGISTER / PROGRAM_REGISTER** — Dataset classifications that support the tabbed UI; intake forms are excluded and use a separate config table.

## Cross-references

- G2PRegisterUITabSection (`g2p_register_ui_tab_sections`) — joins tabs to their sections.
- G2PRegisterSection (`g2p_register_sections`) — the section definitions linked through tab-section rows.
- G2PIntakeFormUITab — the analogous tab configuration table for intake forms (separate from register tabs).
- Registry Staff UI — the consumer that reads this metadata to render the tabbed interface dynamically.
- Farmer Registry (`farmer-registry` repo) — provides a reference SQL implementation of this table.
- `contracts-that-fail-silently.md` (item 11) — documents why a human-readable string in `tab_label` is silently refused at runtime.

## Notes for synthesis

- The constraint that `tab_label` must be a translation key rather than display text is a **silent contract** — the staff portal silently fails to display the tab if a raw display string is provided. This is cross-referenced to a dedicated "contracts that fail silently" page, suggesting OpenG2P maintains a broader catalogue of such footguns; any entity page for the Registry should link to that document.
- The page explicitly scopes this table to `REGISTER` and `PROGRAM_REGISTER` only; synthesis passes building a data-model overview of the Registry should model the branching between register tabs and intake-form tabs.
- The reference implementation in `farmer-registry` is useful as a concrete example but is an extension repo, not core — synthesis should not treat its SQL as canonical for all registries.
