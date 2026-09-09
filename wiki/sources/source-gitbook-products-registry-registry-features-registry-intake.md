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
  - lifecycle
  - change-request
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 0d822d6fc5ec245c8782f1836123c212f6213fac8abbd69f511b72fa4e675478
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/features/registry-intake
---
## Origin

GitBook page at `gitbook/products/registry/registry/features/registry-intake.md`, part of the OpenG2P Registry product documentation.

## Summary

Registry Intake is the mechanism by which new records are created and onboarded into a registry. It uses JSON-configured form widgets that dynamically assemble forms at runtime, removing the need for hardcoded forms per register type. The lifecycle spans five stages — Draft, Submission, Verification/Approval, Change Request, and Completion — each tracked by distinct status fields. After a submission is approved, a Change Request is created for backend processing; on success the record is stored in the registry, on failure retries are attempted up to five times. Intake forms are configured through a UI configuration page where administrators define registers, form tabs, sections, and UI schemas.

## Key claims

- Intake forms are assembled at runtime from JSON-configured UI widgets; no hardcoded forms are required per register type.
- Every submission is assigned an **Application Reference** and a **Submission ID** at the Draft stage.
- The Draft stage uses `intake_form_status = DRAFT`; once submitted, the form moves to `intake_form_status = FINAL` and no further edits are allowed.
- Verification supports multiple steps based on configuration; the final decision sets `approval_status` to `PENDING`, `APPROVED`, or `REJECTED`.
- A rejected submission ends the flow; an approved submission triggers creation of a Change Request.
- The Change Request tracks its own status: `NOT_APPLICABLE`, `PENDING`, `PROCESSING`, `PROCESSED`, `FAILED`.
- Failed Change Requests are retried up to a maximum of five times; after five failures the record reaches `Completed_Failed`.
- The UI Schema controlling field layout, input types, and rendering is stored at `ui/ui-widgets/UISchema.json` in the `registry-platform` repository.
- Each intake form requires at least one section marked as both `is_core_section = true` and `is_primary = true`; remaining sections are non-primary.

## Terminology introduced

- **Registry Intake** — the end-to-end mechanism for creating and onboarding records into a registry.
- **Application Reference** — unique identifier assigned to a submission at the Draft stage.
- **Submission ID** — secondary unique identifier paired with Application Reference at Draft stage.
- `intake_form_status` — field tracking Draft (`DRAFT`) vs. submitted (`FINAL`) state of a form.
- `approval_status` — field tracking the verification outcome: `PENDING`, `APPROVED`, `REJECTED`.
- `change_request_submission_status` — field tracking backend processing state of an approved submission.
- **Intake Form Tab** — the top-level form configuration unit added per register.
- `is_core_section` / `is_primary` — boolean flags on form sections; exactly one section per form must carry both as `true`.
- **UI Schema** — JSON document controlling field layout, input types, and rendering behaviour for a form section.

## Cross-references

- Registry Platform (`registry-platform` repository, `ui/ui-widgets/UISchema.json`)
- Change Request subsystem within Registry
- Registry configuration page (UI)

## Notes for synthesis

- The five-stage lifecycle and the three separate status fields (`intake_form_status`, `approval_status`, `change_request_submission_status`) are non-obvious from code alone and should be captured in any entity page covering Registry Intake or the Change Request subsystem.
- The retry cap of five for failed Change Requests is a specific business rule worth surfacing in an entity or concept page.
- The source does not describe how the JSON UI Schema is authored or validated, nor how multi-step verification steps are configured — both are gaps worth tracking.
