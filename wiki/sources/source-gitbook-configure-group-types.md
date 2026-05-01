---
title: "Configure Group Types (Social Registry)"
type: source
slug: source-gitbook-configure-group-types
sources: [gitbook/products/registry/registry/social-registry/features/configurability/user-guide/configure-group-types.md]
related: []
tags: [social-registry, configuration, group-types, user-guide]
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook user guide at `gitbook/products/registry/registry/social-registry/features/configurability/user-guide/configure-group-types.md`, part of the Social Registry configurability section.

## Summary

This source is a step-by-step user guide for configuring group types in the OpenG2P Social Registry module. It describes how a user with Registrar and Administrator roles accesses the Configuration menu, creates new group type entries via a "Kind" field, saves them, and sees them reflected in the group types list. It also references a separate guide for deleting group types.

## Key claims

- Configuring group types requires the user to hold both Registrar and Administrator roles.
- The Social Registry is accessed via `socialregistry.explore.openg2p.org`.
- Group types are managed under Configuration > Group Types in the Social Registry menu.
- New group types are created by clicking New, entering a value in the Kind field, and saving.
- Multiple group types can be added by repeating the create-and-save steps.
- Deleting group types follows the same procedure described in the Configure Registrant Tags user guide.

## Terminology introduced

- **Group Types** — a configurable classification applied to groups (households, communities, etc.) within the Social Registry; stored as a "Kind" value.
- **Kind** — the field name used when entering a group type value (e.g., "School").

## Cross-references

- Social Registry module (OpenG2P)
- Configure Registrant Tags user guide (referenced for the delete procedure)

## Notes for synthesis

The source is a UI walkthrough with no architectural or data-model detail. It confirms that group types are a first-class configuration object in Social Registry but does not describe how they are used downstream (e.g., whether they gate eligibility rules or affect reporting). The delete procedure is delegated entirely to the Configure Registrant Tags guide rather than described here, which may be a documentation gap if the two flows differ.
