---
title: "Registry API — Features Overview"
type: source
slug: source-gitbook-registry-api
sources: [gitbook/products/registry/registry/social-registry/features/registry-api.md]
related: []
tags: [registry, api, form-io, pbms, change-request, enrollment, registration, beneficiary]
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook page at `gitbook/products/registry/registry/social-registry/features/registry-api.md` in the OpenG2P documentation mirror.

## Summary

The Registry API is the central gateway for all external and internal interactions with the OpenG2P Registry. It defines three interaction modes — Registration, Program Enrollment, and Change Requests — all of which share the same approval workflow before data enters the authoritative Registry. The API is architecturally split into five layered components, each serving a distinct user or system category (internal core, partner systems, beneficiaries, agents, and staff). Form.io underpins all form management, enabling administrators to define and modify data collection forms without changing application code. Crucially, all form submissions of any type are stored internally as Change Requests (CRs), making the CR the universal unit of data ingestion into the Registry.

## Key claims

- The Registry API supports three interaction modes: Registration (new individual or household record), Program Enrollment (application linked to a specific PBMS program), and Change Requests (updates to existing records).
- All submissions — regardless of type — are recorded as Change Requests (CRs) and proceed through a validation and approval workflow before becoming authoritative data.
- Upon successful registration approval, the Registry assigns a unique Social ID (individual) or Household ID (household).
- PBMS does not store beneficiary demographic information; all beneficiary data is maintained centrally in the Registry, and PBMS interacts with the Registry to update application status and disbursement stages.
- Program enrollment forms are linked to their corresponding PBMS program via a unique program mnemonic.
- The Registry is referred to as the "Application Registry" in the context of storing program applications submitted through the enrollment flow.
- Change requests maintain full traceability — every change is logged and versioned for audit purposes.
- Four user categories interact with the Registry: Staff, Partners, Agents, and Beneficiaries. Agent portals support both offline and online connectivity; all other interfaces are online only.
- The Registry API is decomposed into five components: `openg2p-registry-core` (internal foundational service), `openg2p-registry-partner-api` (external systems such as PBMS, NID, PSP), `openg2p-registry-bene-portal-api` (citizen self-service), `openg2p-registry-agency-portal-api` (agent-assisted services), and `openg2p-registry-staff-portal-api` (operational management and approvals).
- Form.io is used to design, manage, and render all registry forms; form structure including fields, validation rules, and document requirements can be modified without altering application code.
- Staff authenticate via secure identity providers such as Keycloak or Single Sign-On; partner systems use API-based authentication and authorization.

## Terminology introduced

- **Social ID** — unique identifier assigned to an individual upon successful registration approval.
- **Household ID** — unique identifier assigned to a household upon successful registration approval.
- **Change Request (CR)** — the universal internal record type for any data submission to the Registry; registrations, enrollments, and update requests are all stored as CRs.
- **Application Registry** — informal name for the Registry module that stores program applications before PBMS processing.
- **Program mnemonic** — unique identifier used to link a program-specific form in the Registry to its corresponding program definition in PBMS.
- **openg2p-registry-core** — the foundational internal API component used by all other Registry API components.
- **openg2p-registry-partner-api** — API component for system-to-system data exchange with external partners.
- **openg2p-registry-bene-portal-api** — API component serving direct citizen interactions.
- **openg2p-registry-agency-portal-api** — API component for agent-assisted beneficiary services.
- **openg2p-registry-staff-portal-api** — API component for registry staff review, verification, and approval workflows.
- **Form.io** — the form management platform embedded in the Registry for configurable data collection form design.

## Cross-references

- Program Benefit Management System (PBMS) — bidirectionally integrated with the Registry; consumes beneficiary data and posts back status and payment stage updates.
- Beneficiary Portal — one of the front-end channels that retrieves and renders program forms from the Registry.
- Social Registry — the broader registry system of which this API feature is a component.
- National ID (NID) authorities — listed as a typical partner system integrating via the partner API.
- Payment service providers (PSP) — listed as typical partner systems consuming validated Registry data.
- Keycloak — referenced as an example identity provider used for staff authentication.

## Notes for synthesis

- The source does not provide actual API endpoint signatures, HTTP methods, or OpenAPI specifications — only logical descriptions of the five API components. Entity synthesis will need to pull endpoint details from repo sources.
- Three embedded Miro board diagrams illustrate data flow for Registration, Program Enrollment, and Change Request respectively; their content is not available in text form and represents a gap in this source.
- The design decision that all submissions (including fresh registrations and enrollments) are stored as CRs is architecturally significant and should be surfaced explicitly in any entity page for the Registry and in a concept page for Change Requests.
- The source conflates "Change Request" both as the specific interaction mode (beneficiary-initiated record update) and as the internal storage unit for all submission types; synthesis should clarify this dual usage.
