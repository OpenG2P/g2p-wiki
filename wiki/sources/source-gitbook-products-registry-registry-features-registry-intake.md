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
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 76229dda199a7bd54f8fec192142f4f081e48b2da6312a9b67fef0a867ef5efd
source_urls:
  - https://docs.openg2p.org/products/registry/registry/features/registry-intake
---
## Origin

GitBook page at `products/registry/registry/features/registry-intake.md` in the OpenG2P documentation repo.

## Summary

Registry Intake is the mechanism by which new records are created and onboarded into the registry. It uses JSON-configured form widgets that assemble forms dynamically at runtime, removing the need for hardcoded forms per register type. The intake lifecycle runs through five stages — Draft, Submission, Verification/Approval, Change Request, and Completion — each with discrete status values. After final approval, record creation is handled asynchronously via Celery (approximately one minute later), and newly created records temporarily show a `TEMP-…` ID in their register. Dashboard counts for active records are cached for ten minutes and can be tuned via a configuration variable.

## Key claims

- Intake forms are driven by a JSON UI Schema ([`UISchema.json`](https://github.com/OpenG2P/registry-platform/tree/develop/ui/ui-widgets/UISchema.json)) that controls field layout, input types, and rendering; no hardcoded forms exist per register type.
- Each submission is assigned both an **Application Reference** and a **Submission ID** at the Draft stage.
- The intake form status values are `DRAFT` and `FINAL`; approval status values are `PENDING`, `APPROVED`, and `REJECTED`.
- Change request submission status values are `NOT_APPLICABLE`, `PENDING`, `PROCESSING`, `PROCESSED`, and `FAILED`.
- Failed change requests are retried up to a maximum of 5 times before moving to `COMPLETED_FAILED`.
- After the last approval, record creation runs in the background via Celery roughly one minute later; a generated register ID appears approximately one minute after that, initially as `TEMP-…`.
- A new record does **not** raise a change request; change requests are only for edits to existing records.
- Dashboard register counts (active records) are cached for 10 minutes; the env var `REGISTRY_STAFF_PORTAL_API_CACHE_SUMMARY_EXPIRES_IN_SECONDS` on the staff API controls the TTL.
- Users who share the same data policies share one cached count result.
- Intake form configuration requires designating exactly one section as both `is_core_section = true` and `is_primary = true`.

## Terminology introduced

- **Registry Intake** — the process and UI layer for creating and onboarding new records into a register.
- **Application Reference** — an identifier assigned to each submission at draft creation.
- **Submission ID** — a second identifier assigned alongside the Application Reference.
- **intake_form_status** — field tracking whether a form is `DRAFT` or `FINAL`.
- **approval_status** — field tracking verification outcome: `PENDING`, `APPROVED`, or `REJECTED`.
- **change_request_submission_status** — field tracking backend processing state after approval.
- **UI Schema** — JSON configuration artifact ([`UISchema.json`](https://github.com/OpenG2P/registry-platform/tree/develop/ui/ui-widgets/UISchema.json)) that drives field layout and rendering in the intake form.
- **is_core_section / is_primary** — flags on a form section marking it as the required primary section.
- `REGISTRY_STAFF_PORTAL_API_CACHE_SUMMARY_EXPIRES_IN_SECONDS` — env var controlling the dashboard active-record count cache TTL.

## Cross-references

- Registry Platform (the repository hosting [`UISchema.json`](https://github.com/OpenG2P/registry-platform/tree/develop/ui/ui-widgets/UISchema.json) under `ui/ui-widgets/`)
- Staff Portal API (hosts the cache TTL env var)
- Celery (async task worker used for post-approval record creation)
- Change Request subsystem (downstream consumer of approved intake submissions)
- Registry staff portal (dashboard with Form Submissions card and register count cards)

## Notes for synthesis

- The state machine here covers two parallel status fields (`approval_status` and `change_request_submission_status`) that progress independently after submission; entity pages for the registry should represent both axes.
- The note that new records do **not** raise change requests (change requests are for edits only) is a non-obvious constraint that entity/flow pages should capture explicitly.
- The 10-minute cache on dashboard counts and the `TEMP-…` ID delay are UX-visible operational details worth surfacing in an entity page under State and lifecycle or Deployment shape.
- The source does not describe who performs verification or how many verification steps are required — this is configuration-driven and the source is silent on the range of possibilities.
