---
title: G2PIntakeFormDefinition — Intake Form Metadata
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
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: d826fecc7c0bbd108ab0f425ca548f61040b1f619a2809c9cd152ee15c5a1fe3
source_urls:
  - >-
    https://docs.openg2p.org/products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/g2pintakeformdefinition
---
## Origin

GitBook documentation page under OpenG2P Registry developer zone, path: `products/registry/registry/developer-zone/building-a-registry/concepts/registry-and-register-metadata/g2pintakeformdefinition.md`. Covers the `g2p_intake_form_definitions` metadata table.

## Summary

`G2PIntakeFormDefinition` is the principal metadata table (`g2p_intake_form_definitions`) governing the creation of intake forms on registers. An intake form is a structured input channel for creating **new** records in a REGISTER or PROGRAM_REGISTER. Each form references a target register, carries a mnemonic for API routing, and can be scoped to either portal UIs or the ingestion pipeline only. The intake workflow proceeds through draft → submit → verification → approve/reject, and on approval a background worker writes records directly to the register without generating change requests (change requests are reserved for later edits to existing records). Forms are composed of sections via two child tables: `g2p_intake_form_ui_tabs` and `g2p_intake_form_ui_tab_sections`.

## Key claims

- `g2p_intake_form_definitions` is the principal metadata table for intake forms on registers.
- Each intake form is linked to exactly one target register via `register_id` → `g2p_register_definitions.register_id`.
- `form_mnemonic` serves as a unique short name used for API routing and configuration lookup.
- `number_of_verifications` controls how many independent verifications are required before an intake submission is approved.
- `used_only_in_ingestion_pipeline = TRUE` suppresses the form from portal UIs; it becomes pipeline-only.
- Intake form approval writes new records (and their history) directly to the register — **no change requests are created** at this stage.
- Change requests are only used for subsequent edits to already-existing records, not for initial record creation via intake forms.
- Input channel linkage (staff portal, agent portal, etc.) is configured in `meta_data/registry-configurations/g2p_input_mechanisms.sql`.

## Terminology introduced

- **Intake form** — a structured input channel for creating new records in a REGISTER or PROGRAM_REGISTER; distinct from change requests which handle edits.
- **form_mnemonic** — a unique short name on an intake form used for API routing and configuration lookup.
- **used_only_in_ingestion_pipeline** — flag that restricts an intake form to the backend ingestion pipeline, hiding it from portal UIs.
- **G2PIntakeFormUITab** — child table (`g2p_intake_form_ui_tabs`) grouping UI tabs within an intake form.
- **G2PIntakeFormUITabSection** — child table (`g2p_intake_form_ui_tab_sections`) grouping sections within a UI tab.
- **REGISTER / PROGRAM_REGISTER** — the two target register types an intake form can be associated with.

## Cross-references

- `g2p_register_definitions` — parent table referenced by `register_id` in intake form definitions.
- G2PIntakeFormUITab (`g2p_intake_form_ui_tabs`) — child table composing the UI structure of a form.
- G2PIntakeFormUITabSection (`g2p_intake_form_ui_tab_sections`) — child table for sections within tabs.
- G2PRegisterSection (`g2p_register_sections`) — related metadata referenced alongside intake form UI structure.
- `meta_data/registry-configurations/g2p_input_mechanisms.sql` — SQL configuration file for input channel linkage.
- Staff portal, agent portal — UI channels configurable as input mechanisms for intake forms.
- Ingestion pipeline — backend channel for intake forms marked with `used_only_in_ingestion_pipeline = TRUE`.

## Notes for synthesis

- The explicit note that intake form approval does NOT create change requests (those are for later edits) is an important semantic distinction for any entity page covering the Registry data model or intake workflow.
- The source does not describe the verification workflow in detail — only that `number_of_verifications` independent verifications are required; the mechanism is not elaborated here.
- The relationship between intake forms and change requests (mutually exclusive by lifecycle stage) should be highlighted in any entity or concept page covering record lifecycle in the Registry.
- `g2p_input_mechanisms.sql` is mentioned as the configuration point for portal/channel linkage but is not described in this document; the entity synthesis pass should seek that file for further detail.
