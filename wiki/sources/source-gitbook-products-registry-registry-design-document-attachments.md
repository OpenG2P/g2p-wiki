---
title: Document Attachments — Registry Design
type: source
slug: source-gitbook-products-registry-registry-design-document-attachments
sources:
  - gitbook/products/registry/registry/design/document-attachments.md
related: []
tags:
  - registry
  - documents
  - change-request
  - intake
  - attachments
  - data-model
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 72e69664646d857da8a6c739461dddd2849836536f9e4158584023812971e2e7
source_urls:
  - https://docs.openg2p.org/products/registry/registry/design/document-attachments
---
## Origin

GitBook page at `gitbook/products/registry/registry/design/document-attachments.md` — part of the OpenG2P Registry design documentation.

## Summary

This source describes how uploaded files (stored in S3 and catalogued in `g2p_registry_documents`) are bound to registry records across four distinct binding contexts: change request headers, change request payload rows, intake submissions, and live section records. The binding model uses a uniform `{document_id, label}` wire object, with `section_id` carried on the junction row rather than repeated in the payload. Documents flow from intake and change requests onto live section records only at ingest or CR approval time — never during draft save, pending state, or rejection. A separate document history table (`g2p_register_document_history`) tracks link ADD/REMOVE events independently of the field-level register history. One invariant governs the entire model: a single catalog id can appear at most once as a live link on a given record.

## Key claims

- Uploaded files are stored in S3 and referenced via a catalog table (`g2p_registry_documents`); upload and attachment are always separate API calls.
- Five binding targets exist: CR header (`g2p_change_request_documents`), CR nested payload JSON, intake section junction (`g2p_intake_section_documents`), live section junction (`g2p_register_section_documents`), and the register row's `record_image_document_id` column.
- CR header documents never become live section documents; only nested CR payload documents are reconciled onto `g2p_register_section_documents` at approval.
- Nested documents on a CR payload row follow three-state semantics: omitted/null = leave live as-is; `[]` = unlink all; list = exact desired set.
- Intake section documents are shared across all rows in that section (not per-row); on ingest they are copied onto every live row created from that section.
- Live document reconciliation (`G2PSectionDocumentReconcileService`) holds an advisory lock on `(internal_record_id, section_id)` and diffs in/out by `document_id`.
- Document history (`g2p_register_document_history`) records ADD/REMOVE events when live links change; it is not written at upload or when header files are attached to a CR.
- `catalog delete` cascades to remove all junction rows and the S3 object, with no REMOVE history event emitted.
- Section UI schema file widgets use `widget-label` (in snake_case) matched against the last segment of `widget-data-path`; mismatch means the file is saved but never displayed.
- The live PK is `(internal_record_id, document_id)` — the same catalog id cannot link to two sections of one record simultaneously.
- Existing databases missing the `event_type` column on `g2p_register_document_history` require a migration to backfill `ADD` and add the `NOT NULL` constraint; `create_all()` does not alter existing tables.

## Terminology introduced

- **Attachment reference** — the `{document_id, label}` wire object used in all binding contexts; `section_id` is on the junction row, not in this object.
- **CR supporting / header documents** — files attached at the CR level (covering letters, certificates) stored in `g2p_change_request_documents`; never promoted to live section docs.
- **Nested CR documents** — per-payload-row document list in `g2p_register_change_request_payloads.change_payload`; the only CR path onto live section docs.
- **Live section set** — the current document links in `g2p_register_section_documents` for a given `(internal_record_id, section_id)`.
- **Document history** — `g2p_register_document_history`; ADD/REMOVE audit of live link changes, separate from field-level register history.
- **Record image** — `record_image_document_id` on the register row; a profile-picture binding, not a section junction.
- **`section-supporting-documents`** — the UI schema key for the CR header document list; not a live slot.
- **`documents_required`** — flag on `g2p_register_sections` enforcing non-empty document lists on nested/intake saves.
- **`G2PSectionDocumentReconcileService`** — the service that performs exact-set reconciliation of live document links at CR approval.

## Cross-references

- Registry platform (registry-platform repository, `openg2p-registry-core` package)
- Change request lifecycle and approval workflow
- Intake form submission and ingest pipeline
- Section UI schema and widget system
- S3 / object storage (document catalog storage backend)
- Staff Portal (document upload and section save UI)
- Partner API (CR creation via worker/Celery path)

## Notes for synthesis

- The three-state semantics for nested CR documents (null/omit vs `[]` vs list) is a subtle but load-bearing design decision; entity synthesis should capture this explicitly in any change-request lifecycle description.
- The live PK constraint `(internal_record_id, document_id)` — not `(internal_record_id, section_id, document_id)` — means a catalog id cannot appear in two sections of the same record simultaneously; this is a non-obvious constraint worth flagging in entity data model notes.
- The label matching convention (snake_case of `widget-data-path` last segment) is an implicit contract between the UI schema and the document storage layer with no schema enforcement; a mismatch is silent data loss (file saved, never shown).
- The migration note for `event_type` indicates this feature was added after initial deployment; synthesis should flag that existing registry deployments may need this migration applied.
- Intake ingest never emits REMOVE; files dropped from a draft before ingest are silently excluded from the live set, which may surprise operators expecting a full audit trail.

## Links in the source

- [G2PSectionDocumentReconcileService](https://github.com/OpenG2P/registry-platform/blob/develop/core/openg2p-registry-core/src/openg2p_registry_core/services/g2p_section_document_reconcile_service.py)
- [OpenG2P/registry-platform/blob/develop/core/openg2p-registry-core/src/openg2p_registry_core/services/g2p_document_service.py](https://github.com/OpenG2P/registry-platform/blob/develop/core/openg2p-registry-core/src/openg2p_registry_core/services/g2p_document_service.py)
- [OpenG2P/registry-platform/blob/develop/core/openg2p-registry-core/src/openg2p_registry_core/services/g2p_register_change_request_service.py](https://github.com/OpenG2P/registry-platform/blob/develop/core/openg2p-registry-core/src/openg2p_registry_core/services/g2p_register_change_request_service.py)
- [OpenG2P/registry-platform/blob/develop/core/openg2p-registry-core/src/openg2p_registry_core/services/g2p_change_request_section_payload_service.py](https://github.com/OpenG2P/registry-platform/blob/develop/core/openg2p-registry-core/src/openg2p_registry_core/services/g2p_change_request_section_payload_service.py)
- [OpenG2P/registry-platform/blob/develop/core/openg2p-registry-core/src/openg2p_registry_core/services/change_request_payload_utils.py](https://github.com/OpenG2P/registry-platform/blob/develop/core/openg2p-registry-core/src/openg2p_registry_core/services/change_request_payload_utils.py)
- [OpenG2P/registry-platform/blob/develop/core/openg2p-registry-core/src/openg2p_registry_core/services/g2p_change_request_worker_service.py](https://github.com/OpenG2P/registry-platform/blob/develop/core/openg2p-registry-core/src/openg2p_registry_core/services/g2p_change_request_worker_service.py)
- [OpenG2P/registry-platform/blob/develop/core/openg2p-registry-core/src/openg2p_registry_core/services/intake_form_data_service.py](https://github.com/OpenG2P/registry-platform/blob/develop/core/openg2p-registry-core/src/openg2p_registry_core/services/intake_form_data_service.py)
- [OpenG2P/registry-platform/blob/develop/core/openg2p-registry-core/src/openg2p_registry_core/services/g2p_register_service.py](https://github.com/OpenG2P/registry-platform/blob/develop/core/openg2p-registry-core/src/openg2p_registry_core/services/g2p_register_service.py)
- [OpenG2P/registry-platform/blob/develop/core/openg2p-registry-core/src/openg2p_registry_core/services/g2p_register_hierarchical_service.py](https://github.com/OpenG2P/registry-platform/blob/develop/core/openg2p-registry-core/src/openg2p_registry_core/services/g2p_register_hierarchical_service.py)
