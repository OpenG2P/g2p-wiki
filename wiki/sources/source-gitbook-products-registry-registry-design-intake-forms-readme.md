---
title: 'Intake Forms for Registry: Architectural Design'
type: source
slug: source-gitbook-products-registry-registry-design-intake-forms-readme
sources:
  - gitbook/products/registry/registry/design/intake-forms/README.md
related: []
tags:
  - registry
  - intake-forms
  - design
  - deduplication
  - celery
  - data-model
  - ingest-pipeline
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: cd9bf1dcb9a0d4579f87e293f43bb0fea9b7468bd21c0595e2969ec81b9ff28b
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/intake-forms
---
## Origin

GitBook design document at `gitbook/products/registry/registry/design/intake-forms/README.md`, covering proposed architectural changes to the Registry module's intake form handling, section decoupling, and deduplication logic.

## Summary

This document specifies a redesign of the Registry module's intake form subsystem. Sections are decoupled from tabs via a new junction table, making sections reusable across multiple tabs in both register and intake form UIs. A new, independent intake form lifecycle is introduced — separate from the change request workflow — covering DRAFT → FINAL → APPROVED states with a configurable human approval step before data lands in register tables. On approval, three parallel Celery processes fire: a register ingest worker (inserts data as V0 records) and two deduplication workers (submission-vs-submissions and submission-vs-register), each backed by a periodic beat that polls for pending work. Partner-originated ingestion skips manual approval by routing incoming messages directly to intake forms flagged `used_only_for_ingestion_pipeline = TRUE`. The key architectural distinction enforced by this design is that intake forms are strictly for new record creation; all edits continue through the existing change request process.

## Key claims

- Sections (`g2p_register_section`) are redefined to exist independently of tabs; the `tab_id` foreign key is removed and a `section_mnemonic` unique identifier is added.
- A new junction table `g2p_register_ui_tab_sections` provides the many-to-many mapping between tabs and sections for register UIs; an analogous `g2p_intake_form_ui_tab_sections` does the same for intake form UIs — both point at the same `g2p_register_section` rows, enabling section reuse.
- `g2p_intake_form_submission` carries two independent status axes — `draft_status` (DRAFT / FINAL) and `approval_status` (PENDING / APPROVED / REJECTED) — plus separate tracking columns for register ingest progress and two deduplication processes, all with attempt counters and last-error fields.
- `application_reference` on the submission record is a human-readable, configurable-format string set on insert; section extension tables copy it as a nullable indexed field so display and search can read it without joining back to the header.
- Two deduplication result tables are introduced: `g2p_dedup_results_intake_forms_vs_intake_forms` and `g2p_dedup_results_intake_forms_vs_register`, each storing `match_score` (0.0–1.0) and `match_fields` (JSONB) per candidate pair.
- Register ingest from an approved submission inserts records at version V0 into `G2PRegister{domain}` and `G2PRegisterHistory{domain}`; the process is designed to be idempotent for safe retry.
- Deduplication-Register-Beat fires only after `register_ingest_process_status = PROCESSED`, ensuring the submission's own register rows exist before checking for duplicates in the register.
- The ingest pipeline is rerouted: incoming partner messages that previously resolved to change requests now resolve to intake forms via `intake_form_id` (replacing the former `section_id` field on `IncomingModelSemanticPattern`).
- Dynamic class resolution throughout follows the pattern `{module}.{register_mnemonic}`, applied consistently for `G2PIntakeForm{domain}`, `G2PRegister{domain}`, and `G2PRegisterHistory{domain}`.
- Domain-specific intake form extensions follow a multiple-inheritance pattern: `G2PIntakeForm{Domain}` extends both `G2PRegister{Domain}` (domain data fields) and a base `G2PIntakeForm` mixin.
- Intake form deletion cascades: it deletes all section-extension records matching `submission_id` before deleting the submission header.
- Rejection (`approval_status = REJECTED`) does not trigger ingest or deduplication; it is a terminal non-processing state.

## Terminology introduced

- **section_mnemonic** — unique string identifier for a section, replacing reliance on `tab_id` as the section's identity anchor.
- **form_mnemonic** — unique string identifier for an intake form definition, analogous to `section_mnemonic`.
- **used_only_for_ingestion_pipeline** — boolean flag on `g2p_intake_form_definitions`; when TRUE, the form is available for partner/ingest routing only, not manual submission.
- **application_reference** — human-readable, configurable-format identifier generated on submission insert; propagated to section extension rows for search and display.
- **Register-Ingest-Beat / Register-Ingest-Worker** — Celery beat–worker pair responsible for moving approved intake form data into register tables as V0 records.
- **Deduplication-Intake-Forms-Beat / Deduplication-Intake-Forms-Worker** — Celery pair for cross-checking a new submission against other approved intake form submissions.
- **Deduplication-Register-Beat / Deduplication-Register-Worker** — Celery pair for cross-checking a new submission against existing register records (fires after register ingest completes).
- **V0** — the version label assigned to register records created via intake form ingest, signifying initial creation rather than an edit increment.
- **G2PIntakeForm{domain}** — domain-specific class extending both the domain register model and the intake form base, used as the staging table for submission section data before it is promoted to the register.
- **submission_source** — enum on `g2p_intake_form_submission` with values BENE_PORTAL, AGENT_PORTAL, STAFF_PORTAL, PARTNER; distinguishes the channel that originated the submission.

## Cross-references

- Registry module (OpenG2P Social Registry / Register product)
- Change Request workflow (existing record-edit path, not modified by this design)
- Celery (background task queue used for beat and worker jobs)
- Staff Portal, Beneficiary Portal, Agent Portal, Partner integration (submission sources)
- Farmer Registry (cited as the canonical domain example for extension class naming)
- IncomingModelSemanticPattern (ingest routing metadata table, field renamed from `section_id` to `intake_form_id`)

## Notes for synthesis

- This document is explicitly a **design/proposal** document (titled with architectural changes and "proposed state" language throughout); it is not confirmed as fully shipped code. The entity page for the Registry should treat these as intended architecture, not necessarily as-built state — verify against migration files or controller source if available.
- The document does not specify deduplication key configuration storage — it says keys are "configurable by domain" but does not name a table or config file. This is a gap worth flagging in the entity page's rationale section.
- The `G2PIntakeFormMetadataController` endpoint table lists 14 endpoints; the `G2PIntakeFormDataController` lists 7. These are enumerated in the source because no OpenAPI spec file is referenced — the synthesis pass for the entity page should check whether a spec exists before mirroring them.
- The dedup-register beat explicitly waits for `register_ingest_process_status = PROCESSED`, creating an implicit ordering dependency between the ingest and register-dedup pipelines that is not enforced transactionally — a potential failure mode if ingest permanently fails.
- The document does not address what happens to deduplication results in the UI or what action a staff member is expected to take on a flagged duplicate; this is a gap for future design documentation.
