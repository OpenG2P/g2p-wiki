---
title: 'Consent Lifecycle — Secondary Flow, Revocation, and Expiry'
type: source
slug: source-gitbook-consent-management-design-consent-lifecycle
sources:
  - gitbook/consent-management/design/consent-lifecycle.md
related:
  - concept-consent-management
tags:
  - consent-management
  - lifecycle
  - revocation
  - expiry
  - state-machine
  - oidc
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: c8babd03f89e01b831bb7f1ce315a77f4093f2c8e6bf1ee0f09eec7356f2bba7
source_urls:
  - 'https://docs.openg2p.org/latest/consent-management/design/consent-lifecycle'
---
## Origin

GitBook documentation page at `gitbook/consent-management/design/consent-lifecycle.md`, part of the Consent Management design section.

## Summary

This source describes the "secondary" consent origination flow — the path where OpenG2P itself collects consent directly from a subject rather than receiving a pre-signed object from a partner. The flow proceeds through four steps: a consent request is created naming the subject, partner, scopes, and purpose; the subject authenticates with a configured OIDC provider and the ID token is validated and hashed into an AuthContext; the subject approves (or denies) the requested scopes; and on approval the CM computes effective scopes as the intersection of granted and policy-allowed scopes, issues a ConsentArtefact, and signs a ConsentReceipt. The source also specifies revocation (append-only, propagated via a live status endpoint and webhooks) and expiry (batch job plus lazy check at validation time), and presents a unified state machine covering both the origination and permit-embedding paths.

## Key claims

- The origination flow has four steps: create request (status `pending`), authenticate (OIDC ID token validated against IdP JWKS; only hash stored), approve/deny, and artefact issuance.
- A ConsentArtefact is **only ever created on approval**, never on request creation or denial; a ConsentReceipt is only created after an artefact exists.
- Effective scopes are computed as `granted ∩ policy.allowed_data_scopes` — the subject cannot grant more than policy allows.
- Approval requires a valid AuthContext; authentication must precede approval.
- The CM validates the ID token's `iss`, `aud`, `exp`, `auth_time`, and `amr` claims against the IdP's JWKS and stores only the token hash.
- On denial, the request status becomes `denied` and no artefact or receipt is created.
- Revocation is append-only: the artefact moves to `revoked`, a RevocationRecord is written, and original timestamps are preserved.
- Revocation propagates in two ways: a live OCSP-like status endpoint (`GET /consents/{id}/status`) and webhook/notification to the partner and subject.
- A background job handles expiry by selecting active artefacts past `valid_until`, setting `status = expired`, and enqueuing a notification; validation also performs a lazy expiry check independent of the batch job.
- The full state machine covers: `pending → approved → active` (origination) and `[*] → active` (permit embedding); then `active → revoked` or `active → expired`.
- Every state transition is recorded immutably in a decision/audit log for non-repudiation.

## Terminology introduced

- **ConsentRequest** — the pending intent to collect consent, created before authentication or approval.
- **AuthContext** — record built from a validated ID token, storing only the token hash and verified claims; links an artefact to a specific authentication event.
- **ConsentArtefact** — the issued consent object (`source = originated`, status `active`) created on approval.
- **ConsentReceipt** — a signed document (signed with the CM's private key) issued after artefact creation, given to the subject.
- **RevocationRecord** — the append-only audit record written when a consent is revoked.
- **Secondary flow** — consent origination path where OpenG2P collects consent directly, as opposed to receiving a pre-signed object from a partner.
- **Lazy expiry check** — validation-time check that treats artefacts past `valid_until` as expired even before the background batch job runs.

## Cross-references

- Consent Manager (the service implementing this lifecycle)
- OIDC Provider (external IdP used for subject authentication)
- Security & trust design page (referenced for ID token validation details)
- Partner and policy API (policy defines `allowed_data_scopes` intersected at approval time)
- Subject app and staff portal (initiators of consent requests in the origination flow)
- Enforcement points / partners (consumers of the live revocation status endpoint and webhook notifications)

## Notes for synthesis

- The source distinguishes two entry points into the `active` state: via origination (request → authenticate → approve → artefact) and via permit embedding (a pre-signed object validated directly). The state machine diagram captures both but the prose focuses on origination; the permit path is described elsewhere.
- The "security-and-trust.md" page is referenced for JWKS validation details but is not included here — synthesis of an entity page should note that ID token validation logic lives in a separate design doc.
- Revocation propagation via webhook implies the CM has an outbound notification/event subsystem; this is not elaborated in this source and warrants deeper investigation.
- The background expiry job's schedule and the exact lazy-check mechanism (where in the validation call chain it occurs) are not specified in this source.
