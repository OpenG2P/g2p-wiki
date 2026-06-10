---
title: G2PIntakeFormDefinition — intake form metadata
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-building-a-registry-concepts-registry-and-register-metadata-g2pintakeformdefinition
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/g2pintakeformdefinition.md
related: []
tags:
  - registry
  - intake-form
  - metadata
  - data-model
  - register
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: f0069d296777df40b749b79d62f8a77eedfc8280b414b9c15125c3573211e426
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/g2pintakeformdefinition
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/g2pintakeformdefinition.md`, part of the Registry developer zone covering register metadata concepts.

## Summary

`G2PIntakeFormDefinition` (table `g2p_intake_form_definitions`) is the principal metadata record for intake forms — structured input channels used to create new records in a REGISTER or PROGRAM_REGISTER. Each form is associated with a target register via `register_id` and carries a mnemonic used for API routing and configuration lookup. Forms are composed of UI tabs and sections (via `G2PIntakeFormUITab` and `G2PIntakeFormUITabSection`). A flag (`used_only_in_ingestion_pipeline`) distinguishes pipeline-only forms from forms exposed in portal UIs. On submission, the platform generates intake submission records and per-section change requests, which must pass a configurable number of independent verifications before being applied to the register.

## Key claims

- `G2PIntakeFormDefinition` maps to the `g2p_intake_form_definitions` table and is the root metadata entity for intake forms.
- Each form links to exactly one register via a FK to `g2p_register_definitions.register_id`.
- `form_mnemonic` is a unique short name used for API routing and configuration lookup.
- `number_of_verifications` controls how many independent verifications are required before a submitted form can be approved.
- When `used_only_in_ingestion_pipeline = TRUE`, the form is not surfaced in portal UIs and is consumed only by the ingestion pipeline.
- Form submission triggers creation of intake submission records and change requests on a per-section basis.
- The primary section (`G2PRegisterSection`) is processed first in the submission workflow.
- Change requests are applied to the register only after all required verifications are complete.
- Input channel linkage (staff portal, agent portal, etc.) is configured in `meta_data/registry-configurations/g2p_input_mechanisms.sql`.

## Terminology introduced

- **G2PIntakeFormDefinition** — the metadata record defining an intake form and its association to a register.
- **intake form** — a structured input channel for creating new records in a register or program register.
- **form_mnemonic** — a unique short name on an intake form used for API routing and configuration lookup.
- **used_only_in_ingestion_pipeline** — boolean flag that restricts a form to pipeline use, hiding it from portal UIs.
- **G2PIntakeFormUITab** — a UI grouping construct within an intake form.
- **G2PIntakeFormUITabSection** — a section within a UI tab of an intake form.
- **G2PRegisterSection** — the primary section entity processed first during intake submission.

## Cross-references

- Register definitions (`g2p_register_definitions`) — the target register each intake form is bound to.
- G2PIntakeFormUITab and G2PIntakeFormUITabSection — child metadata tables that compose the UI structure of a form.
- G2PRegisterSection — defines the primary section processed during form submission.
- Ingestion pipeline — alternative processing path for forms flagged as pipeline-only.
- Staff portal and agent portal — UI channels that surface non-pipeline intake forms.
- `meta_data/registry-configurations/g2p_input_mechanisms.sql` — configures linkage between input channels and forms.

## Notes for synthesis

- The source documents the data model and submission workflow at a conceptual level but does not specify the full column list for related tables (`g2p_intake_form_ui_tabs`, `g2p_intake_form_ui_tab_sections`); migration files should be consulted for authoritative schema details.
- The verification step count (`number_of_verifications`) implies a multi-approver workflow, but the source does not describe how verifiers are assigned or what the verification UI looks like — this is a gap for synthesis.
- The relationship between intake forms and change requests is described at a high level; the exact change request state machine is not detailed here and should be sought in the G2PRegisterSection and change-request-related sources.
