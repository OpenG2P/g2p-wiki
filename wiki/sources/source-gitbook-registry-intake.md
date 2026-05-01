---
title: "Registry Intake"
type: source
slug: source-gitbook-registry-intake
sources: [gitbook/products/registry/registry/features/registry-intake.md]
related: []
tags: [registry, intake, forms, verification, change-request]
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook documentation page at `gitbook/products/registry/registry/features/registry-intake.md`, part of the OpenG2P Registry product documentation.

## Summary

Registry Intake is the mechanism for creating and onboarding records into an OpenG2P registry. It uses JSON-configured form widgets that assemble forms dynamically at runtime, removing the need for hardcoded forms per register type. A record passes through a defined lifecycle: draft, submission, verification/approval, change-request processing, and completion. The configuration is done through a UI that allows administrators to define intake form tabs, sections, and UI schemas per register. Processing failures are retried up to five times before the change request is marked as permanently failed.

## Key claims

- Intake forms are assembled at runtime from JSON-configured form widgets, not hardcoded per register type.
- The intake lifecycle has five stages: Draft, Submission, Verification/Approval, Change Request, and Completion.
- A form in Draft stage (`intake_form_status = DRAFT`) can be saved and edited multiple times; once submitted it becomes `FINAL` and no further edits are allowed.
- Approval status values are `PENDING`, `APPROVED`, and `REJECTED`; a rejection terminates the flow.
- After approval, a Change Request is created with status `change_request_submission_status` cycling through `NOT_APPLICABLE → PENDING → PROCESSING → PROCESSED / FAILED`.
- Failed change requests are retried up to a maximum of 5 times before the record is marked as permanently failed.
- A successfully processed change request results in the record being stored in the registry.
- Intake form configuration requires selecting a target register, creating an Intake Form Tab, adding sections (one must be marked `is_core_section = true` and `is_primary = true`), and defining a UI Schema per section.
- The UI Schema controlling field layout, input types, and rendering behaviour is defined at `https://github.com/OpenG2P/openg2p-registry-gen2-ui-widgets/blob/develop/UISchema.json`.

## Terminology introduced

- **Registry Intake** — the end-to-end mechanism for creating and onboarding records into a registry.
- **Intake Form Tab** — the top-level configuration unit for an intake form within a register.
- **Core section** (`is_core_section = true`) — the mandatory primary section within an intake form.
- **Primary section** (`is_primary = true`) — marks the principal section; exactly one section per intake form must carry this flag.
- **Change Request** — a backend processing unit created after an intake submission is approved; has its own status lifecycle.
- **UI Schema** — the JSON document controlling field layout, input types, and rendering behaviour for a form section.
- `intake_form_status` — field tracking whether a form is `DRAFT` or `FINAL`.
- `approval_status` — field tracking whether a submission is `PENDING`, `APPROVED`, or `REJECTED`.
- `change_request_submission_status` — field tracking change-request processing state: `NOT_APPLICABLE`, `PENDING`, `PROCESSING`, `PROCESSED`, `FAILED`.

## Cross-references

- OpenG2P Registry (the system this intake layer feeds into)
- openg2p-registry-gen2-ui-widgets (the repository hosting the UI Schema definition)
- Register (the target entity selected when configuring an intake form)

## Notes for synthesis

- The source documents the configuration UI steps (2.1–2.5) at a high level but does not describe how the UI Schema JSON is structured beyond linking to the GitHub file; the entity page for the registry or a dedicated concept page for the UI Schema should reference that external file rather than reproducing it.
- The maximum retry count (5) is stated but the retry interval or back-off strategy is not documented here.
- The source does not clarify what "multiple verification steps" in the Verification stage entail or how they are configured — this is a gap for the entity synthesis pass.
