---
title: 'Registry Features: Documents'
type: source
slug: source-gitbook-products-registry-registry-features-documents
sources:
  - gitbook/products/registry/registry/features/documents.md
related: []
tags:
  - registry
  - documents
  - files
  - change-request
  - intake
  - upload
created: 2026-09-13T00:00:00.000Z
updated: 2026-09-13T00:00:00.000Z
confidence: high
source_hash: 61d3f60b8e58c057ed7406601ae3120fa6bd4eb7d43552aecba3f850ab8c37b8
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/features/documents
---
## Origin

GitBook page at `gitbook/products/registry/registry/features/documents.md`, part of the Registry product documentation under Features.

## Summary

This source documents how files are attached, stored, and reviewed within the OpenG2P registry. The core architectural distinction is between File fields (documents that become part of the live record after approval) and Supporting Documents (evidence attached to a change request that never migrates to the live record). Files are stored once in a shared object store and referenced by ID and label; both change request and intake submission paths upload files before saving the request payload. Short-lived pre-signed links govern file access. Intake submissions have no Supporting Documents concept — all uploaded files are section File fields. Approving a change request writes proposed File fields to the live section; approving an intake submission does not itself write files — processing into live records does.

## Key claims

- Every edit to a live section, including file-only edits, must go through a change request; there is no in-place file update.
- File fields, Supporting Documents, and the record photo are three distinct storage slots; they do not share a list and are not interchangeable.
- Supporting Documents on a change request are never copied to the live section on approval — only File fields are.
- The save flow uploads file bytes first, receives an ID per file from the server, then sends the IDs with labels in the change request or intake payload; file bytes are not embedded in the payload.
- Only one pending change request is allowed per record per section at a time.
- Intake forms do not expose Supporting Documents — only section File fields.
- Approving an intake submission does not write files to the registry; the submission must be processed into live records for files to land.
- On a repeating (list) section in intake, files apply to every row when the record is created; per-row differentiation requires post-creation change requests.
- File access uses short-lived links generated from the stored file ID; expired links must be re-opened from the UI.
- Deleting a file from storage is permanent and removes it everywhere that file ID was referenced.
- The label saved with a file at upload time must match the field label in Configuration; a mismatch causes the file to appear in the wrong field.
- Templates, bulk import files, and register exports share the same file store but are not section File fields.
- The same stored file cannot be attached to two sections of the same record.
- Version History renders section File fields read-only, exactly as they appeared on each historical change request or intake submission.

## Terminology introduced

- **File field** — a configured upload slot within a section panel whose value becomes part of the live record after change request approval.
- **Supporting Documents** — extra upload slots in the section editor (e.g., `cert1`, `cert2`) whose files are attached as evidence on the change request and never written to the live section.
- **Attached Documents** — the column or header item on a change request or intake submission; on a change request it equals Supporting Documents; on an intake submission it equals the section File list.
- **Record photo** — the profile image stored on the Individual Info header section, distinct from File fields in `individual_documents`.
- **New & Old Values tab** — the change request view that shows proposed (New) versus current live (Old) File field values side by side.
- **Documents Required** — a section-level configuration toggle that blocks saving the section if the section file list is entirely empty.
- **Section Builder** — the configuration interface where file widget properties (label, required, accepted types, max size) are set per field.

## Cross-references

- Registry change request workflow (approval, rejection, pending-request constraint)
- Registry intake form submission flow
- Registry section configuration (Section Builder, section schema)
- Registry version history
- OpenG2P object/file storage backend (shared store referenced by ID)
- Individual Info header section (record photo)
- Registry partner ingestion channel (partner-created change requests reach same review screen)

## Notes for synthesis

- The source is staff-facing UX documentation, not an API or schema spec; it describes observed UI behaviour rather than internal implementation. Confidence in the upload-then-save two-step and the label-matching mechanism is high from the prose, but the underlying storage service (S3, MinIO, etc.) is not identified — the entity synthesis pass should check repo sources for the storage backend.
- The "same stored file cannot be attached to two sections of one record" limit is stated as a fact with no explanation of the enforcement mechanism; synthesis should flag this as worth verifying against the backend.
- The distinction between "Approve" writing files versus "Process" writing files (for intake submissions) is a non-obvious two-step that may surprise implementers; worth surfacing explicitly in entity and concept pages covering intake.
- No mention of virus scanning, encryption at rest, or access-control beyond short-lived links; security posture of file storage is a gap for the research queue.
