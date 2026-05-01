---
title: "Create a Group and Add Individual Registrants to the Group"
type: source
slug: source-gitbook-create-a-group-and-add-individual-registrants-to-the-group
sources:
  - gitbook/products/registry/registry/social-registry/features/individuals-and-groups/user-guides/create-a-group-and-add-individual-registrants-to-the-group.md
related: []
tags:
  - social-registry
  - groups
  - registrants
  - user-guide
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook user guide at `gitbook/products/registry/registry/social-registry/features/individuals-and-groups/user-guides/create-a-group-and-add-individual-registrants-to-the-group.md`, part of the Social Registry module documentation.

## Summary

This source is a step-by-step user guide for creating a group and adding individual registrants to it within the Social Registry module. It requires a Registrar or Administrator role and access to the Social Registry at `socialregistry.explore.openg2p.org`. Groups are created via a "New" button on the Groups screen, where fields such as name, tags, registration date, and kind are configured. Individual registrants are added to the group through the Members tab using either a direct drop-down selection or a "Search More" modal. The guide also documents available Actions (archive, duplicate, SMS, vCard download, privacy lookup, portal access) and save/discard controls.

## Key claims

- The Social Registry module is accessible at `socialregistry.explore.openg2p.org`.
- Creating a group requires a Registrar or Administrator role.
- The Groups screen is the default landing screen in the Social Registry module.
- A new group record has fields: name (mandatory), tags, photo, registration date (auto-populated with current date), and kind.
- Individual registrants are added to a group via the Members tab using "Add a line."
- Two methods exist to add members: selecting from a drop-down list directly, or using "Search More" to open a search modal.
- Adding a member auto-populates other member fields on the group record.
- Members can be removed from a group using a delete icon.
- The Actions menu on a group record offers: Archive, Duplicate, Send SMS Text Message, Download (vCard), Privacy Lookup, and Grant portal access.

## Terminology introduced

- **Groups** — a record type in the Social Registry that aggregates individual registrants.
- **Members tab** — the section of a group record where individual registrants are associated.
- **Kind** — a classifying field on a group record, selectable from a drop-down (specific values not enumerated in this source).
- **Tags** — a classifying field on a group record, selectable from a drop-down.
- **Search More** — a modal search interface for locating individual registrant records to add to a group.
- **Grant portal access** — an action available on a group record; purpose not further described in this source.
- **Privacy Lookup** — an action available on a group record; purpose not further described in this source.

## Cross-references

- Social Registry module
- Individual registrants (counterpart record type to Groups)

## Notes for synthesis

- The "Kind" field values are not enumerated; future sources should clarify valid kinds and their semantics.
- "Grant portal access" and "Privacy Lookup" actions are listed but not explained; their behaviour should be captured from other sources.
- The guide references a live demo URL (`socialregistry.explore.openg2p.org`) which may not reflect production deployment conventions.
- No API or data-model detail is provided; this is purely a UI walkthrough.
