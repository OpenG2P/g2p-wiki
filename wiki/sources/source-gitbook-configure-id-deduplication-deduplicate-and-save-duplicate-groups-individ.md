---
title: "Configure ID Deduplication, Deduplicate, and Save Duplicate Groups/Individuals"
type: source
slug: source-gitbook-configure-id-deduplication-deduplicate-and-save-duplicate-groups-individ
sources:
  - gitbook/products/registry/registry/social-registry/features/deduplication/user-guides/configure-id-deduplication-deduplicate-and-save-duplicate-groups-individuals.md
related: []
tags: [deduplication, social-registry, id-deduplication, user-guide, groups, individuals]
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook user guide at `gitbook/products/registry/registry/social-registry/features/deduplication/user-guides/configure-id-deduplication-deduplicate-and-save-duplicate-groups-individuals.md`, part of the Social Registry features documentation.

## Summary

This source is a step-by-step user guide for configuring ID deduplication in the Social Registry module. It covers two separate deduplication workflows: one for Groups and one for Individuals. In both cases, the administrator configures ID types as deduplication criteria under G2P Registry Deduplication Settings, then triggers deduplication from the Social Registry UI. Duplicate records found by the deduplication run are surfaced in a dedicated Duplicates tab, separated into Duplicated Groups and Duplicated Individuals screens.

## Key claims

- The ID Deduplication Module must be installed as a prerequisite before this workflow is available.
- The user must hold both Registrar and Administrator roles to configure and run deduplication.
- Deduplication criteria for groups are configured under **G2P Registry Settings → G2P Registry Deduplication Settings → Group ID Types**; multiple ID type criteria can be combined (e.g., Family: Aadhar ID, Test ID).
- Deduplication criteria for individuals are configured under the same settings screen via **Individual ID Types**, using a single ID type selected from a dropdown.
- Deduplication is triggered from within the Social Registry UI via a **Deduplicate** button on the Groups or Individuals tab.
- After deduplication runs, a popup message reports the number of duplicates found; results are accessible under a **Duplicates** tab, subdivided into Groups and Individuals.
- Duplicate Groups and Duplicate Individuals are stored and viewable as separate lists (Duplicated Groups screen, Duplicated Individuals screen) but the source does not describe what action is taken to resolve or merge them.

## Terminology introduced

- **ID Deduplication Module** — an installable OpenG2P module that enables ID-based deduplication within the Social Registry.
- **G2P Registry Deduplication Settings** — the settings section (within G2P Registry Settings) where Group ID Types and Individual ID Types are configured for deduplication.
- **Group ID Types** — the set of ID type criteria applied when deduplicating Groups; supports multi-criterion configurations.
- **Individual ID Types** — the ID type criterion applied when deduplicating Individuals; single-value selection.
- **Duplicated Groups** — the screen/list where groups flagged as duplicates are stored after a deduplication run.
- **Duplicated Individuals** — the screen/list where individuals flagged as duplicates are stored after a deduplication run.
- **Deduplicate button** — the UI control that triggers a deduplication run for the current registry view (Groups or Individuals).

## Cross-references

- Social Registry (the module within which this feature lives)
- G2P Registry Settings (the settings surface used to configure deduplication criteria)
- Registrar and Administrator roles (access control prerequisites)
- Aadhar ID, Test ID (example ID types referenced in the guide; Test ID appears for both group and individual deduplication examples)

## Notes for synthesis

- The guide describes how to identify and view duplicates but does not explain what happens next — merge, archive, manual review. The resolution workflow is absent and should be sought in other sources.
- It is unclear whether Group deduplication matches at the group level, the group-member level, or both; the popup message text ("duplicates found in the Group and the Group member") implies both, but the guide does not elaborate.
- The source uses Aadhar ID as an example criteria, suggesting MOSIP/national-ID integration is a typical deployment assumption, but does not state this as a requirement.
- No API or programmatic trigger for deduplication is described; the source is UI-only.
