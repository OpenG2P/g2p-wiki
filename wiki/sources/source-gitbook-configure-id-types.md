---
title: "Configure ID Types (Social Registry)"
type: source
slug: source-gitbook-configure-id-types
sources: [gitbook/products/registry/registry/social-registry/features/configurability/user-guide/configure-id-types.md]
related: []
tags: [social-registry, configuration, id-types, user-guide]
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook user guide at `gitbook/products/registry/registry/social-registry/features/configurability/user-guide/configure-id-types.md`, part of the Social Registry configurability section.

## Summary

This source is a step-by-step user guide for configuring ID types within the Social Registry module. It describes how an administrator navigates to the Configuration > ID Types screen, creates a new ID type by providing a name and an optional Regexp-based validation rule, and saves the result. The guide also notes that ID types can be deleted by following the same procedure described in the Configure Registrant Tags guide.

## Key claims

- The user must hold both the Registrar and Administrator roles to configure ID types.
- The Social Registry module is accessed via `socialregistry.explore.openg2p.org`.
- ID types are managed under Configuration > ID Types in the Social Registry menu.
- Each ID type has a Name field and an optional ID Type Validation field that accepts a regular expression.
- The Regexp validation defines acceptance criteria for the ID type's value (e.g., maximum length of 10 digits for a Beneficiary ID).
- Saving creates the ID type and adds it to the ID types list; multiple ID types can be added by repeating the procedure.
- ID types are deleted using the same procedure described for deleting Registrant Tags.

## Terminology introduced

- **ID Types** — named identifiers that can be assigned to registrants in the Social Registry, each optionally validated by a Regexp pattern.
- **ID Type Validation** — a Regexp field on each ID type that enforces acceptance criteria on the ID type's value at data entry time.

## Cross-references

- Social Registry module (OpenG2P product)
- Configure Registrant Tags user guide (referenced for the delete procedure)

## Notes for synthesis

The source is a procedural UI guide with no architectural depth. It confirms that ID types are a configurable lookup entity within Social Registry and that Regexp-based validation is the mechanism for value constraints. No information is given about how ID types integrate with other modules (e.g., deduplication, MOSIP token linking) — that context must come from other sources.
