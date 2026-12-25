---
title: Consent Lifecycle (Consent Manager Design)
type: source
slug: source-gitbook-consent-management-design-consent-lifecycle
sources:
  - gitbook/consent-management/design/consent-lifecycle.md
related: []
tags:
  - consent-management
  - lifecycle
  - origination
  - revocation
  - expiry
  - state-machine
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: d276131c83a38b5024c95da6dea2fbde8d88aea7c54741892644cc1694019b23
source_urls:
  - https://docs.openg2p.org/platform/platform-services/consent-management/design/consent-lifecycle
---
## Origin

GitBook page at `gitbook/consent-management/design/consent-lifecycle.md` in the OpenG2P documentation repo, covering the secondary (origination API) flow for consent collection and the revocation and expiry rules that apply to all consents.

## Summary

The consent lifecycle document describes the two consent origination paths — the Partner Consent Portal (assisted, in-person) and the origination API (subject self-serves via OIDC) — and the revocation and expiry mechanisms shared by all consents. The origination API flow proceeds through four steps: create request, authenticate (ID token validated against OIDC JWKS), approve (scopes narrowed to partner policy), or deny. Active consents can be revoked by staff on behalf of subjects today, with self-service revocation partially built but not yet enabled by default; revocation is per artefact, so a multi-registry partner-signed consent is not fully revoked when only one artefact is revoked. A CronJob runs every 15 minutes to expire artefacts past `valid_until`, though the `/validate` endpoint also enforces expiry independently of the job. The full state machine spans `pending → approved/denied/cancelled`, `pending_verification → approved/rejected/cancelled`, and `active → revoked/expired`.

## Key claims

- The origination API runs on the beneficiary API, which is **off by default**.
- A consent request names the subject, partner (audience), purpose, and either scopes for one registry or a grant per registry; impossible requests are refused immediately against the partner's policy.
- A Consent Manager in the Exchange role accepts requests **by consent template** only — the template must be offered to the partner by the template source.
- Subject authentication stores only the token **hash** and claims as an `AuthContext`; the raw ID token is not retained.
- An artefact is created only on approval; the signed receipt is created at the same time.
- Granted scopes can never exceed the partner's current policy; the CM takes the intersection.
- Approval requires a prior `AuthContext` — authenticate must succeed before approve is callable.
- Revocation today is staff-only: a subject asks the operating organisation, and an approver or admin revokes via the console (`POST /consents/{id}/revocations`).
- Self-service revocation endpoints exist in the beneficiary API (`/my/consents/{id}/revoke`) and for controller/partner (`/consents/{id}/revoke`) but are off by default.
- Revocation writes a `RevocationRecord` with who asked, the reason, and (for staff) who executed it; earlier timestamps are preserved.
- An enforcement point that caches decisions must poll `GET /consent/v1/consents/{id}/status` to detect revocation.
- Revocation is per artefact; a partner-signed consent validated against two registries produces one artefact per registry.
- An Exchange stops issuing new consent tokens for a revoked consent; already-issued tokens lapse within their own lifetime.
- The expiry CronJob runs every 15 minutes and marks artefacts past `valid_until` as `expired`, stamping `expired_at`.
- `/validate` checks validity itself, so expiry is enforced even before the CronJob runs.

## Terminology introduced

- **Origination API** — the OIDC-driven API path where the subject authenticates and approves their own consent (as opposed to the Partner Consent Portal where staff assist).
- **Secondary flow** — term for consent that the Consent Manager collects itself, distinguishing it from partner-signed consent.
- **AuthContext** — the stored record of a subject's authentication event; contains the token hash and claims, not the raw ID token.
- **Artefact** — the stored consent record created on approval; has `source` (`originated` or `partner-signed`) and a status (`active`, `revoked`, `expired`).
- **RevocationRecord** — the audit record written when a consent artefact is revoked, capturing requestor, reason, and revoking staff member.
- **Consent template** — a pre-defined consent specification that Exchange-role CMs must use instead of freeform scope requests.
- **Grant** — a per-registry scope set, used when a request covers multiple registries.

## Cross-references

- Consent collection (Partner Consent Portal / scenario 3 self-service portal)
- Consent Lifecycle API (`consent-lifecycle-api.md`)
- Partner Management (policy lookup at request-creation time)
- Security & trust (ID token validation detail)
- Verification & enforcement (how originated consents are looked up at `/validate`)
- Exchange consent tokens (why issued tokens have a finite lifetime after revocation)
- Data model (consent receipt Kantara/ISO 27560 structure, withdrawal method field)
- Staff API (console consent page endpoints)

## Notes for synthesis

- The state machine merges two origination paths (`pending → approved` via origination API; `pending → pending_verification → approved` via Partner Consent Portal) — entity and concept pages should reflect that `pending_verification` is specific to the portal path.
- Self-service revocation is architecturally present but deliberately disabled; this is a "planned but not built" flag worth carrying in entity pages to avoid overstating current capability.
- Revocation being per-artefact (not per-consent-request) is a subtle but important invariant for the verification/enforcement entity pages.
- The 15-minute CronJob interval is a default, implying it is configurable — synthesis should not treat it as a fixed contract.
