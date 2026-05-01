---
title: "Configure Gender Types (Social Registry)"
type: source
slug: source-gitbook-configure-gender-types
sources: [gitbook/products/registry/registry/social-registry/features/configurability/user-guide/configure-gender-types.md]
related: []
tags: [social-registry, configuration, gender, user-guide]
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook user guide at `gitbook/products/registry/registry/social-registry/features/configurability/user-guide/configure-gender-types.md`, part of the Social Registry configurability section.

## Summary

This source is a step-by-step user guide for configuring gender types in the OpenG2P Social Registry module. It describes how a user with Registrar and Administrator roles accesses the Gender Types configuration screen, creates new gender type entries by supplying a Code and a Value, saves them, and verifies they appear in the gender types list. It also cross-references the Configure Registrant Tags guide for the deletion procedure.

## Key claims

- Configuring gender types requires both Registrar and Administrator roles.
- The Social Registry is accessed via `socialregistry.explore.openg2p.org`.
- Gender types are managed under Configuration → Gender Types in the menu bar.
- Each gender type entry has two fields: Code and Value.
- New entries are created using a New button that opens an inline empty field row.
- Saving is explicit via a Save button; a Discard button exits without saving.
- Multiple gender types can be added by repeating the creation steps.
- Deletion of gender types follows the same procedure as deleting Registrant Tags (documented in `configure-registrant-tags.md`).

## Terminology introduced

- **Gender Types** — a configurable lookup list in Social Registry, where each entry has a Code and a Value.
- **Code** — the internal identifier for a gender type entry.
- **Value** — the display or descriptive value associated with a gender type code.

## Cross-references

- Social Registry module (configurability feature)
- Configure Registrant Tags user guide (referenced for the delete procedure)

## Notes for synthesis

The source only covers create and implicitly delete (by reference); there is no explicit edit or deactivate procedure documented here. The deletion procedure is not self-contained — it defers to the Registrant Tags guide, which synthesis passes should treat as the canonical delete pattern for configuration lookup lists. No API or programmatic configuration path is mentioned; this guide is UI-only.
