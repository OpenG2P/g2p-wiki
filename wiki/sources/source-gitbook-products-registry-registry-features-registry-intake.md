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
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: 59bc73f5c6d133127c7a669e268b4f2e93e411e9fa352c7f987985e8d388e444
source_urls:
  - 'https://docs.openg2p.org/products/registry/registry/features/registry-intake'
---
## Origin

GitBook documentation page at `gitbook/products/registry/registry/features/registry-intake.md`, part of the OpenG2P Registry product documentation.

## Summary

Registry Intake is the mechanism for creating and onboarding records into a registry. It uses JSON-configured form widgets that dynamically assemble forms at runtime, eliminating the need for hardcoded forms per register type. The intake lifecycle spans five stages — draft, submission, verification/approval, change-request processing, and completion — each with distinct statuses tracked across two separate status fields (`intake_form_status` and `approval_status`/`change_request_submission_status`). After a submission is approved, a Celery background job creates the record and assigns a generated ID; until that completes, the record does not appear in its register. Intake forms are configured through a staff portal configuration page where sections, UI schema, and primary/core section flags are set per register.

## Key claims

- Intake forms are driven by a JSON-configured UI schema, not hardcoded per register type.
- Each submission is assigned both an **Application Reference** and a **Submission ID** at the draft stage.
- `intake_form_status` tracks `DRAFT` → `FINAL`; a submitted form cannot be further edited.
- `approval_status` tracks `PENDING` → `APPROVED` / `REJECTED`; rejection terminates the flow.
- After approval, a Change Request is created with `change_request_submission_status` cycling through `PENDING` → `PROCESSING` → `PROCESSED` / `FAILED`; failed processing retries up to 5 times before the submission is marked `Completed_Failed`.
- A new record (from an intake submission) does **not** raise a Change Request; Change Requests are for edits to existing records.
- Record creation after final approval is asynchronous (Celery), occurring approximately one minute later; the generated register ID appears roughly a minute after that, initially showing a `TEMP-…` ID.
- Dashboard register counts (active records) are cached for up to 10 minutes; the register's own list is always current.
- The cache TTL is controlled by the environment variable `REGISTRY_STAFF_PORTAL_API_CACHE_SUMMARY_EXPIRES_IN_SECONDS` on the staff API (`registry.staffApi.envVars` in a values file).
- One section in an intake form must be designated as both core and primary (`is_core_section = true`, `is_primary = true`).
- UI schema is defined per section and controls field layout, input types, and rendering behaviour; examples are hosted in the `OpenG2P/registry-platform` repository under [`ui/ui-widgets/example-ui-schema`](https://github.com/OpenG2P/registry-platform/tree/develop/ui/ui-widgets/example-ui-schema).
- The dashboard's Form Submissions card counts all submissions (total), then separately drafts and finalised submissions awaiting approval; approved or rejected submissions count only in the total.

## Terminology introduced

- **Registry Intake** — the mechanism and lifecycle for creating and onboarding new records into a registry.
- **Intake Form Tab** — the top-level form container added under a register in the configuration page.
- **Application Reference** — a human-readable identifier assigned at draft creation.
- **Submission ID** — a system identifier assigned alongside the Application Reference at draft creation.
- **intake_form_status** — status field tracking `DRAFT` vs `FINAL` for a form submission.
- **approval_status** — status field tracking `PENDING`, `APPROVED`, or `REJECTED` during the verification stage.
- **change_request_submission_status** — status field tracking `NOT_APPLICABLE`, `PENDING`, `PROCESSING`, `PROCESSED`, or `FAILED` during backend processing.
- **TEMP-… ID** — temporary placeholder identifier shown for a record before the register assigns its permanent generated ID.
- **is_core_section / is_primary** — boolean flags on a form section designating it as the principal section in an intake form.
- **UI Schema** — the JSON configuration driving field layout, input types, and rendering behaviour for a form section.
- `REGISTRY_STAFF_PORTAL_API_CACHE_SUMMARY_EXPIRES_IN_SECONDS` — environment variable controlling the TTL (in seconds) of the dashboard register-count cache.

## Cross-references

- Registry (the product this feature belongs to)
- Staff Portal (the UI through which intake forms are configured and submitted)
- Change Request (the backend processing artefact created after approval)
- Celery (the asynchronous task queue used for record creation after approval)
- registry-platform repository (`OpenG2P/registry-platform`), specifically [`ui/ui-widgets/example-ui-schema`](https://github.com/OpenG2P/registry-platform/tree/develop/ui/ui-widgets/example-ui-schema)
- Data policies (referenced in the context of cache sharing — users with the same data policies share one cached count result)

## Notes for synthesis

- The document makes a subtle but important distinction: a **new** intake submission does not create a Change Request for the record itself — Change Requests are only for edits to existing records. This distinction should be surfaced clearly in any entity page covering Change Requests or the intake flow.
- The two-minute delay (one minute for record creation, another for ID assignment) is a user-visible latency characteristic worth noting in any operational or deployment page for the registry.
- The dashboard's Form Submissions counter semantics (approved/rejected count in total only, not in pending/draft) may be a source of operator confusion; worth flagging in a playbook or operator guide.
- The `TEMP-…` ID behaviour during the gap between record creation and ID assignment is underdocumented — it is unclear what triggers the permanent ID assignment or which service is responsible.
- The retry cap of 5 for Change Request processing failures is stated here but its configurability is not addressed — a gap worth tracking.
