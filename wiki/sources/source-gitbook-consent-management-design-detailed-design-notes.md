---
title: Consent Management — Detailed Design Notes
type: source
slug: source-gitbook-consent-management-design-detailed-design-notes
sources:
  - gitbook/consent-management/design/detailed-design-notes.md
related: []
tags:
  - consent-management
  - design
  - api
  - data-model
  - lifecycle
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: cf8f91d15101563e30b968f7c66103f8fbcbaddcecc412a827d216237831f368
source_urls:
  - >-
    https://docs.openg2p.org/latest/consent-management/design/detailed-design-notes
---
## Origin

GitBook page at `consent-management/design/detailed-design-notes.md` in the OpenG2P documentation repository.

## Summary

This document specifies the full API surface, data models, and procedural logic for the OpenG2P Consent Management module. It defines approximately 17 endpoints across creation, approval, rejection, revocation, validation, and notification flows. The data model comprises five concrete tables — ConsentCreationRequest, ConsentRevocationRequest, AuthContext, ConsentArtefact, and ConsentReceipt — with a sixth (ConsentProcessingQueue) marked TBD. All endpoints are gated via `@require_permissions("consent:<action>")` decorators. Approval is a multi-step atomic operation that creates AuthContext, ConsentArtefact, and ConsentReceipt in sequence; rejection and revocation follow separate paths with distinct pre-conditions. Eight key business rules govern state transitions, and a background expiry job handles artefacts that pass their `validity_to` datetime.

## Key claims

- The API uses RPC-style POST/GET endpoints under the `/consent/` prefix; all are protected by `@require_permissions("consent:<action>")` where action is one of: `create`, `revoke`, `approve`, `validate`, `view`, `publish`, `stats`.
- `POST /consent/approve-consent-request` is a four-step atomic operation: create AuthContext → create ConsentArtefact → create ConsentReceipt → update ConsentCreationRequest status → push to consent_processing_queue.
- A ConsentArtefact is created **only** on approval; rejection produces no artefact or receipt.
- Rejection (`POST /consent/reject-consent-request`) requires that an AuthContext already exists for the request — the citizen must authenticate before a rejection can be recorded.
- Revocation is a two-phase flow: first create a ConsentRevocationRequest (pending), then approve it via the same approval endpoint; approval re-hashes and re-signs the ConsentReceipt.
- `POST /consent/validate-consent` checks both `ConsentArtefact.status = active` and `validity_from ≤ now() ≤ validity_to`, returning a typed reason on failure (`consent_revoked`, `consent_not_yet_active`, `consent_expired`).
- All state transitions are append-only — timestamps (`approved_at`, `rejected_at`, `expired_at`) are set once and never overwritten.
- ConsentArtefact denormalises key fields from ConsentCreationRequest (consent_type, provider details, purpose, attribute_lists) to make the artefact self-contained at validation time.
- ConsentReceipt stores a digital signature over the artefact hash; signing algorithm is an enum (`RS256`, `ES256`).
- A background scheduled job queries artefacts where `status = active AND validity_to < now()` and marks them expired; expiry notification reuses the publish flow (or a separate notification — TBD).
- Four dashboard stat endpoints (`get-pending/approved/rejected/expired-consent-requests-count`) exist for operator dashboards.
- Three JSON-LD schema endpoints serve `auth_context`, `consent_artefact`, and `consent_receipt` schemas.
- `originated_from` is an enum shared across multiple tables: `beneficiary`, `agent`, `staff`, `partner`.
- `consent_type` is an enum: `baseline` or `specific`.

## Terminology introduced

- **ConsentCreationRequest** — the initial request object representing a citizen's consent grant, with lifecycle status `pending → approved / denied / expired`.
- **ConsentRevocationRequest** — a separate request object for revoking an existing active ConsentArtefact.
- **AuthContext** — a record capturing the citizen's authentication event (provider, timestamp, token hash) that is a prerequisite for both approval and rejection recording.
- **ConsentArtefact** — the durable, denormalised consent object created on approval; carries `status = active | revoked` and is the authoritative object for validation.
- **ConsentReceipt** — a signed, hashable record bound to a ConsentArtefact that acts as a verifiable proof of consent; published to the citizen after approval.
- **ConsentProcessingQueue** — an async notification queue used after approval and revocation; schema is TBD.
- **consent_artefact_hash** — a hash of the serialised ConsentArtefact payload, signed to form the ConsentReceipt.
- **originated_from** — enum field indicating who initiated the consent action (`beneficiary`, `agent`, `staff`, `partner`).
- **baseline / specific** — the two consent types; semantics beyond the enum label are not elaborated in this document.
- **publish-consent-receipt** — the endpoint/flow that notifies the citizen once a ConsentReceipt is ready; notification channel is TBD.

## Cross-references

- OpenG2P Consent Management module (the system this design belongs to)
- IAM / permission system (the `@require_permissions` decorator implies an IAM core integration)
- Authentication providers (`auth_provider_id` references a configurable provider registry; `GET /consent/get-auth-providers` may be deferred)
- Notification channels (email / SMS / push — referenced as TBD in the publish and expiry flows)

## Notes for synthesis

- **ConsentProcessingQueue schema is TBD** — the entity page for this module should flag this table as incomplete and not attempt to characterise its structure.
- **Expiry status ambiguity** — the expiry background job comment says `status = revoked (or expired — TBD)`; it is unclear whether expired artefacts get `revoked` or a distinct `expired` status. The ConsentCreationRequest gains `status = expired`, but ConsentArtefact's terminal state for time-based expiry is unresolved.
- **`GET /consent/get-auth-providers` is flagged "in review — may be deferred"** — any entity or concept page should note this endpoint's uncertain status.
- **Notification channel is unspecified** — both the publish flow and the expiry job reference citizen notification via email/SMS/push but all are marked TBD; no channel integration detail is present.
- **Revocation approval reuses the same endpoint as creation approval** (`POST /consent/approve-consent-request`) — this is a non-obvious design choice worth surfacing in the entity page's rationale.
- **`baseline` vs `specific` consent types** are named but their semantic difference is not explained in this document; the high-level design notes may clarify.
