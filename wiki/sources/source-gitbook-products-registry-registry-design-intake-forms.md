---
title: 'Intake Forms for Register: Design'
type: source
slug: source-gitbook-products-registry-registry-design-intake-forms
sources:
  - gitbook/products/registry/registry/design/intake-forms.md
related: []
tags:
  - registry
  - intake-forms
  - deduplication
  - data-model
  - celery
  - design
created: 2026-05-01T00:00:00.000Z
updated: 2026-05-01T00:00:00.000Z
confidence: high
source_hash: 480904bb2623be1631b2c100eb629919385dbbc93bd00cb6d061cf729ba749da
---
## Origin

GitBook page at `gitbook/products/registry/registry/design/intake-forms.md`, documenting architectural changes to the OpenG2P Registry's intake form handling.

## Summary

This document specifies architectural changes to decouple register sections from tabs, restructure intake form handling, and add deduplication logic. Sections are redefined as independent entities mapped to tabs via a new junction table (`g2p_register_ui_tab_sections`), enabling reuse across tabs and intake forms. A full intake form lifecycle is introduced — separate from the change request workflow — covering submission, finalization, approval, ingestion into the register, and deduplication. Two parallel Celery-based deduplication processes are added: one comparing new submissions against existing intake forms, and one comparing against existing register records. The ingest pipeline is updated to route incoming partner messages to intake forms rather than change requests, with forms flagged `used_only_for_ingestion_pipeline = TRUE` being auto-processed without manual approval.

## Key claims

- Sections (`g2p_register_section`) are decoupled from tabs; the `tab_id` foreign key is removed and a `section_mnemonic` unique identifier is added.
- A new junction table `g2p_register_ui_tab_sections` provides the many-to-many mapping between tabs and sections.
- Intake form definitions live in `g2p_intake_form_definitions`; their tabs in `g2p_intake_form_ui_tabs`; tab-section mappings in `g2p_intake_form_ui_tab_sections` (reusing `g2p_register_section` rows).
- Intake form submissions (`g2p_intake_form_submission`) carry separate status fields for draft status (DRAFT/FINAL), approval status (PENDING/APPROVED/REJECTED), register ingest process status, and two deduplication statuses (vs intake forms, vs register).
- Submission sources are enumerated as: BENE_PORTAL, AGENT_PORTAL, STAFF_PORTAL, PARTNER.
- Intake forms are for new record creation only; all edits to existing records continue via the change request workflow; records inserted via intake form are versioned as V0.
- On approval, three Celery beat/worker pairs are triggered in parallel: Register-Ingest, Deduplication-Intake-Forms, and Deduplication-Register.
- Two new deduplication result tables are introduced: `g2p_dedup_results_intake_forms_vs_intake_forms` and `g2p_dedup_results_intake_forms_vs_register`, storing match scores (0.0–1.0) and matched fields as JSONB.
- The ingest pipeline semantic pattern replaces `section_id` with `intake_form_id`; partner-sourced submissions are auto-approved and marked with `submission_source = PARTNER`.
- Domain-specific intake form classes follow the pattern `G2PIntakeForm{Domain}` extending both `G2PRegister{Domain}` and `G2PIntakeForm`; the farmer domain is given as an example.
- Dynamic class resolution follows the pattern `{module}.{register_mnemonic}` throughout submission, ingest, and dedup workers.
- The `G2PIntakeFormMetadataController` (base: `/intake-form-metadata/`) and `G2PIntakeFormDataController` (base: `/intake-form-data/`) expose the full intake form CRUD and lifecycle endpoints.
- Deduplication thresholds and keys are configurable per domain.

## Terminology introduced

- **section_mnemonic** — unique string identifier for a register section, replacing the tab-based coupling.
- **g2p_register_ui_tab_sections** — new junction table mapping tab IDs to section IDs with ordering.
- **g2p_intake_form_definitions** — metadata table for intake form definitions, including the `used_only_for_ingestion_pipeline` flag.
- **g2p_intake_form_submission** — submission record tracking the full lifecycle: draft, finalization, approval, ingest, and dedup statuses.
- **used_only_for_ingestion_pipeline** — boolean flag on a form definition; TRUE restricts the form to partner/pipeline ingestion and disallows manual submission.
- **Register-Ingest-Beat / Register-Ingest-Worker** — Celery beat and worker pair responsible for moving approved intake form data into register tables.
- **Deduplication-Intake-Forms-Beat/Worker** — Celery pair comparing a new submission against other approved intake form submissions.
- **Deduplication-Register-Beat/Worker** — Celery pair comparing a new submission against existing register records (runs after ingest is PROCESSED).
- **V0** — initial version assigned to register records inserted via intake form ingest.
- **G2PIntakeForm{Domain}** — domain-specific class extending both the domain register base and the intake form base.

## Cross-references

- OpenG2P Registry (Register module)
- Change request workflow
- Celery task queue
- Social Registry (implied via farmer domain extension example)
- Ingest pipeline / IncomingModelSemanticPattern

## Notes for synthesis

- This is a design/architecture document describing a proposed state, not necessarily the current production state; the entity page for the Registry should note this distinction.
- The deduplication register beat queries for submissions where `register_ingest_process_status = PROCESSED`, creating a strict sequencing dependency between ingest and register deduplication that is worth highlighting.
- The document does not specify the version of the Registry module or a commit SHA, so currency of the design relative to the codebase is unknown.
- No mention of rollback or compensation logic if one of the three parallel post-approval processes fails while others succeed; this is a gap worth flagging for the entity synthesis pass.
