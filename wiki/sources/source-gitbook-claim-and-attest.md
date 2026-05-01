---
title: "Claim and Attest — OpenG2P Social Registry Feature"
type: source
slug: source-gitbook-claim-and-attest
sources: [gitbook/products/registry/registry/social-registry/features/claim-and-attest.md]
related: []
tags: [social-registry, claim, attest, data-quality, governance]
created: 2026-05-01
updated: 2026-05-01
confidence: medium
---

## Origin

GitBook page at `gitbook/products/registry/registry/social-registry/features/claim-and-attest.md`, part of the OpenG2P Social Registry product documentation (marked "Work in progress / hidden").

## Summary

Claim and Attest is a module within the OpenG2P Social Registry that lets individuals or field agents raise structured requests to correct or augment registry data (claims), which then pass through a formal verification and attestation workflow before the registry is updated. The lifecycle progresses through Draft, Submitted, Under Review, Approved, Rejected, Expired, and Revoked states. Attestors assign trust levels (Low / Medium / High, or configurable labels) to validated claims. The module supports evidence attachments, time-bound claim expiry with re-attestation, an optional appeals workflow, revocation tracking, and role-based access control across Claimant, Attestor, Administrator, and optional Verifier roles. Approved claims trigger updates to the core Social Registry models (`individual`, `household`, etc.) through configured field mappings; rejections and revocations are non-destructive and are preserved for audit.

## Key claims

- Claims are requests to change or add registry data; they require attestation by an authorised official before the registry is updated.
- The claim lifecycle has seven stages: Draft → Submitted → Under Review → Approved → Rejected → Expired → Revoked.
- Trust levels are qualitative labels (e.g., "Community Verified", "Digitally Verified") assigned post-attestation; they are not numerical scores.
- Claim types are configurable per registry entity (individual, household, etc.) and can mandate or make optional evidence attachments.
- Claims can carry expiry durations (e.g., 180 days); expired claims require re-attestation and can trigger automatic alerts or re-assignment.
- Revoked claims are stored in a separate revocation registry with the reason and actor logged; revocation is non-destructive to the underlying registry data.
- An appeals workflow is optional and can be enabled per deployment, allowing claimants to challenge rejections or revocations through a secondary review.
- Approved claims trigger writes to Social Registry models (`individual`, `household`) through configured mappings that link claim data, attestation metadata, and attached documents.
- Audit logs are maintained for every claim and each state transition.
- Role-based access is enforced: claimants see only their own claims; attestors manage assigned claims; admins control configuration (claim types, expiry, trust levels, revocation rules).

## Terminology introduced

- **Claim** — a request raised by a user to change or add to the registry data.
- **Attestation** — the official validation of a claim by an authorised attestor.
- **Evidence** — supporting documents or attachments uploaded with a claim.
- **Trust level** — a qualitative label assigned to a claim after attestation, reflecting the reliability of the underlying data.
- **Re-attestation** — revalidation of data after a claim's trust/validity window has expired.
- **Revocation** — retraction or invalidation of a previously approved claim, logged in a separate revocation registry.
- **Appeals** — a mechanism for claimants to challenge a rejected or revoked claim through a secondary review process.
- **Claimant** — the person who initiates the claim (individual, household member, or enumerator acting on their behalf).
- **Attestor** — the official who reviews, validates, and approves or rejects a claim.
- **Verifier** — an optional system or external body that checks evidence or provides external validation.

## Cross-references

- Social Registry (the registry whose data is updated by approved claims)
- Individual and Household registry models (the target data entities updated by approved claims)
- OpenG2P Social Registry features (broader feature set of which Claim and Attest is one module)

## Notes for synthesis

- The document is explicitly marked "Work in progress / hidden" — completeness and stability of the described feature are uncertain; confidence set to medium.
- No API endpoints, UI screens, database schema, or code references are provided; the description is purely functional/conceptual.
- It is unclear whether the Claim and Attest module is already shipped, partially implemented, or only designed; synthesis passes touching the Social Registry entity should flag this uncertainty.
- The "Verifier" role is described as optional with no further elaboration — the integration mechanism with external validation bodies is unspecified.
- Trust levels are stated to be label-based (not numerical), but the document does not describe how trust levels propagate to downstream eligibility or program enrolment decisions — a gap worth investigating.
