---
title: Consent Lifecycle API
type: source
slug: source-gitbook-consent-management-api-consent-lifecycle-api
sources:
  - gitbook/consent-management/api/consent-lifecycle-api.md
related: []
tags:
  - consent-management
  - api
  - origination
  - beneficiary-api
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: d11795ba6a7b9f4feca034dc94bc1927a29174cc3e3bbb25e264ebe28c3e2fd1
source_urls:
  - https://docs.openg2p.org/platform/platform-services/consent-management/api/consent-lifecycle-api
---
## Origin

GitBook page at `gitbook/consent-management/api/consent-lifecycle-api.md`, part of the Consent Management API section of the OpenG2P documentation.

## Summary

This source documents the Consent Lifecycle API — the origination-flow endpoints that allow the Consent Management (CM) module to collect consent directly from beneficiaries. These endpoints run on the **beneficiary API**, which is off by default, and cover the full lifecycle from creating a consent request through authentication binding, approval or denial, revocation, and expiry. All endpoints are under base path `/consent/v1`, secured with a Keycloak bearer token. A parallel assisted-consent path exists via the Partner Consent Portal and uses a different endpoint set. The source includes detailed request/response shapes, error semantics, and special rules governing template-based consent requests on exchange-role CM deployments.

## Key claims

- Origination endpoints live on the **beneficiary API**, which is **off by default**; the Partner Consent Portal uses separate endpoints.
- `POST /consent-requests` accepts either a single `data_controller` + `requested_scopes` or a `grants` array (one entry per registry); a `data_controller` field may not appear alongside `grants`.
- Each consent request is validated up front against the partner's active policy in Partner Management for each controller; `422` is returned if any requested scope exceeds policy, or if no active policy exists for a requested controller; `503` if Partner Management is unreachable.
- Authentication is bound to a pending request via `POST /consent-requests/{request_id}/authenticate` by submitting an OIDC ID token; the CM validates the token against the IdP JWKS and stores only the token hash.
- Approval (`POST /consent-requests/{request_id}/approve`) requires an auth context and returns the consent artefact with `effective_data_scopes` computed as the intersection of granted scopes and the partner's current policy; a grants-request approval is per-controller and a controller left out (or with no scopes left) is declined.
- Denial (`POST /consent-requests/{request_id}/deny`) produces no artefact or receipt; the request moves to `denied` status.
- Revocation (`POST /consent/v1/consents/{consent_id}/revoke`) writes a revocation record and accepts an `originated_by` field (`controller` by default); subjects use a separate Subject API for self-revocation.
- Expiry is handled out-of-band: a CronJob marks consents past `valid_until` as `expired`; there is no expiry endpoint.
- Exchange-role CM deployments enforce additional rules: a consent request **must** name a `template`; scopes outside the template are rejected; required scopes cannot be omitted; the template must still be offered at approval time.
- Error responses follow a consistent `{"error": "<message>"}` envelope; notable codes include `scope_exceeds_policy`, `template_not_offered`.

## Terminology introduced

- **Origination flow** — the path where the CM itself collects consent from the beneficiary, as opposed to assisted consent via the Partner Consent Portal.
- **Beneficiary API** — the CM API surface exposed to beneficiaries/subjects; runs the lifecycle endpoints and is disabled by default.
- **Exchange role** — a CM deployment mode where consent requests must be linked to a pre-defined consent template offered by a template source.
- **Consent template** — a named, versioned template (e.g. `loan-profile@1`) that constrains the scopes and purpose a partner may request; templates are offered per partner by the template source.
- **Auth context** — the authentication binding for a pending consent request, produced by validating an OIDC ID token; stored as a token hash, referenced by `auth_context_id`.
- **effective_data_scopes** — the scopes actually granted on a consent artefact, computed as the intersection of the subject's approved scopes and the partner's current policy at approval time.
- **grants** — a list of per-controller scope grants used when a single consent request spans multiple data controllers (registries).
- **originated_by** — revocation source field distinguishing controller-originated from partner-originated revocations.

## Cross-references

- Consent Management module (CM)
- Partner Management service (holds active partner policies)
- Partner Consent Portal (alternative assisted-consent flow)
- Subject API (subject self-service endpoint set, including self-revocation and receipt retrieval)
- Verification API (receipt retrieval endpoint `GET /consent/v1/receipts/{receipt_id}`)
- Consent lifecycle design page (`consent-management/design/consent-lifecycle.md`)
- Exchange consent tokens design page (`consent-management/design/exchange-consent-tokens.md`)
- Keycloak (IdP used for bearer-token auth and OIDC ID token validation via JWKS)

## Notes for synthesis

- The source documents request/response JSON shapes in full; entity pages should characterise the surface rather than reproduce these shapes — point back to this source.
- The "off by default" status of the beneficiary API is a significant operational detail for deployment guides.
- The exchange-role rules (template required, template-source reachability giving `503`) introduce a second mode of operation that is architecturally distinct from the standard origination flow; a concept or comparison page may be warranted.
- Expiry being CronJob-driven rather than endpoint-driven is a notable design choice worth capturing in a concept or entity page on the CM data lifecycle.
- The distinction between `data_controller` / `requested_scopes` (single-controller) vs `grants` (multi-controller) is a structural branching point that affects approval payload shape, receipt structure, and error handling; synthesis passes should represent this clearly.
