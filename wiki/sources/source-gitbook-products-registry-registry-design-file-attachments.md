---
title: 'Registry Design: File Attachments / Document Storage'
type: source
slug: source-gitbook-products-registry-registry-design-file-attachments
sources:
  - gitbook/products/registry/registry/design/file-attachments.md
related: []
tags:
  - registry
  - documents
  - s3
  - storage
  - design
created: 2026-09-13T00:00:00.000Z
updated: 2026-09-13T00:00:00.000Z
confidence: high
source_hash: 89a670a48f388854fbecc397c303ea67eb18e014ab8dc3ad54d0086b77be4eb0
source_urls:
  - https://docs.openg2p.org/products/registry/registry/design/file-attachments
---
## Origin

GitBook page at `gitbook/products/registry/registry/design/file-attachments.md`, documenting the document storage design for the OpenG2P Registry platform.

## Summary

Binary files (identity proofs, certificates, photos, templates, import payloads) are stored in S3; PostgreSQL holds one catalog row per object in `g2p_registry_documents`. Application code never touches S3 directly — it goes through `DocumentHandler` obtained via `get_document_handler()`. Upload and attachment are deliberately separated: `POST /documents/upload_documents` returns a `document_id`, and downstream APIs (change requests, intake forms, live records) send only that id, never bytes. Five fixed logical buckets map 1:1 to S3 buckets (`documents`, `default`, `templates`, `data_import_files`, `export-files`), each with its own validation profile. Reads are served via short-lived presigned GET URLs (default one hour), keeping write credentials off download links. Delete is a hard cascade: S3 object, all junction and history rows, then the catalog row.

## Key claims

- S3 object key (`document_store_id`) is an opaque hex UUID; the catalog primary key (`document_id`) is the identifier used on all API payloads and junction tables.
- `DocumentBucket` enum values are the S3 bucket names; they are not runtime-configurable.
- Upload validation (MIME type, extension, byte size) runs before the object is stored; profiles live in [`file_validation_profiles.py`](https://github.com/OpenG2P/registry-platform/blob/develop/core/openg2p-registry-core/src/openg2p_registry_core/helpers/file_validation_profiles.py).
- `data_import_files` bucket has no upload-time validation profile — the import pipeline owns format checking.
- `export-files` bucket is written by the export worker, not by the upload endpoint.
- The catalog table (`g2p_registry_documents`) does not store a display label; labels live on junction and history rows.
- An optional read-only S3 credential can sign presigned GET URLs so write keys are not exposed on downloads.
- `delete_documents` is treated as irreversible: it hard-cascades across S3 and all PostgreSQL junctions before removing the catalog row.
- Record images use the same upload path, then set `record_image_document_id` on the register payload; live record APIs batch-resolve those ids to presigned URLs.
- Separate image validation profiles (MIME, pixel bounds, byte limits) exist for register icons and dashboard imagery and are distinct from the `documents` bucket profile.
- Configuration is via env prefix `registry_core_`; per-MIME byte caps are expressed as a JSON map.

## Terminology introduced

- **DocumentHandler** — abstraction layer between registry application code and the S3 backend; provides `upload`, `download`, `delete`, `get_url`.
- **document_store_id** — the S3 object key; opaque hex UUID; unique in the catalog.
- **document_id** — PostgreSQL catalog primary key; used on all junctions and API payloads.
- **DocumentBucket** — enum defining the five logical buckets; values equal the actual S3 bucket names.
- **Presigned GET URL** — short-lived (default 1 hour) URL returned on upload and read responses; callers never receive long-lived S3 credentials.
- **Catalog-centric** — design principle: every stored object has exactly one row in `g2p_registry_documents`; no other table duplicates file metadata.
- **Upload is not attach** — design principle: the upload endpoint returns a catalog id; binding that id to a change request, intake form, or live record is a separate step.

## Cross-references

- Registry Staff API (`/documents/*` controller group)
- `G2PDocumentController` (Staff API controller)
- `G2PDocumentService` (core service: catalog CRUD, junction queries, S3 delegation)
- `DocumentHandler` / `get_document_handler()` factory (registry-core helper)
- `g2p_registry_documents` PostgreSQL catalog table
- Change request subsystem (attaches `document_id` values to change request headers)
- Intake form subsystem (attaches `document_id` values to intake submissions)
- Register records (store `record_image_document_id` resolved at read time)
- S3-compatible object storage (external dependency)
- [`file_validation_profiles.py`](https://github.com/OpenG2P/registry-platform/blob/develop/core/openg2p-registry-core/src/openg2p_registry_core/helpers/file_validation_profiles.py) (bucket validation profiles)

## Notes for synthesis

- The page describes the upload/attach separation as a deliberate design principle but does not explain the rationale beyond implied safety (bytes never travel on secondary APIs). The entity synthesis pass should flag this as worth capturing in the entity's Rationale section.
- The `export-files` bucket is written by an export worker, not by the upload endpoint — the export worker is not described in this source; its relationship to the document service is a gap.
- "Document attachments" and "Documents" are mentioned as separate concepts (the former for how catalog ids are bound to sections; the latter for staff usage), but the linked pages are not present in this source. The synthesis pass should look for those sibling design pages.
- The source includes a column-level description of `g2p_registry_documents` — the entity page should characterise the table's role and point at the migration file rather than reproducing these columns.

## Links in the source

- [DocumentHandler](https://github.com/OpenG2P/registry-platform/blob/develop/core/openg2p-registry-core/src/openg2p_registry_core/helpers/document/document_handlers.py)
- [get_document_handler()](https://github.com/OpenG2P/registry-platform/blob/develop/core/openg2p-registry-core/src/openg2p_registry_core/helpers/document/document_factory.py)
- [G2PDocumentController](https://github.com/OpenG2P/registry-platform/blob/develop/apis/openg2p-registry-staff-api/src/openg2p_registry_staff_api/controllers/g2p_document_controller.py)
- [G2PDocumentService](https://github.com/OpenG2P/registry-platform/blob/develop/core/openg2p-registry-core/src/openg2p_registry_core/services/g2p_document_service.py)
- [DocumentBucket](https://github.com/OpenG2P/registry-platform/blob/develop/core/openg2p-registry-core/src/openg2p_registry_core/models/enum.py)
