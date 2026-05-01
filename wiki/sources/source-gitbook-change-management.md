---
title: "Change Management — Social Registry Feature"
type: source
slug: source-gitbook-change-management
sources: [gitbook/products/registry/registry/social-registry/features/change-management.md]
related: []
tags: [registry, change-management, workflow, approval, audit-trail]
created: 2026-05-01
updated: 2026-05-01
confidence: medium
---

## Origin

GitBook page at `gitbook/products/registry/registry/social-registry/features/change-management.md`, part of the OpenG2P Social Registry product documentation; marked "Work in Progress".

## Summary

The Change Management module provides a structured approval workflow for modifications to Social Registry records. When a change is requested, the system creates a draft copy of the original record and tracks it through four states: DRAFT, PENDING_APPROVAL, APPROVED/PUBLISHED, and REJECTED. An approver reviews the change, supporting documents, and stated reason before approving or rejecting; approval triggers automatic overwrite of the original record with the draft. The module defines three roles (Data Entry User, Approver, System Administrator) and supports multiple entry-point channels — both Odoo-native and external API-based — for submitting change requests.

## Key claims

- Change requests begin in DRAFT state; the submitting user can edit the request, attach supporting documents, and provide a reason before submitting.
- On submission the status moves to PENDING_APPROVAL; the submitting user can no longer modify the request at this point.
- Approval (with or without comments) automatically publishes the draft record over the original record.
- Rejection closes the change request with no modification to the original; the user must create a new request if the change is still needed.
- The system maintains a complete audit trail of all changes and approvals.
- Entry channels are split into Odoo-based (Social Registry Admin UI, CSV/Excel Import, Agent Portal, ODK Import) and API-based (Self-Service Portal, External Systems, DCI-spec APIs).
- DCI (Data and Credential Interoperability) specification APIs are listed as one of the API-based channels for submitting change requests.
- System Administrators can view all change requests, manage user roles and permissions, and access audit logs.

## Terminology introduced

- **Change Request** — a record representing a proposed modification to an existing registry record, tracked through states until approved or rejected.
- **Draft Record** — a copy of the original registry record created by the system when a change request is initiated, used to stage proposed modifications.
- **DRAFT** — initial state of a change request; editable by the Data Entry User.
- **PENDING_APPROVAL** — state after submission; locked for editing, awaiting approver action.
- **APPROVED/PUBLISHED** — terminal state indicating the draft was accepted and the original record overwritten.
- **REJECTED** — terminal state indicating the approver declined the change; original record unchanged.
- **Data Entry User** — role with permission to view records, create and edit draft change requests, and submit them for approval.
- **Approver** — role with permission to review and approve or reject pending change requests.
- **DCI interfaces** — APIs exposed according to DCI (Data and Credential Interoperability) specifications, listed as an API-based channel for change requests.
- **Agent Portal** — a field-agent interface within Odoo for submitting change requests.
- **ODK Import** — mobile data collection integration (using ODK tooling) as a channel for generating change requests.

## Cross-references

- Social Registry (the module this Change Management feature belongs to)
- Odoo (platform hosting the Admin UI, Agent Portal, and import channels)
- DCI (Data and Credential Interoperability) specifications
- ODK (Open Data Kit) mobile data collection tooling
- Self-Service Portal (external web interface referencing the API channel)

## Notes for synthesis

- The page is explicitly marked "Work in Progress" and "DRAFT", so the feature description may be incomplete or subject to change; treat claims as medium confidence.
- The Miro board link (`https://miro.com/app/board/uXjVImzoRgY=`) presumably contains an architecture or workflow diagram but is external and not captured in the raw source.
- It is unclear whether "Approve with comments" is functionally distinct from "Approve" at the data level, or only a UI affordance; the source conflates them as both triggering automatic publishing.
- No technical details are provided about the draft table schema, notification mechanism, or how the overwrite transaction is handled — entity synthesis should flag these as gaps.
- The relationship between Change Management and the broader registry record data model is not described in this source.
