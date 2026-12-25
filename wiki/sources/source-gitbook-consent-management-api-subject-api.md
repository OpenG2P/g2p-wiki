---
title: 'Consent Management: Subject API'
type: source
slug: source-gitbook-consent-management-api-subject-api
sources:
  - gitbook/consent-management/api/subject-api.md
related: []
tags:
  - consent-management
  - api
  - gdpr
  - subject-rights
  - beneficiary-api
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: ed1769a104fa39c2178efe807649e6561e0f1c11a7c2a746c5a5e2eba64720f2
source_urls:
  - https://docs.openg2p.org/platform/platform-services/consent-management/api/subject-api
---
## Origin

GitBook page at `gitbook/consent-management/api/subject-api.md` — part of the Consent Management module's API reference section.

## Summary

The Subject API exposes GDPR data-subject rights (access and withdrawal) to beneficiaries via the consent management module's beneficiary API audience. It is disabled by default in the helm chart and must be explicitly enabled at deployment time. All four endpoints sit under `/consent/v1/my/…` and are scoped automatically to the authenticated subject — the subject's identity is derived from the Keycloak bearer token, so a subject can only ever see or act on their own consents. The API supports listing consents by status, retrieving individual consents or signed receipts, and revoking (withdrawing) a consent with a reason.

## Key claims

- The Subject API runs on the **beneficiary API** deployment audience, which the helm chart ships with disabled by default; it must be enabled explicitly.
- Authentication is via **Keycloak bearer token**; the subject's ID type and ID value are read from the token, and every endpoint is automatically scoped to that subject only.
- Base path is `/consent/v1`.
- `GET /my/consents` supports filtering by `status` (`active`, `revoked`, `expired`) and paginated with `page` / `size` query parameters.
- `GET /my/consents/{consent_id}` returns a single consent including `grants`, `assurance`, and `consent_request_id` fields; returns `404` if the consent does not belong to the authenticated subject.
- `GET /my/receipts/{receipt_id}` returns the signed consent receipt (Kantara / ISO 27560 format) for one of the subject's consents; returns `403` if not the subject's.
- `POST /my/consents/{consent_id}/revoke` moves the consent to `revoked` status and writes a revocation record; subsequent validation of that consent returns `revoked`. Returns `409` if already `revoked` or `expired`; `403` if not the subject's.
- A consent object includes fields: `id`, `consent_id`, `subject_id_type`, `subject_id_value`, `partner_id`, `controller_id`, `purpose` (code + text), `effective_data_scopes`, `template`, `policy_version`, `policy_id`, `policy_ref`, `status`, `source`, `valid_from`, `valid_until`, `created_at`, `revoked_at`.

## Terminology introduced

- **Data-subject rights** — GDPR-defined rights of access (see your own consents/receipts) and withdrawal (revoke consent); this API implements both.
- **Beneficiary API** — a distinct deployment audience of the consent management helm chart, separate from the partner/staff-facing audiences, intended for end-user (subject) access.
- **Subject ID type / Subject ID value** — the identity credential read from the bearer token (e.g., `national_id` / `FARMER_1234`); used to scope all subject-facing queries.
- **Consent receipt** — a signed artefact (Kantara / ISO 27560 standard) representing a consent record; retrievable per consent via `/my/receipts/{receipt_id}`.
- **Revocation record** — a record written when a subject withdraws consent; causes subsequent validation of that consent to fail with status `revoked`.
- **Effective data scopes** — the resolved list of data scopes a consent covers (e.g., `farmer-registry.personal_details`), surfaced on the consent object.

## Cross-references

- Consent Management deployment guide (API audiences, one-chart-one-image, beneficiary API enablement)
- Consent Management data model (consent receipt / Kantara ISO 27560 structure)
- Keycloak (bearer token authentication and subject identity extraction)
- Partner API (the partner-facing complement to this subject-facing API)
- Policy API (policy versioning referenced by consent objects via `policy_id` / `policy_version`)

## Notes for synthesis

- The beneficiary API being disabled by default is a deployment-time concern worth surfacing in both the entity page and any deployment playbook — operators may miss it.
- The `source` field on a consent object (value `originated` in the example) is not explained in this document; its full value set and meaning should be sought in the data model source.
- The distinction between `consent_id` and `id` in the consent object (both appear to carry the same UUID in the example) is unexplained; worth flagging for clarification when synthesising the data model.
- No mention of rate limiting, token expiry handling, or audit logging for subject-facing revocation actions — gaps a synthesis pass should note against the security controls source.
