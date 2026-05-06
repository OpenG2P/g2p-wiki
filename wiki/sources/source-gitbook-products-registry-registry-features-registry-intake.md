---
title: Registry Intake — Features
type: source
slug: source-gitbook-products-registry-registry-features-registry-intake
sources:
  - gitbook/products/registry/registry/features/registry-intake.md
related:
  - entity-openg2p-registry-gen2-ui-widgets
tags:
  - registry
  - intake
  - forms
  - json-schema
  - workflow
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: f0af18171b011880393f8c1d3b1d28297b302fac8783ee650a86589357a5f6a3
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/features/registry-intake
---
## Origin

GitBook documentation page at `gitbook/products/registry/registry/features/registry-intake.md`, describing the Registry Intake mechanism for creating and onboarding records.

## Summary

Registry Intake is the mechanism by which records are created and onboarded into an OpenG2P registry. It uses JSON-configured form widgets that dynamically assemble forms at runtime, removing the need for hardcoded forms per register type. The intake lifecycle runs through five stages — Draft, Submission, Verification/Approval, Change Request, and Completion — each tracked by distinct status fields. After approval, a Change Request is created for backend processing; on success the record is stored in the registry, on failure the system retries up to five times before marking the record as permanently failed. Forms are configured through a UI that lets administrators select a register, create intake form tabs, define sections (with one mandatory core/primary section), and attach a UI Schema controlling field layout and rendering.

## Key claims

- The intake layer uses **JSON-configured form widgets** that assemble forms dynamically at runtime, eliminating hardcoded per-register forms.
- An intake form passes through five lifecycle stages: Draft → Submission → Verification/Approval → Change Request → Completion.
- During the Draft stage, `intake_form_status = DRAFT`; on final submission, `intake_form_status = FINAL` and no further edits are allowed.
- Approval tracking uses `approval_status` with values `PENDING`, `APPROVED`, and `REJECTED`; rejection terminates the flow.
- Change Request processing uses `change_request_submission_status` with values `NOT_APPLICABLE`, `PENDING`, `PROCESSING`, `PROCESSED`, and `FAILED`.
- Failed Change Requests are retried up to a maximum of five times before being marked as permanently failed.
- On successful processing the record is stored in the registry; after five failed retries the outcome is `Completed_Failed`.
- Intake form configuration requires at least one section marked with `is_core_section = true` and `is_primary = true`; remaining sections must be non-primary.
- The UI Schema (referenced from the `openg2p-registry-gen2-ui-widgets` repository, file `UISchema.json`) controls field layout, input types, and rendering behaviour.

## Terminology introduced

- **Registry Intake** — the end-to-end mechanism for creating and onboarding a record into a registry, from form fill to storage.
- **Intake Form Tab** — a named, configurable form unit created within the intake configuration page for a given register.
- **Core section** (`is_core_section = true`, `is_primary = true`) — the mandatory primary section within an intake form.
- **Change Request** — the backend processing artefact created after an intake submission is approved; tracks processing state with retry logic.
- **UI Schema** — a JSON document (sourced from `openg2p-registry-gen2-ui-widgets`) that governs field layout, input types, and rendering for a form section.
- `intake_form_status` — field tracking draft vs. final submission state (`DRAFT`, `FINAL`).
- `approval_status` — field tracking review outcome (`PENDING`, `APPROVED`, `REJECTED`).
- `change_request_submission_status` — field tracking backend processing state (`NOT_APPLICABLE`, `PENDING`, `PROCESSING`, `PROCESSED`, `FAILED`).

## Cross-references

- OpenG2P Registry (the system that stores records after successful intake processing)
- `openg2p-registry-gen2-ui-widgets` repository (hosts the `UISchema.json` that drives form rendering)
- Registry configuration page (the UI surface used to set up intake form tabs and sections)

## Notes for synthesis

- The source references `UISchema.json` in the `openg2p-registry-gen2-ui-widgets` repo on the `develop` branch but does not describe the schema structure itself; the entity/concept synthesis pass should read that file directly if it is ingested.
- The five-retry limit on Change Request processing is stated without citing any configuration parameter; it is unclear whether this is hardcoded or configurable — worth flagging if deeper source files are available.
- No authentication or role/permission requirements for the verification/approval step are described in this document; a synthesis pass covering access control should look elsewhere.
