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
  - staff-portal
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 982c02744ef0db3c50c31ebb1c2134d330bc0bfee41e3cdd6b2bbc6a0011fc3f
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/features/documents
---
## Origin

GitBook page at `gitbook/products/registry/registry/features/documents.md`, part of the OpenG2P Registry product documentation.

## Summary

This source documents how files are managed in the Registry staff portal. It draws a critical distinction between three file contexts: File fields (documents that belong to and become part of the live record), Supporting Documents (evidence attached to a change request but never promoted to the record), and the record photo (stored on the Individual Info header section, not in the documents section). Every edit to a live section — including file-only edits — goes through a pending change request; approving that request promotes File field values onto the live record while Supporting Documents remain on the request. Intake submissions use only File fields (no Supporting Documents), and files are written to the registry only when an approved submission is processed into live records. Files are stored once and referenced by id; preview links are short-lived and must be re-fetched from the UI.

## Key claims

- File fields, Supporting Documents, and "Attached Documents" in the UI are three distinct things — they are not the same list and are not interchangeable.
- Approving a change request writes the proposed **File fields** onto the live record; **Supporting Documents** stay on the request and are never copied to the live section.
- Rejecting a change request leaves live files unchanged; files on the request remain on the request.
- The record photo lives on Individual Info and is stored separately from the `individual_documents` section File fields.
- Every edit to a live section (including file-only changes) must go through a change request; only one pending request per record per section is allowed at a time.
- On intake, **Supporting Documents** slots are absent — only File fields appear.
- For intake, files reach the live registry only when an approved submission is **processed** into records; approval alone is not sufficient.
- Files are stored once and referenced by id; a file saved with label `national_id` populates the `national_id` field based on label matching.
- Preview links are short-lived; re-opening from the UI generates a new link.
- On a repeating (list) intake section, all rows in that section share the same file set at record creation — per-row file differentiation requires a subsequent change request.
- Templates, bulk import files, and register exports use the same file store but are not section File fields.
- Deleting a file from storage is permanent and removes it everywhere that id was used.

## Terminology introduced

- **File field** — a configured upload slot on a section that becomes part of the live record upon approval of a change request or processing of an intake.
- **Supporting Documents** — extra upload slots in the section editor (`cert1`, `cert2`, etc.) that attach evidence to a change request but are never promoted to the live record.
- **Attached Documents** — the UI column on a change request card or intake submission header; on a change request it shows Supporting Documents; on an intake submission it shows the section File fields.
- **Record photo** — a photo stored on the Individual Info header section, distinct from File fields in `individual_documents`.
- **Short-lived link** — a time-limited URL generated when a user clicks a file attachment; expires and must be re-fetched from the UI.
- **New & Old Values tab** — the change request detail tab that shows proposed (New) and current live (Old) File field values side by side.
- **Documents Required** — a section-level configuration flag that blocks save if the section's file list is empty as a whole (distinct from per-field required enforcement).
- **File widget** — the Section Builder configuration element that creates one upload slot on a section with label, required, accepted types, and max size settings.

## Cross-references

- Registry staff portal (the product this feature belongs to)
- Section Builder (configuration tool for defining File widgets and Supporting Document slots)
- Change Request system (all live-record edits flow through this)
- Intake Form (new record creation path; uses File fields only, no Supporting Documents)
- Individual Info header section (where the record photo is stored)
- Version History (registry feature for viewing past approved file states)
- IAM / permission system (controls who can approve or reject change requests)

## Notes for synthesis

- The distinction between File fields and Supporting Documents is subtle and explicitly flagged as the most important thing to remember; entity or concept pages covering the Registry document model should preserve this distinction prominently.
- The source uses `individual_documents` as a concrete example section name throughout — synthesis should treat this as an illustrative example, not a universal section name.
- The intake behaviour (files only written on processing, not on approval) is a non-obvious lifecycle detail that cross-layer flow pages should capture.
- The label-matching mechanism (a stored file's label must match the field label to appear in the right slot) is a potential source of operator confusion; worth noting in any entity page covering the Registry data model or configuration.
- The one-pending-request-per-section constraint is a noteworthy business rule that could affect workflow design and is not implied by the data model alone.
