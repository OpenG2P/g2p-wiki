---
title: Registry Intake — Features Overview
type: source
slug: source-gitbook-products-registry-registry-features-registry-intake
sources:
  - gitbook/products/registry/registry/features/registry-intake.md
related: []
tags:
  - registry
  - intake
  - forms
  - lifecycle
  - change-request
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: f0af18171b011880393f8c1d3b1d28297b302fac8783ee650a86589357a5f6a3
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/features/registry-intake
---
## Origin

GitBook documentation page at `gitbook/products/registry/registry/features/registry-intake.md`, part of the OpenG2P Registry product documentation.

## Summary

Registry Intake is the mechanism through which new records are created and onboarded into a registry. It uses JSON-configured form widgets that assemble forms dynamically at runtime, avoiding hardcoded forms per register type. The intake lifecycle spans five stages: Draft, Submission, Verification/Approval, Change Request processing, and Completion. Rejected submissions terminate the flow; approved submissions trigger a Change Request that undergoes async backend processing with up to five retries before a final success or failure outcome. Intake forms are configured via a UI configuration page where an operator selects a register, defines form tabs and sections, and attaches a UI Schema that controls field layout and rendering.

## Key claims

- The intake layer uses JSON-configured form widgets that dynamically assemble forms at runtime.
- The intake form lifecycle has five distinct stages: Draft (`intake_form_status = DRAFT`), Submission (`intake_form_status = FINAL`), Verification/Approval (`approval_status`: PENDING / APPROVED / REJECTED), Change Request processing (`change_request_submission_status`: NOT_APPLICABLE / PENDING / PROCESSING / PROCESSED / FAILED), and Completion.
- Rejected submissions end the flow; there is no re-submission path described.
- A Change Request is created automatically after approval; it handles the backend processing step.
- Failed Change Requests are retried up to a maximum of five times before the flow terminates as failed.
- Intake forms are configurable without code changes: operators select a register, create form tabs with sections, and attach a UI Schema JSON for each section.
- Exactly one section per intake form must be designated as both core (`is_core_section = true`) and primary (`is_primary = true`); remaining sections are non-primary.
- The UI Schema controls field layout, input types, and rendering behaviour; the schema definition lives in the `openg2p-registry-gen2-ui-widgets` repository.

## Terminology introduced

- **Intake Form** — the JSON-configured form used to collect and submit a registry record.
- **Intake Form Tab** — a top-level grouping unit within an intake form configuration.
- **Core section** — the mandatory primary section of an intake form, marked `is_core_section = true` and `is_primary = true`.
- **Change Request** — a backend processing record created automatically upon intake approval; carries its own status lifecycle separate from the form submission status.
- **`intake_form_status`** — field tracking whether a form is in DRAFT or FINAL (submitted) state.
- **`approval_status`** — field tracking verification outcome: PENDING, APPROVED, or REJECTED.
- **`change_request_submission_status`** — field tracking async processing outcome: NOT_APPLICABLE, PENDING, PROCESSING, PROCESSED, or FAILED.
- **UI Schema** — a JSON document (defined in `openg2p-registry-gen2-ui-widgets`) that governs field layout, input types, and rendering for a form section.

## Cross-references

- OpenG2P Registry Gen2 (the registry system this intake feature belongs to)
- openg2p-registry-gen2-ui-widgets (hosts the UI Schema JSON definition)
- Change Request subsystem (backend processing triggered post-approval)
- Registry configuration page (operator interface for defining intake forms)

## Notes for synthesis

- The source does not describe who performs verification or how multi-step verification is configured — only that "multiple verification steps can be performed based on configuration."
- The relationship between intake forms and specific register types is not elaborated; it is implied that one intake form configuration maps to one register.
- The retry mechanism (max 5 times) for failed Change Requests is stated but the retry trigger (manual vs. automatic) is not specified.
- The source references the UI Schema JSON in the `openg2p-registry-gen2-ui-widgets` repo but does not describe its full structure beyond controlling layout, input types, and rendering.
