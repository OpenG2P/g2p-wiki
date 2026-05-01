---
title: "G2PRegisterUITab — UI Tab Configuration for Registers"
type: source
slug: source-gitbook-g2pregisteruitab
sources:
  - gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/g2pregisteruitab.md
related: []
tags:
  - registry
  - ui
  - metadata
  - intake-form
  - configuration
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/g2pregisteruitab.md`, documenting the `g2p_register_ui_tabs` database table in the OpenG2P Registry platform.

## Summary

The `g2p_register_ui_tabs` table stores tab definitions used by the Registry Staff UI to dynamically render tabbed interfaces for datasets classified as REGISTER or PROGRAM_REGISTER. Each row defines one tab, including its label, display order, and lifecycle state. Beyond pure UI layout, the table doubles as an intake form registry: tabs flagged with `used_for_new_intake_form` describe input channels (Staff Portal, Agent Portal, Beneficiary Portal) through which new records can be created. Intake-form tabs carry additional attributes controlling form naming, description, verification step count, and whether submissions are auto-approved or require manual review. The metadata-driven design means UI workflows and form channels can be reconfigured without changing application code.

## Key claims

- The `g2p_register_ui_tabs` table applies only to datasets of type REGISTER or PROGRAM_REGISTER; other dataset types do not use it.
- The Registry Staff UI reads this table at runtime to render tabbed views, order tabs, and present intake forms dynamically.
- A single register or program register may have multiple intake forms, each associated with a distinct operational channel (Staff Portal, Agent Portal, Beneficiary Portal).
- The `intake_form_auto_approve` flag controls whether intake submissions are automatically approved or routed through a manual verification-and-approval workflow before a change request is created.
- `no_of_verifications_required` specifies how many verification steps must be completed before an intake submission can be approved.
- The `is_active` flag allows administrators to retire tab or intake form configurations without deleting them from the database.
- Tab labels are automatically translated by the Staff UI based on the user's language preference.
- A reference SQL implementation for a Farmer Registry is maintained in the `openg2p-registry-gen2-extensions` repository under `openg2p-registry-farmer-extension/src/openg2p_registry_farmer_extension/db_scripts/register-metadata/g2p_register_ui_tabs.sql`.

## Terminology introduced

- **G2PRegisterUITab** — the model/table (`g2p_register_ui_tabs`) that stores tab and intake-form definitions for registers.
- **REGISTER** — a dataset classification in OpenG2P Registry for which UI tab metadata is applicable.
- **PROGRAM_REGISTER** — a second dataset classification for which UI tab metadata is applicable.
- **Intake Form** — a tab variant that serves as an input channel for creating new records in a register; distinguished from plain display tabs by the `used_for_new_intake_form` flag.
- **Staff Portal / Agent Portal / Beneficiary Portal** — the three named operational channels for which separate intake forms can be configured on a single register.
- **tab_order** — numeric attribute controlling display sequence; lower values appear earlier.
- **intake_form_auto_approve** — flag that bypasses manual verification and directly creates a change request on intake submission.

## Cross-references

- OpenG2P Registry platform (the host system for this metadata table)
- `openg2p-registry-gen2-core` repository, file `openg2p-registry-core/src/openg2p_registry_core/models/g2p_register_metadata.py` — canonical model definition
- `openg2p-registry-gen2-extensions` repository, Farmer Extension — reference SQL implementation of `g2p_register_ui_tabs`
- Registry Staff UI — the consumer of this metadata for rendering tabbed views and intake forms
- G2PRegisterMetadata — the parent metadata concept governing register configuration (implied by the page's location in the registry-and-register-metadata section)

## Notes for synthesis

- The source does not clarify the relationship between `G2PRegisterUITab` and `G2PRegisterMetadata`; the entity synthesis pass should confirm whether `g2p_register_ui_tabs` is a child table of a broader metadata table or a standalone table.
- The source mentions "change request" as the artefact produced when an intake form is approved, but does not define or link to the change-request model; synthesis should trace this concept.
- Three portal types (Staff, Agent, Beneficiary) are named as intake-form channels but not elaborated; their architectures and access control mechanisms are not described here.
- The `no_of_verifications_required` attribute implies a multi-step verification workflow, but that workflow is not described in this source; the entity pass should look for a companion source that documents it.
