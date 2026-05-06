---
title: 'Registry Design: Intake Forms'
type: source
slug: source-gitbook-products-registry-registry-design-intake-forms
sources:
  - gitbook/products/registry/registry/design/intake-forms.md
related:
  - concept-ingestion-pipeline
  - entity-farmer-registry
tags:
  - registry
  - intake-forms
  - deduplication
  - celery
  - data-model
  - ingest-pipeline
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 480904bb2623be1631b2c100eb629919385dbbc93bd00cb6d061cf729ba749da
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/intake-forms
---
## Origin

GitBook page at `gitbook/products/registry/registry/design/intake-forms.md`, part of the OpenG2P Registry product design documentation.

## Summary

This document specifies architectural changes to the OpenG2P Registry to decouple sections from tabs via a new junction table (`g2p_register_ui_tab_sections`), and to introduce a standalone intake form lifecycle separate from change requests. Intake forms are now the exclusive mechanism for creating new register records (version V0), while change requests remain the mechanism for modifying existing records. On approval, an intake form submission triggers three parallel Celery pipelines: register ingest, deduplication against other intake form submissions, and deduplication against existing register records. Two new deduplication result tables store scored match candidates with configurable thresholds. The ingest pipeline is updated so incoming partner messages resolve to an intake form (flagged `used_only_for_ingestion_pipeline = TRUE`) rather than directly to a change request.

## Key claims

- Sections are decoupled from tabs; a new junction table `g2p_register_ui_tab_sections` maps tab IDs to section IDs with an explicit `section_order`, enabling section reuse across multiple tabs.
- `g2p_register_section` now carries a `section_mnemonic` (unique string identifier) and no longer holds a `tab_id` foreign key.
- `g2p_intake_form_definitions` stores intake form metadata including a `used_only_for_ingestion_pipeline` boolean that gates manual submission.
- `g2p_intake_form_submission` tracks six asynchronous status fields: `draft_status` (DRAFT/FINAL), `approval_status` (PENDING/APPROVED/REJECTED), `register_ingest_process_status`, and three deduplication status fields (intake-vs-intake, intake-vs-register), each with attempt counters and error codes.
- Intake forms can be submitted from four sources: `BENE_PORTAL`, `AGENT_PORTAL`, `STAFF_PORTAL`, and `PARTNER`; partner-sourced submissions are auto-processed without separate approval.
- On approval, three Celery beats are triggered: `register_ingest_beat`, `deduplication_intake_forms_beat`, and `deduplication_register_beat`; these emit to matching workers that process asynchronously.
- Register ingest worker inserts data from `G2PIntakeForm{register_mnemonic}` into `G2PRegister{register_mnemonic}` at version V0, also writing to `G2PRegisterHistory{register_mnemonic}` as a creation event.
- Deduplication uses configurable keys (e.g., name, date_of_birth, phone_number) and a configurable match score threshold (0.0–1.0); results are stored in `g2p_dedup_results_intake_forms_vs_intake_forms` and `g2p_dedup_results_intake_forms_vs_register`.
- Dedup-register beat only fires after `register_ingest_process_status = PROCESSED`, ensuring deduplication runs on committed register data.
- The `IncomingModelSemanticPattern` ingest config table is updated to rename `section_id` to `intake_form_id`, rerouting pipeline messages from change requests to intake form submissions.
- Domain-specific intake form classes follow the pattern `G2PIntakeForm{Domain}` extending both `G2PRegister{Domain}` and `G2PIntakeForm`; the Farmer Registry is the canonical example (`G2PIntakeFormFarmer`).
- Two new controller classes are introduced: `G2PIntakeFormMetadataController` (14 endpoints at `/intake-form-metadata/`) and `G2PIntakeFormDataController` (8 endpoints at `/intake-form-data/`).
- Intake forms are for new record creation only; all edits to existing records remain exclusively through the change request process.

## Terminology introduced

- **section_mnemonic** — unique string identifier for a register section, replacing the tab-coupled identity model.
- **g2p_register_ui_tab_sections** — new junction table providing a many-to-many mapping between tabs and sections.
- **g2p_intake_form_definitions** — metadata table defining an intake form, its associated register, and its pipeline flags.
- **g2p_intake_form_submission** — submission record tracking the full lifecycle of an intake form entry across draft, approval, ingest, and deduplication states.
- **used_only_for_ingestion_pipeline** — boolean flag on intake form definitions that restricts a form to programmatic partner submission only (prevents manual portal use).
- **Register-Ingest-Beat / Register-Ingest-Worker** — Celery beat+worker pair that periodically queries approved submissions and inserts them into register tables at V0.
- **Deduplication-Intake-Forms-Beat/Worker** — Celery pair that detects duplicate submissions within intake form submissions.
- **Deduplication-Register-Beat/Worker** — Celery pair that detects duplicate submissions against already-ingested register records.
- **match_score** — decimal 0.0–1.0 representing confidence of a duplicate match based on deduplication key field overlap.
- **G2PIntakeForm{Domain}** — dynamic class pattern for domain-specific intake form tables, extending both the domain register class and the base intake form class.
- **submission_source** — enum field (BENE_PORTAL, AGENT_PORTAL, STAFF_PORTAL, PARTNER) tracking the origin of an intake form submission.

## Cross-references

- Registry register module (core repository containing `g2p_register_ui_tabs`, `g2p_register_section`, `g2p_register_history_{domain}`)
- Farmer Registry extension (`farmer_extension.register_domain.farmer.py`)
- Registry ingestion pipeline (`IncomingModelSemanticPattern`)
- Change request workflow (existing process for record edits, distinct from intake forms)
- Celery task queue (used for all asynchronous ingest and deduplication processing)
- Verification controller (updated to link verification records to `submission_id`)

## Notes for synthesis

- This document is design-specification level, not implementation-confirmed; it describes both current and proposed states, meaning some described models may not yet exist in production code.
- The document does not specify the configurable deduplication key definitions storage — it is described as "configurable by domain" but no config table or file is named.
- No API versioning or migration strategy is mentioned; the `IncomingModelSemanticPattern` rename from `section_id` to `intake_form_id` is a breaking change to the ingestion pipeline contract.
- The dedup-register beat depends on `register_ingest_process_status = PROCESSED`, creating an implicit sequencing dependency between ingest and register deduplication that is not enforced by a single pipeline stage — synthesis passes should note this as a potential race condition or ordering concern.
- The document does not address what happens when deduplication surfaces a match — whether the submission is blocked, flagged for review, or auto-rejected is not specified here.
