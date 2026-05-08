---
title: 'Intake Forms Design: Registry (README)'
type: source
slug: source-gitbook-products-registry-registry-design-intake-forms-readme
sources:
  - gitbook/products/registry/registry/design/intake-forms/README.md
related:
  - entity-farmer-registry
tags:
  - registry
  - intake-forms
  - deduplication
  - celery
  - data-model
  - design
created: 2026-05-07T00:00:00.000Z
updated: 2026-05-07T00:00:00.000Z
confidence: high
source_hash: 480904bb2623be1631b2c100eb629919385dbbc93bd00cb6d061cf729ba749da
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/intake-forms
---
## Origin

GitBook design document at `gitbook/products/registry/registry/design/intake-forms/README.md`, covering proposed architectural changes to intake form handling in the OpenG2P Registry module.

## Summary

This document specifies a major refactor of the Registry's form layer. The central change is decoupling sections from tabs by introducing a junction table (`g2p_register_ui_tab_sections`), making sections reusable across tabs and intake forms. A new intake form subsystem is established with its own lifecycle — draft → final → approved — completely separate from the change-request workflow, with intake forms restricted exclusively to new-record creation (V0 insertions into the register). On approval, three parallel Celery pipelines are triggered: a register-ingest worker that copies form data into the register tables, and two deduplication workers that compare the new submission against other intake form submissions and against existing register records respectively, storing scored match results in dedicated result tables. The ingest pipeline is also updated to route partner-sourced messages through intake forms (using `used_only_for_ingestion_pipeline = TRUE` forms) rather than directly to change requests.

## Key claims

- Sections are decoupled from tabs via a new `g2p_register_ui_tab_sections` junction table; a section now carries a `section_mnemonic` unique identifier and can be associated with multiple tabs across both register and intake form UIs.
- Intake forms use `g2p_intake_form_definitions` to define forms, with tabs (`g2p_intake_form_ui_tabs`) and tab-section mappings (`g2p_intake_form_ui_tab_sections`) that reference the same shared `g2p_register_section` records.
- The `g2p_intake_form_submission` table tracks a dual-dimension lifecycle: `draft_status` (DRAFT / FINAL) and `approval_status` (PENDING / APPROVED / REJECTED), plus three independent async-process statuses for register ingest and two deduplication runs.
- Intake forms are exclusively for new record creation; all edits continue through the change-request workflow.
- On approval, three Celery beat/worker pairs run in parallel: `register_ingest_beat/worker` (inserts into register as V0), `deduplication_intake_forms_beat/worker` (checks against other submissions), and `deduplication_register_beat/worker` (checks against existing register records, triggered only after ingest completes).
- Deduplication results are stored in two tables — `g2p_dedup_results_intake_forms_vs_intake_forms` and `g2p_dedup_results_intake_forms_vs_register` — each recording `match_score` (0.0–1.0) and `match_fields` (JSONB).
- Domain-specific intake form classes follow the pattern `G2PIntakeForm{Domain}` extending both `G2PRegister{Domain}` and `G2PIntakeForm`, enabling section data to be stored in domain-specific tables while sharing the common submission lifecycle.
- The ingest pipeline replaces `section_id` with `intake_form_id` in `IncomingModelSemanticPattern`, routing partner messages to intake form submissions with `submission_source = PARTNER` and auto-processing without manual approval.
- Two new controller groups are introduced: `G2PIntakeFormMetadataController` (~14 endpoints under `/intake-form-metadata/`) and `G2PIntakeFormDataController` (~7 endpoints under `/intake-form-data/`).
- All Celery workers are idempotent with configurable retry limits; failed jobs remain in PENDING status for retry and are moved to FAILED only after exceeding `max_retries`.

## Terminology introduced

- **section\_mnemonic** — unique string identifier for a section, replacing the tab-coupled identity; enables section reuse.
- **intake form definition** (`g2p_intake_form_definitions`) — configuration record defining a form, its verification count, and whether it is restricted to the ingestion pipeline.
- **used\_only\_for\_ingestion\_pipeline** — boolean flag on a form definition; when TRUE, the form is not available for manual submission through any portal.
- **draft\_status** — first dimension of submission lifecycle: DRAFT (in progress) or FINAL (ready for approval).
- **approval\_status** — second dimension: PENDING, APPROVED, or REJECTED.
- **register\_ingest\_process\_status** — async status for the Celery register-ingest job: PENDING, PROCESSED, NOT\_APPLICABLE (for rejected submissions), or FAILED.
- **deduplication\_status\_vs\_intake\_forms / vs\_register** — independent async statuses for the two dedup pipelines (PENDING, PROCESSED, FAILED).
- **Register-Ingest-Beat / Worker** — Celery periodic beat that polls for APPROVED + PENDING-ingest submissions and dispatches to a worker that inserts form data into register tables as version V0.
- **Deduplication-Intake-Forms-Beat/Worker** and **Deduplication-Register-Beat/Worker** — parallel Celery pipelines for the two dedup comparison directions.
- **match\_score** — decimal confidence value (0.0–1.0) produced by deduplication workers; submissions above a configurable threshold are recorded as duplicates.
- **G2PIntakeForm{Domain}** — domain-specific SQLAlchemy class extending both the domain register class and the base intake form class, storing per-section submission data.
- **submission\_source** — enum on `g2p_intake_form_submission`: BENE\_PORTAL, AGENT\_PORTAL, STAFF\_PORTAL, PARTNER.

## Cross-references

- Registry module (the entity this design belongs to)
- Change request workflow (the parallel record-modification pathway that intake forms explicitly do not replace)
- Celery (task queue used for all three async pipelines)
- Farmer Registry (used as the example domain extension throughout the document)
- OpenG2P Staff Portal, Agent Portal, Beneficiary Portal, Partner Portal (identified as submission sources)
- IncomingModelSemanticPattern (ingest routing metadata updated by this design)

## Notes for synthesis

- This is a design/proposal document, not confirmed deployed code; confidence is high for stated intent but the actual migration files or controller implementations are not present in this source — entity synthesis should verify against `raw/repos/` before treating specific table or endpoint names as authoritative.
- The document does not specify which register module repository (`openg2p-registry`, or an extension repo) owns these tables; the entity page will need to resolve this from repo sources.
- The deduplication key configuration mechanism ("configurable by domain") is described only in prose — no schema for how keys are stored or administered is provided; this is a gap for entity synthesis.
- The distinction between register tabs (`g2p_register_ui_tabs`) and intake form tabs (`g2p_intake_form_ui_tabs`) being separate tables but sharing the same `g2p_register_section` records is architecturally significant and potentially confusing — worth flagging in any entity or concept page covering registry UI configuration.
- Section 7.2 states partner ingest submissions are "created without approval (auto-approved for ingestion)" but the submission model shows `approval_status = APPROVED` being set; the phrase "auto-approved" should not be interpreted as bypassing the approval field, merely as not requiring a human approver step.
