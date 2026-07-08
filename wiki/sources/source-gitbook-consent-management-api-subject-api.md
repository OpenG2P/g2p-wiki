---
title: Consent Management — Subject API
type: source
slug: source-gitbook-consent-management-api-subject-api
sources:
  - gitbook/consent-management/api/subject-api.md
related:
  - concept-consent-management
tags:
  - consent-management
  - subject-rights
  - gdpr
  - api
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: ace16d9621682a5f7b5594fa2788bd77af61945508072eb62213e887ca48f9e9
source_urls:
  - 'https://docs.openg2p.org/latest/consent-management/api/subject-api'
---
## Origin

GitBook page at `gitbook/consent-management/api/subject-api.md`, part of the Consent Management API documentation set.

## Summary

This source documents the data-subject-facing API layer of OpenG2P Consent Management, implementing GDPR data-subject rights (right of access, right to be informed, right to withdraw). Four endpoints are exposed under `/consent/v1/my/` and are secured by an OIDC bearer token scoped to the authenticated subject, ensuring strict per-subject isolation — a subject can only operate on their own consents. The API is described as API-first; the subject-facing UI (consent portal/dashboard) is explicitly deferred to a later phase. Notifications to the subject for grant, revoke, and expiry events are delivered asynchronously via the consent processing queue.

## Key claims

- Auth is OIDC bearer token; every endpoint enforces that the calling subject matches the consent's subject identity — cross-subject access is structurally prevented.
- Base path is `/consent/v1`.
- `GET /my/consents` — paginated list of the subject's consents; filterable by `status=active|revoked|expired`.
- `GET /my/consents/{consent_id}` — full detail of a single consent, including partner, purpose, scopes, validity period, and source (`embedded` / `originated`).
- `GET /my/receipts/{receipt_id}` — retrieves the signed Consent Receipt (Kantara / ISO 27560) for a consent; `403` if the receipt does not belong to the authenticated subject.
- `POST /my/consents/{consent_id}/revoke` — withdraws consent immediately; transitions status to `revoked`, writes a revocation record, and notifies both partner and subject. Returns `409` if already `revoked` or `expired`; `403` if the consent is not the subject's.
- Notification events: **grant**, **revoke** (by subject, controller, or partner), and **expiry** — all delivered asynchronously via the consent processing queue over configurable channels (email / SMS / push).
- The subject-facing UI is explicitly out of scope for the current phase; the API contract is described as stable enough to build against later.

## Terminology introduced

- **data-subject rights** — GDPR-derived rights (access, informed, withdraw) implemented by these endpoints.
- **Consent Receipt** — a signed, portable, verifiable record of a consent; references Kantara / ISO 27560 standard.
- **embedded / originated** — two values for a consent's `source` field, distinguishing how the consent came into existence.
- **consent processing queue** — the asynchronous messaging backbone used to deliver subject notifications.
- **revocation record** — a record written at the moment a consent is revoked, capturing the revocation event.

## Cross-references

- Consent Management module (the owning service for these endpoints)
- Consent Receipt data model (referenced as `design/data-model.md#consent-receipt-kantara-iso-27560`)
- Partner and Policy API (sibling API under the same Consent Management service)
- Consent Lifecycle API (sibling API managing the full consent lifecycle)
- OIDC / identity provider (auth dependency for subject token verification)

## Notes for synthesis

- The `source` field on a consent (`embedded` / `originated`) is mentioned but not defined here; the data model page should clarify the distinction.
- Notification channel configuration (email / SMS / push) is mentioned as configurable but the configuration mechanism is not described in this source.
- The subject portal UI is explicitly deferred — any entity page for Consent Management should note this gap so implementers are not surprised when the UI is missing.
- The Consent Receipt links to `../design/data-model.md` — the data model source page is the authoritative place to capture Kantara / ISO 27560 compliance claims.
