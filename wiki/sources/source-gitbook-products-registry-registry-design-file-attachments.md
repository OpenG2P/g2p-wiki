---
title: 'Registry Design: File Attachments'
type: source
slug: source-gitbook-products-registry-registry-design-file-attachments
sources:
  - gitbook/products/registry/registry/design/file-attachments.md
related: []
tags:
  - registry
  - file-attachments
  - object-storage
  - documents
  - minio
  - change-request
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 330ff6a0c5c6fcd2871d0b51477c344ca76557318f5d4fcdf81e900455131db6
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/file-attachments
---
## Origin

GitBook page at `gitbook/products/registry/registry/design/file-attachments.md`, part of the OpenG2P Registry design documentation.

## Summary

The file attachments design describes how supporting documents (identity proofs, certificates, photos, and bulk import files) are stored and referenced within the OpenG2P Registry. Binary content lives in an object store (MinIO by default, swappable via the `DocumentHandler` abstraction); PostgreSQL holds a central catalog table (`g2p_registry_documents`) plus thin junction tables that bind each document to a change request, intake submission, or live register section. Upload and attachment are intentionally decoupled: clients upload first, receive a `document_id`, then include that id in a change-request or intake payload. Pending attachments only become live register documents when the associated change request or intake submission is approved. Access to stored objects is always through short-lived presigned URLs; callers never receive long-lived storage credentials.

## Key claims

- Every uploaded object has exactly one row in `g2p_registry_documents` (the central catalog); all other tables reference only `document_id`.
- Four logical buckets exist (`documents`, `templates`, `data_import_files`, `default`), each mapping 1:1 to a physical object-store bucket with bucket-specific validation profiles.
- Object identity uses two separate identifiers: `document_store_id` (opaque hex UUID, used as the object key in the storage backend) and `document_id` (PostgreSQL catalog PK, used in all API payloads and junction tables).
- Four junction tables bind documents to business entities: `g2p_change_request_documents`, `g2p_intake_section_documents`, `g2p_register_section_documents` (live approved set), and `g2p_register_document_history` (audit of each promotion event).
- Every junction row requires a `label` field; this lets the UI render named document slots without relying on filenames.
- Documents are only promoted to live register records (`g2p_register_section_documents`) upon approval of a change request or intake submission; the promotion also writes a history row.
- Delete is a hard cascade: object store removal, then junction/history rows, then catalog row — treated as irreversible.
- The Staff Portal API exposes six document endpoints under `/documents`, all POST-shaped and gated by IAM permissions.
- Upload validation (MIME type, extension, size) is applied before the object is stored; validation rules are bucket-specific and configurable via settings.
- The `DocumentHandler` abstraction allows swapping the storage backend; MinIO is the default, selected via `document_storage_backend` configuration.
- For intake drafts, `documents = null` leaves attachments unchanged, `[]` clears them, and a non-empty list is treated as the desired full set (diffed by `document_id`).
- Presigned GET URLs default to one-hour expiry.
- Physical bucket names are not configurable — they always equal the `DocumentBucket` enum values.

## Terminology introduced

- **`g2p_registry_documents`** — the central catalog table; single source of truth for every uploaded object.
- **`document_store_id`** — opaque hex UUID used as the object key inside the storage backend.
- **`document_id`** — PostgreSQL catalog primary key (UUID string) used in all junction tables and API payloads.
- **`DocumentBucket`** — enum defining the four logical/physical buckets: `documents`, `templates`, `data_import_files`, `default`.
- **`DocumentHandler`** — abstract storage interface (`upload`, `download`, `delete`, `get_url`) enabling backend substitution.
- **`G2PDocumentService`** — single service entry point for catalog CRUD, junction queries, and object-store operations.
- **`DocumentData`** — API response shape that enriches a catalog row with optional `presigned_url`, `section_id`, and `label`.
- **`DocumentAttachment`** — wire shape sent by clients when attaching a document to a change request or intake section (`{ document_id, label }`).
- **Presigned URL** — short-lived signed GET URL (default 1 hour) issued instead of raw storage credentials.
- **Promote on approval** — the step that moves pending junction attachments into live `g2p_register_section_documents` rows upon CR or intake approval.
- **`docs` widget / `file` widget** — schema-driven Staff Portal UI components that handle multi-slot and single-slot document collection respectively.

## Cross-references

- Change management / change request system (the approval gate through which all document promotions flow)
- Intake form subsystem (intake submissions carry their own document junction table)
- Staff Portal API (exposes the `/documents` endpoint group)
- MinIO (default object storage backend)
- Registry live register records (`g2p_register_section_documents`)
- Partner / ingest paths (can attach documents via change-request and intake APIs)
- IAM / permission system (gates document endpoints via `register:view`, `changeRequest:view`, `intakeSubmission:view`)

## Notes for synthesis

- The data model section in the source enumerates catalog columns explicitly; entity synthesis should characterise the catalog's role (single catalog + four junction tables) and point at this source rather than reproducing the column list.
- The source is silent on how long presigned URLs survive for the `templates` and `data_import_files` buckets — the one-hour default is stated only for reads generally.
- The delete endpoint is described as hard-cascade and irreversible, with no soft-delete or recycle-bin behaviour mentioned; this may be a gap worth flagging in operator documentation.
- Target record selection logic for change-request promotion (preferring `internal_record_id` values from the change payload, falling back to the CR's subject) is a non-obvious business rule worth capturing in the change-management entity page.
