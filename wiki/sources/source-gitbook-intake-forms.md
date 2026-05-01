---
title: "Intake Forms Design — Registry"
type: source
slug: source-gitbook-intake-forms
sources: [gitbook/products/registry/registry/design/intake-forms.md]
related: []
tags: [registry, intake-forms, deduplication, ingest, celery, data-model]
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook design document at `gitbook/products/registry/registry/design/intake-forms.md`, describing architectural changes to the OpenG2P Registry module for intake form handling, section decoupling, and deduplication.

## Summary

This document specifies a major redesign of the Registry module's intake form subsystem. Sections are decoupled from tabs via a new junction table (`g2p_register_ui_tab_sections`), making them reusable across tabs and intake forms. A separate intake form lifecycle is introduced — distinct from change requests — covering draft, finalization, approval, ingestion, and deduplication stages. On approval, three parallel Celery pipelines are triggered: register ingest (inserts form data into the register as version V0), deduplication against other intake form submissions, and deduplication against existing register records. Incoming partner messages are rerouted from change requests to intake forms (marked `used_only_for_ingestion_pipeline = TRUE`). Deduplication results are persisted in two new tables and are configurable per domain via match score thresholds.

## Key claims

- Sections were previously coupled to tabs via a direct foreign key; the new design adds `g2p_register_ui_tab_sections` as a many-to-many junction table, allowing sections to exist independently and be reused across multiple tabs and intake forms.
- Intake forms are exclusively for new record creation; all record modifications continue through the existing change request flow.
- A new `g2p_intake_form_submission` table tracks the full lifecycle of a submission with fields for draft status (`DRAFT`/`FINAL`), approval status (`PENDING`/`APPROVED`/`REJECTED`), register ingest process status, and two independent deduplication statuses.
- On approval, three Celery workers are emitted in parallel: `register_ingest_worker`, `deduplication_intake_forms_worker`, and `deduplication_register_worker`.
- Register ingest inserts approved submission data into `G2PRegister{register_mnemonic}` with `version = V0` and records a creation event in the history table.
- Two deduplication result tables are introduced: `g2p_dedup_results_intake_forms_vs_intake_forms` and `g2p_dedup_results_intake_forms_vs_register`, both storing `match_score` (0.0–1.0) and `match_fields` (JSONB).
- The ingest pipeline's `IncomingModelSemanticPattern` is updated to replace `section_id` with `intake_form_id`, routing partner messages to intake forms instead of change requests.
- Intake forms submitted via the ingest pipeline are auto-created with `submission_source = PARTNER` and bypass manual approval.
- Domain-specific intake form classes follow the pattern `G2PIntakeForm{Domain}` extending both the domain register class and `G2PIntakeForm` (multiple inheritance via SQLAlchemy).
- Two controller groups are defined: `G2PIntakeFormMetadataController` (`/intake-form-metadata/`) with 14 endpoints for form/tab/section management, and `G2PIntakeFormDataController` (`/intake-form-data/`) with 7 endpoints for submission lifecycle.
- Ingest and deduplication processes are idempotent and implement retry logic with configurable `max_retries`; exceeded retries set status to `FAILED`.

## Terminology introduced

- **section_mnemonic** — a unique string identifier for a register section, added to replace the direct tab foreign key as the canonical section reference.
- **form_mnemonic** — a unique string identifier for an intake form definition.
- **used_only_for_ingestion_pipeline** — boolean flag on `g2p_intake_form_definitions`; when `TRUE`, the form is only accessible via the automated ingest pipeline, not manual submission portals.
- **draft_status** — `DRAFT` or `FINAL`; controls whether a submission can still be edited.
- **approval_status** — `PENDING`, `APPROVED`, or `REJECTED`; gates ingest and deduplication triggers.
- **register_ingest_process_status** — `PENDING`, `PROCESSED`, `NOT_APPLICABLE`, or `FAILED`; tracks Celery ingest worker state per submission.
- **deduplication_status_vs_intake_forms** / **deduplication_status_vs_register** — `PENDING`, `PROCESSED`, or `FAILED`; independently tracked dedup states.
- **Register-Ingest-Beat / Worker** — Celery beat scheduler and worker pair responsible for inserting approved intake form data into register tables.
- **Deduplication-Intake-Forms-Beat / Worker** — Celery pair for cross-checking submissions against other submissions.
- **Deduplication-Register-Beat / Worker** — Celery pair for cross-checking submissions against existing register records.
- **V0** — the initial version label assigned to register records created via intake form ingest.
- **submission_source** — enum identifying origin portal: `BENE_PORTAL`, `AGENT_PORTAL`, `STAFF_PORTAL`, or `PARTNER`.

## Cross-references

- OpenG2P Registry module (the primary entity this design modifies)
- Register UI tabs and sections subsystem
- Change Request subsystem (explicitly kept separate from intake form flow)
- Celery task queue (used for all async ingest and deduplication workers)
- Farmer Registry (cited as example domain extension)
- Verification Controller (referenced for updates to link verification records to submission IDs)
- IncomingModelSemanticPattern (ingest pipeline metadata model modified by this design)

## Notes for synthesis

- The document is a design/architecture spec, not confirmed deployed code — confidence in implementation details depends on whether a corresponding repo commit can be found.
- The deduplication key configuration mechanism ("configurable per domain") is described only in prose; no schema table or config file is specified, leaving the exact configuration surface undefined.
- Multiple inheritance (`G2PIntakeForm{Domain}` extending both domain register class and `G2PIntakeForm`) may create SQLAlchemy table-resolution complexity that the document does not address.
- The distinction between `g2p_register_ui_tab_sections` (for register tabs) and `g2p_intake_form_ui_tab_sections` (for intake form tabs) — both referencing the same `g2p_register_section` table — should be confirmed in migration files if an entity page is built.
- The document states partner-sourced submissions are "auto-approved for ingestion" but does not specify whether `approval_status` is set to `APPROVED` or bypassed entirely; this is an ambiguity synthesis should flag.
- No mention of authorization/RBAC rules for which roles can approve, reject, or finalize submissions.
