---
title: Registry Intake
type: source
slug: source-gitbook-products-registry-registry-features-registry-intake
sources:
  - gitbook/products/registry/registry/features/registry-intake.md
related: []
tags:
  - registry
  - intake
  - forms
  - workflow
  - change-request
created: 2026-05-01T00:00:00.000Z
updated: 2026-05-01T00:00:00.000Z
confidence: high
source_hash: f0af18171b011880393f8c1d3b1d28297b302fac8783ee650a86589357a5f6a3
---
## Origin

GitBook page at `gitbook/products/registry/registry/features/registry-intake.md` in the OpenG2P documentation mirror.

## Summary

Registry Intake is the mechanism for creating and onboarding records into an OpenG2P registry. It uses JSON-configured form widgets that dynamically assemble forms at runtime, removing the need for hardcoded forms per register type. A record moves through a defined lifecycle: Draft → Submission → Verification/Approval → Change Request (with retry logic up to 5 times) → Completion. The configuration is done through a UI configuration page where operators select a target register, define intake form tabs, create sections (one of which must be marked as core and primary), and attach a UI Schema that controls field layout and rendering. Successful processing results in the record being stored in the registry; failure after five retries marks the record as permanently failed.

## Key claims

- Intake forms are assembled dynamically at runtime from a JSON-configured UI Schema, not hardcoded per register type.
- The intake form lifecycle has five stages: Draft, Submission, Verification/Approval, Change Request, and Completion.
- During the Draft stage, `intake_form_status = DRAFT`; after submission it becomes `intake_form_status = FINAL` and no further edits are allowed.
- The Approval stage uses an `approval_status` field with values `PENDING`, `APPROVED`, or `REJECTED`; rejection ends the flow.
- After approval, a Change Request is created with `change_request_submission_status` cycling through `PENDING → PROCESSING → PROCESSED` (success) or `FAILED` (failure after retries).
- Failed Change Requests can be retried up to a maximum of 5 times before the record is marked as permanently failed.
- Each intake form must have at least one section flagged with `is_core_section = true` and `is_primary = true`.
- The UI Schema that controls field layout, input types, and rendering behaviour is sourced from the `openg2p-registry-gen2-ui-widgets` repository (UISchema.json).

## Terminology introduced

- **Registry Intake** — the end-to-end mechanism for creating and onboarding records into an OpenG2P registry.
- **Intake Form Tab** — a named container added to a register's intake configuration, holding one or more sections.
- **Core section** — the mandatory primary section of an intake form, identified by `is_core_section = true` and `is_primary = true`.
- **Change Request** — the backend processing unit created after a submission is approved; tracks processing status and retries.
- **UI Schema** — a JSON configuration file (UISchema.json) that defines field layout, input types, and rendering behaviour for dynamic form widgets.
- `intake_form_status` — field tracking whether a form is in `DRAFT` or `FINAL` state.
- `approval_status` — field tracking verification outcome: `PENDING`, `APPROVED`, or `REJECTED`.
- `change_request_submission_status` — field tracking backend processing state: `NOT_APPLICABLE`, `PENDING`, `PROCESSING`, `PROCESSED`, or `FAILED`.

## Cross-references

- OpenG2P Registry (the system into which records are ultimately stored)
- `openg2p-registry-gen2-ui-widgets` repository (source of UISchema.json)
- Register (the target data store selected at intake configuration time)

## Notes for synthesis

- The source describes the intake configuration steps but does not specify which service or module hosts the configuration UI — entity synthesis should determine whether this lives inside the Social Registry module or a separate intake service.
- The maximum retry count of 5 for Change Requests is stated as a fixed constant; it is unclear whether this is configurable.
- The source does not describe how verification steps are configured (e.g., who the verifiers are, whether multi-level approval is supported beyond the single `approval_status` field).
