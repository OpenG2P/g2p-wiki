---
title: Intake Forms for Register — Design
type: source
slug: source-gitbook-products-registry-registry-design-intake-forms-readme
sources:
  - gitbook/products/registry/registry/design/intake-forms/README.md
related:
  - entity-farmer-registry
  - entity-openg2p-staff-portal-ui
tags:
  - registry
  - intake-forms
  - deduplication
  - celery
  - data-model
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 480904bb2623be1631b2c100eb629919385dbbc93bd00cb6d061cf729ba749da
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/intake-forms
---
## Origin

GitBook design document at `gitbook/products/registry/registry/design/intake-forms/README.md`, describing proposed architectural changes to the OpenG2P Registry Gen2 intake form subsystem.

## Summary

This document specifies a major architectural redesign of intake form handling in the Registry. The central change is decoupling register sections from tabs via a new junction table (`g2p_register_ui_tab_sections`), making sections independently reusable across tabs and intake forms. A new, dedicated intake form submission lifecycle is introduced — separate from change requests — with `g2p_intake_form_submission` tracking multi-status state across draft, finalization, approval, register ingest, and two parallel deduplication processes (intake-forms-vs-intake-forms and intake-forms-vs-register). Three Celery beat/worker pairs handle asynchronous ingest and deduplication. The document also clarifies a hard split in purpose: intake forms are exclusively for new record creation (inserted as version V0), while all record edits continue through the change request workflow.

## Key claims

- Sections in `g2p_register_sections` are decoupled from tabs by removing the `tab_id` FK and adding a unique `section_mnemonic` identifier; a new `g2p_register_ui_tab_sections` junction table holds the many-to-many tab↔section mapping.
- Intake form tabs (`g2p_intake_form_ui_tabs`) reference the same `g2p_register_section` records used by register tabs, enabling section reuse across both contexts.
- `g2p_intake_form_submission` carries dual lifecycle state: a `draft_status` (DRAFT / FINAL) orthogonal to `approval_status` (PENDING / APPROVED / REJECTED), plus three independent async-process status columns for register ingest and both deduplication passes.
- Deduplication runs as two parallel Celery pipelines on approval: one compares the new submission against existing intake form submissions; the other compares it against existing register records. Results are stored in separate result tables with match scores and matched field lists.
- The ingest pipeline is being rerouted from change requests to intake forms: incoming partner messages now resolve to an `intake_form_id` rather than a `section_id`, and the target intake form must have `used_only_for_ingestion_pipeline = TRUE`.
- Register ingest from an approved intake form inserts records into `G2PRegister{domain}` at version V0 and records a creation event in `G2PRegisterHistory{domain}`.
- Domain-specific intake forms use multiple inheritance: `G2PIntakeForm{Domain}` extends both `G2PRegister{Domain}` and the base `G2PIntakeForm` class.
- Two new controller groups are specified: `G2PIntakeFormMetadataController` (~14 endpoints for form/tab/section definition management) and `G2PIntakeFormDataController` (~8 endpoints for submission lifecycle).
- Intake form deletion must cascade — deleting a submission requires deleting all related section records across all `G2PIntakeForm{domain}` tables before removing the submission record.
- The deduplication-vs-register beat waits until `register_ingest_process_status = PROCESSED` before triggering, ensuring dedup runs against the freshly ingested record.

## Terminology introduced

- **section_mnemonic** — unique string identifier for a register section, replacing the direct tab FK coupling.
- **g2p_register_ui_tab_sections** — new junction table providing many-to-many mapping between register tabs and sections.
- **g2p_intake_form_definitions** — metadata table defining an intake form, its verification requirements, and whether it is restricted to ingestion pipeline use.
- **g2p_intake_form_submission** — submission record tracking the full lifecycle of a single intake form entry across draft, approval, ingest, and two dedup dimensions.
- **used_only_for_ingestion_pipeline** — boolean flag on `g2p_intake_form_definitions`; when TRUE, the form is inaccessible for manual portal submission.
- **Register-Ingest-Beat / Register-Ingest-Worker** — Celery beat scheduler and worker pair responsible for moving approved intake form data into register tables.
- **Deduplication-Intake-Forms-Beat/Worker** — Celery pair that finds duplicate candidates among existing intake form submissions.
- **Deduplication-Register-Beat/Worker** — Celery pair that finds duplicate candidates among existing register records, runs after ingest completes.
- **draft_status** — DRAFT / FINAL enum on submissions; finalization is a separate step before approval.
- **submission_source** — enum (BENE_PORTAL, AGENT_PORTAL, STAFF_PORTAL, PARTNER) recording the originating portal on a submission.
- **V0** — initial version assigned to a register record created from an intake form ingest, distinguishing it from records modified by change requests.

## Cross-references

- Registry Gen2 core module (openg2p-registry-gen2-core)
- Registry Gen2 Celery workers (openg2p-registry-gen2-celery)
- Registry Gen2 Staff Portal UI (openg2p-registry-gen2-staff-portal-ui)
- Change request workflow (existing mechanism for record modifications)
- Farmer Registry (example domain using the extension pattern)
- IncomingModelSemanticPattern (ingest routing metadata model)

## Notes for synthesis

- This is a **design/proposal** document, not confirmed as merged code; confidence in exact table names and field lists is high for design intent but entity pages should note the proposed status until verified against migration files.
- The document does not specify which repository houses the new models and controllers — synthesis should cross-reference against `openg2p-registry-gen2-core` and `openg2p-registry-gen2-celery` source files.
- The deduplication threshold and key fields are described as "configurable per domain" but no configuration mechanism or file is specified — a gap worth tracking.
- Section 6.2 shows `register_ingest_process_status` initialized to `NOT_APPLICABLE` on submission save, then set to `PENDING` on approval — this lifecycle detail is non-obvious and important for understanding the beat query logic.
- The document does not address what happens to dedup results in the UI (flagging, blocking, or just informational) — a synthesis gap.
