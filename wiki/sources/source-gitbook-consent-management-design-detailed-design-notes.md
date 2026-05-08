---
title: 'Consent Management: Detailed Design Notes'
type: source
slug: source-gitbook-consent-management-design-detailed-design-notes
sources:
  - gitbook/consent-management/design/detailed-design-notes.md
related: []
tags:
  - consent-management
  - api-design
  - data-model
  - business-logic
created: 2026-05-08T00:00:00.000Z
updated: 2026-05-08T00:00:00.000Z
confidence: high
source_hash: cf8f91d15101563e30b968f7c66103f8fbcbaddcecc412a827d216237831f368
source_urls:
  - >-
    https://docs.openg2p.org/latest/consent-management/design/detailed-design-notes
---
## Origin

GitBook page at `gitbook/consent-management/design/detailed-design-notes.md`, part of the OpenG2P consent management module design documentation.

## Summary

This document specifies the full detailed design for the OpenG2P Consent Management module: 17 API endpoints, 6 data models, and 8 named business-logic flows. The consent lifecycle runs from request creation (status: pending) through citizen authentication (AuthContext), approval (ConsentArtefact + ConsentReceipt), and optional revocation — each step backed by a distinct database record. Consent validity is enforced both by explicit status (`active`/`revoked`) and by temporal bounds (`validity_from`/`validity_to`). All state transitions are append-only, with timestamps recorded but never overwritten. A background expiry job and an async notification queue (`consent_processing_queue`) handle time-based expiry and citizen notification respectively.

## Key claims

- Consent requests begin with status `pending`; approval requires a three-step sequence — create AuthContext, create ConsentArtefact, create ConsentReceipt — before the request is marked `approved`.
- ConsentArtefact is the authoritative record for validation; `POST /consent/validate-consent` reads from ConsentArtefact (not ConsentCreationRequest) and checks both `status = active` and temporal bounds.
- Rejection of a consent request requires that an AuthContext already exists — the citizen must authenticate before rejection can be recorded. No ConsentArtefact or ConsentReceipt is created on rejection.
- ConsentReceipt carries a digital signature (RS256 or ES256) over a hash of the ConsentArtefact payload, enabling integrity verification.
- Revocation follows a two-phase pattern: a ConsentRevocationRequest is created (status `pending`), then approved via the same `approve-consent-request` endpoint, which updates ConsentArtefact.status to `revoked` and re-signs the receipt.
- A background job queries for ConsentArtefacts where `status = active` and `validity_to < now()`, setting them to expired and notifying citizens.
- ConsentArtefact denormalises key fields from ConsentCreationRequest (consent_type, register, person_id, purpose) at the point of approval.
- `originated_from` is an enum on multiple models (`beneficiary`, `agent`, `staff`, `partner`) tracking who initiated each action.
- Dashboard stat endpoints exist for counts of pending, approved, rejected, and expired consent requests, gated by `consent:stats` permission.
- JSON-LD schema endpoints are provided for AuthContext, ConsentArtefact, and ConsentReceipt.
- `GET /consent/get-auth-providers` is flagged as "in review — may be deferred."
- `ConsentProcessingQueue` data model is TBD — fields not yet specified.
- Citizen notification channel (email/SMS/push) for `publish-consent-receipt` and expiry is TBD.

## Terminology introduced

- **ConsentCreationRequest** — the initiating record for a consent request; carries status lifecycle `pending → approved / denied / expired`.
- **ConsentRevocationRequest** — a separate record tracking a citizen's or agent's request to revoke an active consent.
- **AuthContext** — a record capturing the citizen's authentication event (provider, timestamp, hash, token payload) as a prerequisite to approval or rejection.
- **ConsentArtefact** — the approved consent record; the authoritative source for validation, with status `active` or `revoked`.
- **ConsentReceipt** — a digitally signed record derived from ConsentArtefact, providing verifiable proof of consent issuance.
- **ConsentProcessingQueue** — an async notification queue for citizen notification after consent approval or revocation; schema TBD.
- **consent_type** — enum with values `baseline` and `specific`, distinguishing broad from targeted consent.
- **originated_from** — enum (`beneficiary`, `agent`, `staff`, `partner`) indicating who initiated a consent action.
- **consent_target_object_ids** — structured field `{"register": [<ids>]}` specifying which objects the consent covers.
- **attribute_lists** — structured field `{"register": [<fields>]}` specifying which data fields the consent covers.
- **consent_artefact_hash** — a hash of the ConsentArtefact payload stored in ConsentReceipt for integrity verification.

## Cross-references

- OpenG2P IAM / identity provider layer (`auth_provider_id`, `@require_permissions` decorators)
- OpenG2P Social Registry or partner registers (referenced via `consent_provider_register`, `consent_target_object_ids`)
- Partner management (referenced via `partner_id` on consent requests and artefacts)
- Notification infrastructure (email/SMS/push — channel unspecified, referenced in publish and expiry flows)

## Notes for synthesis

- `ConsentProcessingQueue` is a named data model with no specified fields; entity synthesis should flag this as incomplete and mark relevant sections `needs-review`.
- The citizen notification channel for `publish-consent-receipt` and the expiry background job is explicitly marked TBD — any entity page covering this module cannot claim a definitive notification mechanism.
- `GET /consent/get-auth-providers` is flagged "in review — may be deferred"; entity synthesis should note this endpoint as uncertain.
- The expiry job uses `status = revoked` or `expired` — the source explicitly marks this as TBD. The ConsentCreationRequest status enum includes `expired` but ConsentArtefact status only lists `active`/`revoked`, creating a potential inconsistency worth flagging.
- Rejection pre-condition (AuthContext must already exist) is a non-obvious business rule — it implies a UI flow where the citizen authenticates before a staff/agent can reject on their behalf.
- All permissions follow the pattern `consent:<action>` (create, revoke, approve, view, validate, publish, stats) — consistent with the `iam_core` permission decorator pattern seen elsewhere in OpenG2P.
