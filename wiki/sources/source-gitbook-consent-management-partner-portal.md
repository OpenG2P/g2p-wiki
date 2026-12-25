---
title: Partner Consent Portal
type: source
slug: source-gitbook-consent-management-partner-portal
sources:
  - gitbook/consent-management/partner-portal.md
related: []
tags:
  - consent-management
  - partner-portal
  - gitbook
  - exchange
  - openagristack
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: b76bc17d23d99fb4b55456471cbb58bacbc16265fbffef90a25bac9d24b58c2f
source_urls:
  - https://docs.openg2p.org/platform/platform-services/consent-management/partner-portal
---
## Origin

GitBook page at `gitbook/consent-management/partner-portal.md` in the OpenG2P documentation repo, describing the Partner Consent Portal web application.

## Summary

The Partner Consent Portal is a web application deployed at `https://partner-consent-portal.<baseDomain>` where partner staff (e.g. bank branch employees) collect, track, and download proof of subject consents on behalf of their organisation. It fronts the Consent Manager's Partner Consent Portal API and is the primary consent-collection channel for partners that do not build their own consent screens. Consent collection follows a four-step flow: staff raise a request, the subject authenticates with their national ID and signs a paper form, a Consent Approver reviews in the CM console, and the partner downloads the receipt and consent record after approval. At an Exchange-role CM the portal operates by consent template rather than raw scope policies; at a department-role CM the portal is off by default and requires explicit activation including enabling national-ID login. Partner staff sign in through a dedicated Keycloak realm (`partner`) with roles `PARTNER_OPERATOR` and `PARTNER_ADMIN`, and each user carries a `partner_id` attribute linking them to their organisation.

## Key claims

- The portal is a front end over the Consent Manager's Partner Consent Portal API; it does not expose a separate backend.
- Two consent-collection scenarios exist: **Scenario 1** (signed form + staff submission + Consent Approver check) and **Scenario 0** (assisted, operator-confirmed — subject ticks an on-screen statement and consent becomes active immediately with no staff form review).
- Consents collected by the partner directly (partner-signed, submitted via `consent_jws`) are stored in the CM but are **not listed** in the portal's Consents tab; they appear only in the CM console's Access Log.
- At an Exchange CM, every consent request must name a consent template; a request naming registries and scopes without a template returns `400`, and a template not offered to the partner returns `422 template_not_offered`.
- At an Exchange, the Composite presents a consent for any use case with the same purpose; the partner need not keep the consent ID — the Exchange CM can find the most recent active consent by lookup (caller-terms mode).
- If the Exchange's template source is unreachable, no request can be raised or approved (`503`, fail closed).
- Purposes and subject ID types are sourced from the country's Master Data datasets (`CONSENT_PURPOSE`, `SUBJECT_ID_TYPE`); if the list is unavailable, free text is accepted and Master Data never blocks a request.
- At a department CM, enabling the portal also requires enabling national-ID login (`partnerPortal.subjectAuth.enabled`), which depends on eSignet being present; without it, consents are recorded without subject identity verification.
- Partner users are created manually in the Keycloak `partner` realm with the `partner_id` attribute; there is no self-service registration flow.
- The portal's **Consent templates** tab is read-only and informational; at a non-Exchange install it becomes **Data access**, showing scope policies per registry from Partner Management.

## Terminology introduced

- **Partner Consent Portal** — the web app at `https://partner-consent-portal.<baseDomain>` where partner staff collect consent.
- **Consent Approver** — the CM console role that reviews and approves or rejects consent requests raised through the portal.
- **Scenario 0 (assisted, operator-confirmed)** — consent collection where the subject confirms on-screen and consent becomes active immediately, without a separate approval step.
- **Scenario 1** — consent collection via signed paper form, requiring Consent Approver review before activation.
- **Consent template** — at an Exchange CM, a named artefact carrying a code, title, purpose, per-registry scopes (required and optional), subject ID type limits, and longest validity; consent requests must reference a template.
- **Template source** — the upstream system the Exchange CM reads consent templates from (e.g. the Composite at OAS).
- **Caller-terms mode (consent by lookup)** — Exchange CM behaviour where, if a request carries no consent ID, the CM finds the partner's most recent active consent for the subject and purpose.
- **`partner_id` attribute** — Keycloak user attribute linking a portal user to their partner organisation.
- **`CONSENT_PURPOSE` / `SUBJECT_ID_TYPE`** — Master Data dataset codes for the allowed purposes and subject ID types surfaced in the portal's request form.
- **Consent record** — the partner's downloadable copy of an approved consent, distinct from the receipt.

## Cross-references

- Consent Manager (the backend service this portal fronts)
- Partner Consent Portal API (the API reference at `api/README.md#partner-consent-portal-endpoints`)
- Consent collection design page (`design/consent-collection.md`) — national-ID authentication, scenarios, partner's copy of a consent
- Exchange consent tokens design (`design/exchange-consent-tokens.md`) — exchange role
- Verification and enforcement design (`design/verification-and-enforcement.md`) — caller-terms mode
- Partner Management — policies, keys, and scope configurations referenced by the portal
- OpenAgriStack (OAS) — the Composite as template source, OAS-specific deployment guidance
- Keycloak — identity provider for partner staff authentication (realm `partner`)
- eSignet — required for national-ID subject authentication in non-Exchange deployments
- Master Data — country-level datasets for purposes and subject ID types
- Deployment guide (`deployment/README.md`) — Master Data dataset configuration, portal setup steps

## Notes for synthesis

- The distinction between Scenario 0 and Scenario 1 is significant for the consent lifecycle entity: Scenario 0 bypasses the Approver step and activates consent immediately, which is a meaningful state-machine branch.
- The claim that partner-signed consents (`consent_jws`) are stored but not listed in the portal is a subtle asymmetry worth flagging in any entity page covering the CM's consent data model.
- The department-CM portal being off by default and requiring explicit national-ID login activation is an important operational nuance — a department deploy without this enabled would silently collect consents without subject identity proof.
- The fail-closed behaviour on template-source unavailability (`503`) is a noteworthy resilience decision worth capturing in a consent-management entity page.
