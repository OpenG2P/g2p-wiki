---
title: "Draft and Publish — Social Registry Feature"
type: source
slug: source-gitbook-draft-and-publish
sources: [gitbook/products/registry/registry/social-registry/features/draft-and-publish.md]
related: []
tags: [registry, social-registry, draft, publish, approval-workflow, access-control]
created: 2026-05-01
updated: 2026-05-01
confidence: medium
---

## Origin

GitBook page at `gitbook/products/registry/registry/social-registry/features/draft-and-publish.md`, part of the OpenG2P Social Registry product documentation; marked "Work in progress" and hidden in the source.

## Summary

The Draft and Publish feature provides a controlled, multi-stage workflow for creating and finalising registrant records in the Social Registry before they enter the main database. Users work in a private temporary workspace, submit completed drafts for approval, and only after an approver accepts the submission is the data written to the main `res.partner` table and assigned a unique ID. The feature includes state-machine transitions (Draft → Submitted → Approved/Rejected → Published), role-based access control separating creators from approvers, auto-save, notifications at each transition, and a full audit trail of changes with timestamps and user attribution. The low-level design specifies a transient draft model, a persistent draft metadata table, and the final `res.partner` destination model.

## Key claims

- Draft records are held in a transient (non-persistent) model that inherits from `res.partner`; they are not written to `res.partner` until publication.
- A separate Draft Metadata Table tracks `user_id`, `last_modified`, `status` (Draft / Submitted / Published), and a JSON `data` field holding serialised draft data.
- The state machine has five named states: Draft, Submitted, Approved, Rejected, Published.
- State transitions are: Draft → Submitted (submit), Draft → Removed (delete), Submitted → Approved (approve), Submitted → Rejected (reject), Rejected → Submitted (modify and resubmit), Approved → Published (publish).
- On publication, draft data is transferred to `res.partner`, a unique ID is generated, and the transient model record and metadata entry are archived.
- Only the creator can view and edit their own in-progress drafts; approvers can view submitted drafts; only users with the "Approver" role can approve or reject.
- Notifications are sent to approvers on submission and to the creator on approval/rejection/publication.
- An audit trail records all changes, approvals, and publishing actions with timestamps and user details.

## Terminology introduced

- **Draft** — a registrant record in progress, stored in a temporary workspace, not yet visible in the main system.
- **Transient Draft Model** — a non-persistent Odoo model that temporarily holds draft data, inheriting from `res.partner`.
- **Draft Metadata Table** — a persistent table tracking the status, ownership, and serialised content of each draft.
- **Approver** — a user role with rights to review, approve, or reject submitted drafts.
- **Published** — the terminal state in which approved draft data has been written to `res.partner` and assigned a unique ID.
- **res.partner** — the main Odoo model that stores finalised registrant records.
- **Registrant** — an extension of `res.partner` that adds Social Registry-specific fields.

## Cross-references

- Social Registry (the parent feature area containing Draft and Publish)
- OpenG2P Registry module (the broader registry product)
- Odoo `res.partner` model (external dependency, the canonical destination for published records)
- Miro board referenced for workflow diagram (external link, not archived in raw/)

## Notes for synthesis

- The source is explicitly marked "Work in progress" and hidden, meaning this feature may not be shipped or fully implemented; entity/concept pages should flag this as a planned or in-development capability rather than a production feature.
- The document references a Miro embed for the workflow diagram, which is not captured in the raw snapshot and may contain additional design detail not visible here.
- The JSON `data` field in the Draft Metadata Table suggests draft data is serialised at rest rather than stored as normalised rows — this is an architectural choice worth noting if a data-model entity page is produced.
- No API endpoints, CLI commands, or Helm/deployment details are present; this source is purely conceptual and design-level.
- The document does not clarify whether "unique ID" on publication is a system-generated sequence, a government-issued ID, or a MOSIP token — this ambiguity should be flagged if an entity page for Draft and Publish or Registrant is produced.
