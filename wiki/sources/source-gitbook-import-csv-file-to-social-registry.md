---
title: Import CSV File to Social Registry
type: source
slug: source-gitbook-import-csv-file-to-social-registry
sources: [gitbook/products/registry/registry/social-registry/features/individuals-and-groups/user-guides/import-csv-file-to-social-registry.md]
related: []
tags: [social-registry, import, csv, individuals, user-guide]
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook user guide at `gitbook/products/registry/registry/social-registry/features/individuals-and-groups/user-guides/import-csv-file-to-social-registry.md`, documenting how to import a CSV file into the Social Registry module.

## Summary

This source is a step-by-step user guide for importing a `.csv` file into the Social Registry (SR) Individual registry via the OpenG2P web UI hosted at `socialregistry.explore.openg2p.org`. The procedure involves navigating to the Individual tab, triggering the import action, uploading a CSV file, and mapping CSV column names to Odoo field names before validating and confirming the import. A test/validation step is available before committing the import. The guide is scoped to individual registrant records, not groups.

## Key claims

- The Social Registry UI is accessed at `socialregistry.explore.openg2p.org`.
- The default landing screen in Social Registry shows the Groups view; users must switch to the Individual tab for individual imports.
- CSV import is initiated via the Action menu → "Import records" on the Individual screen.
- After upload, the user must manually map CSV column names to Odoo field names (e.g., `id_type` → `Registrant IDs / ID Type`, `id_number` → `Registrant IDs / Value`, `given_name` → `Given Name`, `language` → `Language`).
- A "Test" button validates the field mapping before import; success returns the message "Everything seems valid".
- The "Load File" button allows loading a different CSV for validation without committing.
- Clicking "Import" after successful validation commits the records to the individual registry dashboard.

## Terminology introduced

- **Social Registry (SR)** — the OpenG2P module for maintaining registrant data, accessible via `socialregistry.explore.openg2p.org`.
- **Individual tab** — the UI tab within Social Registry scoped to individual registrant records (distinct from Groups).
- **Registrant IDs / ID Type** — the Odoo field name for an individual's identification document type.
- **Registrant IDs / Value** — the Odoo field name for an individual's identification document number.
- **Given Name** — the Odoo field name for a registrant's first/given name.

## Cross-references

- Social Registry module
- OpenG2P Individual registry
- Odoo (the underlying platform whose field naming convention governs the CSV mapping)
- Groups registry (mentioned as the default view, contrasted with Individuals)

## Notes for synthesis

- The guide is procedural only; it does not describe the underlying data model or what fields are available beyond the four mapping examples given. Entity synthesis should not treat the four example fields as an exhaustive schema.
- The URL `socialregistry.explore.openg2p.org` appears to be a demo/sandbox environment, not necessarily the canonical production URL — synthesis should note this ambiguity.
- No information is provided about supported CSV encoding, size limits, required vs. optional columns, or error handling beyond the "Everything seems valid" success message.
