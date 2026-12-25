---
title: 'Consent Collection: Scenarios and Mechanics'
type: source
slug: source-gitbook-consent-management-design-consent-collection
sources:
  - gitbook/consent-management/design/consent-collection.md
related: []
tags:
  - consent-management
  - consent-collection
  - partner-portal
  - national-id
  - openagristack
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 4875fbd9deee5e18e1c3caebee4bf301e54ce45892f71d5bf41193d6dcbd02fb
source_urls:
  - https://docs.openg2p.org/platform/platform-services/consent-management/design/consent-collection
---
## Origin

GitBook documentation page at `gitbook/consent-management/design/consent-collection.md`, part of the OpenG2P Consent Management design section.

## Summary

This source describes how a partner (e.g. a bank) seeks a subject's (e.g. a farmer's) consent to access their registry data, and how the subject gives it, with the Consent Manager (CM) acting as the evidence-holder rather than the partner. It covers four consent scenarios — assisted operator-confirmed (built), in-person with a form (built), in-person digital (not planned), and self-service (planned for OAS 1.1.0) — each anchored by a national-ID login that the CM verifies. The page details the assurance model (how agreement was recorded), the technical flow for national-ID authentication via eSignet, the identifier and demographics handling logic, and the partner's downloadable consent record (a ZIP with a CM-signed statement tying the receipt to uploaded evidence). A subject recourse mechanism (revoke or dispute in their own app) is planned for OAS 1.1.0.

## Key claims

- The subject's confirmation always happens at the CM or through a channel the CM verifies; the partner cannot assert it unilaterally.
- National-ID login (e.g. via eSignet) is the only valid subject-identity proof; phone numbers, signatures, or the partner's word alone are not sufficient.
- **Scenario 0 (Assisted, operator-confirmed):** partner user raises the request, subject logs in with national ID and ticks a CM-generated statement, partner uploads a signed form (kept but not checked), consent activates immediately with no approver. Weakest proof; the subject can dispute or revoke in their app (OAS 1.1.0).
- **Scenario 1 (In person, with a form):** same flow plus a Consent Approver who checks the uploaded form against the subject and request before the consent activates.
- **Scenario 2 (In person, digital):** not planned; replaced by scenario 3 (self-service).
- **Scenario 3 (Self-service):** subject logs in and approves from their own portal/app; planned for OAS 1.1.0.
- The consent's **assurance** field records the confirmation method (`assisted_confirmation`, `signed_form`, etc.), the national-ID authentication details, the partner user, the statement text and its SHA-256, and evidence document hashes.
- The partner's consent record is a downloadable ZIP: `consent-receipt.json` (CM-issued, unchanged), uploaded evidence files, `consent-record.jws` (CM-signed statement tying receipt + evidence SHA-256s + authentication details), human-readable equivalents, and `cm-jwks.json`. Verifiable offline against the CM's public JWKS.
- Identifiers are deciding; demographics are never compared automatically and never block a consent (names differ across national ID, registry, and paper due to transliteration/spelling).
- Other subject identifiers (e.g. Farmer ID) are carried as entered by the partner; the registry enforces subject-scoping at data retrieval, so a wrong identifier returns no data rather than another person's.
- National-ID authentication uses OIDC authorization code with PKCE; the `state` is claimed atomically (replay protection); the `individual_id` claim from eSignet userinfo must match the request's subject ID.
- A partner policy field `allow_assisted_confirmation` (default on for new policies) controls whether scenario 0 is available; install-level Helm settings control validity duration and login max-age.
- The subject recourse flow (OAS 1.1.0): subject sees all consents in their app, can revoke or mark as disputed ("I did not give this consent"); CM console shows disputed consents to partner managers who can withdraw assisted-confirmation permission or disable the partner.

## Terminology introduced

- **Seeking** — the partner's act of asking for consent (raising a consent request in the Partner Consent Portal).
- **Giving** — the subject's act of confirming consent through the CM.
- **Assurance** — the field on a consent recording how confirmation was obtained: method, authentication details, evidence, statement hash.
- **Assisted, operator-confirmed (Scenario 0)** — consent given by subject tick in the Partner Consent Portal plus uploaded signed form; no approver; weakest proof level.
- **Consent Approver** — CM user role (`CONSENT_MANAGER_APPROVER`) who reviews uploaded forms before activating scenario 1 consents.
- **Consent record** — partner's offline-verifiable ZIP package containing the CM-issued receipt, evidence documents, and a CM-signed statement (`consent-record.jws`).
- **Subject's recourse** — the subject's ability (OAS 1.1.0) to view, revoke, or dispute consents in their own app.
- **Disputed consent** — a consent flagged by the subject as not given; revoked immediately and shown in the CM console with the partner user who raised it.
- **`allow_assisted_confirmation`** — partner policy flag enabling scenario 0 for a given partner.
- **OpenAgriStack (OAS)** — the versioning umbrella under which certain CM features are roadmapped (e.g. OAS 1.1.0 for subject recourse and self-service).

## Cross-references

- Consent Manager (CM)
- Partner Consent Portal
- Partner Management (partner onboarding, policy)
- eSignet (national-ID authentication via OIDC)
- OpenAgriStack / OAS roadmap (1.1.0, 1.3.0)
- Consent Management verification and enforcement page
- Registry integration (subject enforcement at data retrieval)
- Composite (Exchange-level consent token passing to downstream registries)
- Beneficiary API (`/my/*` origination and subject consent endpoints)

## Notes for synthesis

- Scenario 2 (in-person digital) is explicitly marked "not planned" and replaced by scenario 3; any entity page on the CM should reflect that only scenarios 0, 1, and 3 are live or planned, not 2.
- The assurance model (what gets recorded on each consent) is detailed here but not in other consent-management source pages reviewed; synthesis of the CM entity page should draw the assurance field description from this source.
- The subject recourse flow is marked as OAS 1.1.0 (not built yet as of this source); entity pages should note this as planned, not current.
- Carrying assurance in consent tokens so departments could enforce a minimum assurance level is on the OAS 1.3.0 roadmap; worth flagging as a known gap.
- The statement shown to the subject is generated by the CM and cannot be altered by the partner; the CM enforces that what is confirmed matches what was shown (SHA-256 check). This is a non-obvious security invariant worth surfacing in an entity page.
