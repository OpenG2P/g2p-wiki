---
title: 'Consent Management Design: Data Model'
type: source
slug: source-gitbook-consent-management-design-data-model
sources:
  - gitbook/consent-management/design/data-model.md
related: []
tags:
  - consent-management
  - data-model
  - json-ld
  - kantara
  - iso-27560
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: c34a5bfd1f3a6719e629311fdbf67f2f1fafdf96d7833d8a0feab571b07759d8
source_urls:
  - https://docs.openg2p.org/platform/platform-services/consent-management/design/data-model
---
## Origin

GitBook page at `gitbook/consent-management/design/data-model.md`, part of the Consent Management design section.

## Summary

The Consent Manager owns two categories of structures: stored entities (the records it persists) and exchanged JSON-LD documents (passed in and out at API boundaries). The five core stored entities are ConsentArtefact, AuthContext, ConsentReceipt, ConsentRequest, and RevocationRecord, plus supporting entities (ConsentEvidence, SubjectAuthSession, DecisionLog, IssuedReceipt). Status changes are append-only — new status and timestamp are written, earlier entries are never modified. The three exchanged JSON-LD documents are the partner-signed consent object (inbound), the consent artefact (canonical internal form), and the Kantara/ISO 27560 consent receipt (signed by the CM's own key, returned to the subject). Partner and policy records are not owned by the CM; it names them by audience (`partner_id`) and policy reference (`policy_ref`).

## Key claims

- Partners and policies live in Partner Management; the CM references them by audience string and `policy_ref` / `policy_id` / `policy_version`.
- A partner-signed consent with two `data_controller` entries yields two separate artefacts and two receipts, each independently revocable.
- Status changes are append-only: new status + timestamp written, old timestamps preserved, decision log never altered.
- ConsentArtefact has three `source` values: `embedded` (partner-signed), `originated` (collected by the CM), `receipt` (consent token, department role).
- `effective_data_scopes` = `data_scopes ∩ policy.allowed_data_scopes` computed at issue time and stored.
- Originated consents with multiple approved grants carry them in a `grants` array; `controller_id` is null in that case.
- The ConsentReceipt is signed with the CM's own `.p12` key (EdDSA / ES256 / RS256) and verifiable against `GET /.well-known/jwks.json` without Partner Management.
- Three partial indexes on ConsentArtefact drive consent-by-lookup: by purpose (caller-terms mode), by controller (registry-lookup mode), and a GIN index on `subject_identifiers` for alternate-identifier lookup.
- The raw ID token is never stored; only its sha256 hash and selected claims are kept in AuthContext.
- `template` field on ConsentArtefact is a display/audit label only; a registry-lookup skips consents that carry one.
- `withdrawal.method` in the receipt is configured per deployment via `CONSENT_MANAGER_RECEIPT_WITHDRAWAL_METHOD`.
- The consent object (partner-signed) is a compact JWS (RFC 7515); the CM verifies the signature with the partner's key from Partner Management.

## Terminology introduced

- **ConsentArtefact** — the CM's canonical stored record of a consent, one per (`jti`, `data_controller`) for partner-signed consents.
- **AuthContext** — record of a validated ID token (origination) or national-ID login; stores hash only, not the raw token.
- **ConsentReceipt** — Kantara/ISO 27560-aligned document, CM-signed, returned as proof of consent.
- **ConsentRequest** — origination-flow record for a consent being collected by the CM or Partner Consent Portal.
- **RevocationRecord** — append-only record of a revocation event; `originated_by` distinguishes subject / controller / partner revocations.
- **DecisionLog** — immutable audit log of every verification decision; `consent_id` is null on most denials.
- **IssuedReceipt** — record of a consent token issued from an artefact (exchange role).
- **SubjectAuthSession** — short-lived (5-minute) national-ID login-in-progress state in the Partner Consent Portal.
- **ConsentEvidence** — uploaded file (e.g. signed form) attached to a ConsentRequest in the Partner Consent Portal.
- **consent object** — the JSON-LD JWS payload a partner signs and embeds in a registry request.
- **policy_ref** — `kind:key` string identifying the policy: `data_controller:farmer-registry` (PM policy) or `template:loan-profile@1` (consent template, no PM record).
- **caller-terms mode** — verification path where the caller supplies the purpose code; matched by the purpose-lookup partial index.
- **effective_data_scopes** — intersection of requested scopes and what the partner's policy permits, frozen at issue time.

## Cross-references

- Partner Management (holds partner records and policy versions referenced by `partner_id`, `policy_id`, `policy_ref`)
- Consent Manager verification and enforcement (caller-terms mode, registry-lookup mode described in `verification-and-enforcement.md`)
- Exchange consent tokens (`IssuedReceipt`, token presenter flow, referenced as `exchange-consent-tokens.md`)
- Partner Consent Portal (uses ConsentRequest, ConsentEvidence, SubjectAuthSession)
- Consent Manager deployment (configures `CONSENT_MANAGER_RECEIPT_WITHDRAWAL_METHOD`)
- Kantara Initiative / ISO 27560 (receipt schema standard)
- OIDC / RFC 7515 JWS (consent object wire format)

## Notes for synthesis

- The data model page is the authoritative schema reference for the Consent Manager entity page; synthesis should characterise the entity structure and point here rather than re-enumerate columns.
- `controller_id` nullable on originated multi-grant consents is a subtle invariant worth calling out in the entity page — it affects how lookup indexes are used.
- The three-index lookup design (purpose partial, controller partial, subject_identifiers GIN) is an intentional performance choice for consent-by-lookup; worth noting in the entity rationale.
- `withdrawal.additional_methods` for the beneficiary API subject endpoint is described as future / conditional on deployment — flag as potentially stale if the beneficiary API has since shipped.
- The source does not describe migration files or the ORM layer; a synthesis pass should check `raw/repos/` for the actual schema migrations before treating field-level details as final.
