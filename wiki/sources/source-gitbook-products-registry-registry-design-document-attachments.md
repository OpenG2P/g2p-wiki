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
created: 2026-09-13T00:00:00.000Z
updated: 2026-09-13T00:00:00.000Z
confidence: high
source_hash: 777aa645267d6af54803afa6f53295781e7c6c42dbfae8ca135cf5454abdd02e
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/document-attachments
---
## Origin

GitBook page at `gitbook/products/registry/registry/design/document-attachments.md`, part of the OpenG2P Registry design documentation.

## Summary

This page describes the full lifecycle of document attachments in the Registry: how uploaded S3 files (referenced by catalog id) are bound to change requests, intake submissions, and live register records. Files are always uploaded first to a central catalog (`g2p_registry_documents`), then attached via junction tables to one of four surfaces: CR header, CR nested payload, intake section, or live section. The page defines the wire format for attachment references, the exact reconcile semantics at CR approval and intake ingest, and the invariants that govern when live section documents are mutated. A separate document history table (`g2p_register_document_history`) tracks only link ADD/REMOVE events, not field snapshots.

## Key claims

- Uploaded files live in S3 and are referenced by `document_id` (catalog primary key); upload and attach are always two separate API calls.
- Four binding surfaces exist: CR supporting/header (`g2p_change_request_documents`), CR nested section set (JSON inside `g2p_register_change_request_payloads`), intake section set (`g2p_intake_section_documents`), and live section set (`g2p_register_section_documents`).
- The attachment wire object carries only `document_id` and `label`; `section_id` comes from the CR/intake/live section context, not from the client payload.
- Live PK on `g2p_register_section_documents` is `(internal_record_id, document_id)` — the same catalog id cannot be linked to two sections of one record.
- Nested CR documents semantics at approval: omitted/null = leave live unchanged; `[]` = unlink all; list = make live exactly that set (reconciled via advisory lock).
- Header CR files (`g2p_change_request_documents`) are never copied to live section documents on approval.
- Intake section documents are per-section (shared across all rows in a section); CR nested documents are per payload row (each row can have its own file set).
- Reject and pending CR operations do not mutate live section files.
- Catalog delete removes S3 object plus all junction rows without emitting REMOVE history events.
- `section_ui_schema` file widgets define slots; `widget-data-path` is not an ORM column and is stripped before the change payload is stored.
- `documents_required` on `g2p_register_sections` blocks submission of an empty document list for that section.
- Intake ingest copies section documents to each live row created from that section; it never emits REMOVE events.
- Document history records link changes only (ADD/REMOVE at CR reconcile or intake ingest), not uploads or header attachments.

## Terminology introduced

- **Catalog** — the central `g2p_registry_documents` table; every uploaded file has exactly one catalog row.
- **Header documents** — top-level CR evidence files (`g2p_change_request_documents`); not section-scoped, never become live section docs.
- **Nested documents** — per-payload-row document list embedded in `g2p_register_change_request_payloads`; the only CR path onto live section docs.
- **Intake section documents** — per-section (not per-row) file list stored in `g2p_intake_section_documents` during draft/submitted lifecycle.
- **Live section documents** — current authoritative links in `g2p_register_section_documents`.
- **Document history** — `g2p_register_document_history`; ADD/REMOVE audit of live link changes, distinct from field-snapshot register history.
- **Reconcile** — the exact-set diff applied at CR approval by `G2PSectionDocumentReconcileService`; uses advisory lock on `(internal_record_id, section_id)`.
- **Record image** — `record_image_document_id` column on the register row; a profile-picture binding, not a section junction.
- **section-supporting-documents** — schema key for the CR header document list, not a live section slot.
- **document-only section** — a section whose `section_ui_schema` contains only file widgets, requiring an explicit document list on ADD/UPDATE.

## Cross-references

- Registry Platform (openg2p-registry-platform / openg2p-registry-core) — source of all service implementations listed
- Change Request service — CR create, validate, approve flows
- Intake Form service — draft save, finalize, ingest flows
- Approval Workflow Engine (AWE) — CR constructors receive domain fields only (nested documents stripped before AWE sees payload)
- S3 / object storage — backing store for catalog files
- Staff Portal — UI channel for CR section saves
- Partner API / Celery worker — programmatic CR creation channel

## Notes for synthesis

- The constraint that one catalog id cannot link to two sections of the same live record is enforced by PK design, not by application logic — worth flagging in any entity page covering the data model.
- The migration SQL block (adding `event_type`, the NOT NULL default, and the `(internal_record_id, section_id)` index) indicates this feature was added after initial schema creation; existing deployments require manual migration since `create_all()` does not alter existing tables.
- The behavioral asymmetry between intake (no REMOVE events, no unlinking of pre-existing live docs) and CR approval (full reconcile with REMOVE events) is a significant semantic distinction that synthesis passes covering data integrity or audit trails should capture.
- The "as-of" read for approved CR detail reconstructs the old document set from history events before `approved_at`, grouping same-CR events to avoid label-change gaps — this is non-obvious read-time logic worth noting in any entity page.
