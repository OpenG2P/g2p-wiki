---
title: G2PIntakeFormUITab — UI Configuration (Tabs) for Intake Forms
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-and-register-metadata-g2pintakeformuitab
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/g2pintakeformuitab.md
related: []
tags:
  - registry
  - intake-form
  - ui
  - metadata
  - tabs
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 650df5dcb6676e32e6acfaf1473c5426196ceb900f9f495a9ebcc5901f28b7f5
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/g2pintakeformuitab
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/g2pintakeformuitab.md`, part of the Registry developer zone's registry-and-register-metadata reference series.

## Summary

`G2PIntakeFormUITab` is a metadata model that defines tabs within an intake form, deliberately mirroring the tabbed layout used for register record views. Each row is a child of a `G2PIntakeFormDefinition` (linked via `form_id`) and carries a translated label and an integer ordering value. Sections nested within each tab are managed by a sibling model, `G2PIntakeFormUITabSection`, which in turn references `G2PRegisterSection` definitions — connecting intake form structure back to the underlying register configuration.

## Key claims

- `G2PIntakeFormUITab` rows are child records of `G2PIntakeFormDefinition`, linked by `form_id` → `g2p_intake_form_definitions.form_id`.
- Each tab has a `tab_label` that is translated when a language configuration is present.
- `tab_order` (integer, lower = first) controls the display sequence of tabs within a form.
- Tab-level section groupings are configured via a separate model, `G2PIntakeFormUITabSection`, rather than directly on this model.
- `G2PIntakeFormUITabSection` references `G2PRegisterSection`, binding intake form tabs to the register section schema.

## Terminology introduced

- **G2PIntakeFormUITab** — the metadata entity for a single tab within an intake form's tabbed layout.
- **G2PIntakeFormUITabSection** — the model that maps sections to tabs within an intake form.
- **tab_order** — integer field controlling display order of tabs; lower values appear first.

## Cross-references

- G2PIntakeFormDefinition — parent form that owns these tab records.
- G2PIntakeFormUITabSection — child model defining sections under each tab.
- G2PRegisterSection — register-level section definitions that intake tab-sections reference.

## Notes for synthesis

The source is a concise attribute reference with no implementation detail beyond the schema. The explicit note that the tabbed layout mirrors register record views is a meaningful design signal — intake forms are structurally isomorphic to register views, not independently designed. The three-level hierarchy (FormDefinition → UITab → UITabSection → RegisterSection) is implied but not fully spelled out here; synthesis of the full intake form metadata model should read this alongside the G2PIntakeFormDefinition, G2PIntakeFormUITabSection, and G2PRegisterSection pages.
