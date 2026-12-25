---
title: Consent Manager API Reference — Conventions and Staff Endpoints
type: source
slug: source-gitbook-consent-management-api-readme
sources:
  - gitbook/consent-management/api/README.md
related: []
tags:
  - consent-management
  - api
  - rest
  - authentication
  - staff-portal
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 02d31dff6c3ea81fd9b8356f4ea010e3e26ebf176d091db38ab89951799f1d03
source_urls:
  - https://docs.openg2p.org/platform/platform-services/consent-management/api
---
## Origin

GitBook page at `gitbook/consent-management/api/README.md` — the API conventions and staff-endpoint reference for the Consent Manager.

## Summary

The Consent Manager exposes a versioned REST API under the base path `/consent/v1`, with four audience groups: staff (console and Partner Consent Portal), partner (in-cluster registries and Composite), and two beneficiary groups (off by default). Each audience is a separate deployment of the same image. Authentication differs by audience: staff calls use Keycloak bearer tokens in a staff realm; partner calls carry no token and rely on Istio mTLS (in-cluster only); beneficiary calls use tokens from the beneficiary realm. The decision endpoint `/validate` always returns HTTP 200 with a `reason_code`; all other endpoints use standard HTTP status codes. The page documents a 30-entry shared reason-code vocabulary covering schema failures, policy mismatches, subject mismatches, consent lifecycle states, and receipt/token problems. Staff endpoints cover the decision log, consent-approval workflow (assisted consents), individual consent retrieval and revocation, and the Partner Consent Portal endpoints scoped to a partner's `partner_id`.

## Key claims

- Base path is `/consent/v1`; JWKS served at `/.well-known/jwks.json`; each deployment serves OpenAPI/Swagger UI at `/docs`.
- Breaking changes increment the path version (e.g., `/consent/v2`).
- Partner-audience endpoints have **no authentication** — they are in-cluster only (Istio mTLS); only the JWKS and optional token-status endpoint are externally routed.
- Staff audience requires Keycloak bearer tokens; `CONSENT_MANAGER_ADMIN` role controls the decision log and reads verifications; `CONSENT_MANAGER_APPROVER` approves/rejects; Partner Consent Portal uses a partner-realm token with `partner_id` claim and role `PARTNER_OPERATOR` or `PARTNER_ADMIN`.
- Beneficiary-audience endpoints (`/my/*`, `/consent-requests/*`, `/consents/{id}/revoke`) are off by default.
- `/validate` always returns HTTP 200 (permit or deny) with a machine-readable `reason_code`; callers must not use HTTP status alone to determine permit/deny.
- The shared reason-code set covers: `ok`, schema/structural errors (`malformed_object`), partner/policy errors (`unknown_partner`, `policy_unavailable`), cryptographic failures (`signature_invalid`), scope/purpose/subject checks, consent lifecycle states (`expired`, `not_yet_valid`, `revoked`, `unknown_consent`), receipt/token errors, and replay protection.
- `policy_unavailable` causes a fail-closed behaviour — the system does not fall back to permit when Partner Management is unreachable.
- Staff decision log (`GET /decisions`) is called the **Access Log** in the console UI; filterable by `partner_id`, `decision`, limit 1–200.
- Consent verification endpoints (console **Consent Approvals**) handle the assisted-consent flow: list, read, download evidence, approve (`{note?}`), reject (`{note}` required).
- Assisted confirmation (scenario 0 in the Partner Consent Portal) makes a consent active immediately after the subject's national-ID login and agreement, bypassing staff approval — but only if a `signed_form` was previously uploaded.
- Partner Consent Portal base path is `/consent/v1/partner-portal`; `GET /access` differentiates between scope-based (`consent_by: "scopes"`) and template-based (`consent_by: "template"`) installations.
- Pagination: beneficiary `/my/consents` uses `page`/`size` (returns `{items, total, page, size, pages}`); staff lists use `limit`/`offset`.
- `policy_ref` in decision log entries takes the form `data_controller:<name>` for registry policies and `template:<code>` for consent-template terms; it is null when no policy was read.

## Terminology introduced

- **Consent Manager (CM)** — the service that validates, issues, stores, and revokes consents.
- **decision** — the structured permit/deny outcome returned by `/validate`, always HTTP 200, carrying a `reason_code`.
- **reason_code** — machine-readable string identifying the outcome of a validation decision.
- **staff audience** — the deployment serving console and Partner Consent Portal endpoints, protected by Keycloak staff/partner-realm tokens.
- **partner audience** — the deployment serving in-cluster registries and the Composite; unauthenticated, Istio mTLS only.
- **beneficiary audience** — the deployment serving subject-facing lifecycle and subject-rights endpoints; off by default.
- **Partner Consent Portal** — sub-surface of the staff deployment used by partner users (role `PARTNER_OPERATOR`/`PARTNER_ADMIN`) to create and manage consent requests on behalf of subjects.
- **assisted consent (scenario 0)** — a consent collected by a partner operator on behalf of a subject, with optional national-ID login confirmation; can be made active immediately without staff approval if `signed_form` is present and the policy allows it.
- **consent verification** — the staff workflow for reviewing and approving or rejecting assisted consent requests.
- **receipt / consent token** — a signed artefact issued to record a consent; `jti` is its unique identifier.
- **token presenter** — a configured caller permitted to request receipt issuance via `issue_receipts`.
- **policy_ref** — a string in the decision log that identifies which Partner Management policy or consent template was applied.
- **caller-terms mode** — a validation mode where the caller supplies purpose/limits rather than a stored consent carrying them.
- **CONSENT_MANAGER_ADMIN** — Keycloak role for full staff access (decisions, verifications, consents).
- **CONSENT_MANAGER_APPROVER** — Keycloak role for verification approval and consent read access.

## Cross-references

- Consent Manager (the service this API belongs to)
- Partner Management (the service polled for partner policies; its availability affects `policy_unavailable` outcomes)
- Composite (an in-cluster caller of the partner-audience endpoints)
- Registries (in-cluster callers of the partner-audience `/validate` endpoint)
- Keycloak (the IdP used for staff and beneficiary authentication)
- Istio (the service mesh providing mTLS for in-cluster partner calls)
- Architecture page (`design/architecture.md`) — described as the authority on the audience-based deployment split
- Deployment page (`deployment/`) — described as the authority on what is externally routable
- Consent Lifecycle design page (`design/consent-lifecycle.md`) — covers revocation semantics
- Consent Collection design page (`design/consent-collection.md`) — covers assisted-consent and partner-copy-of-consent concepts
- Exchange Consent Tokens design page (`design/exchange-consent-tokens.md`) — covers receipt issuance enablement

## Notes for synthesis

- The page does not enumerate every Partner Consent Portal endpoint contract in full detail — it tables them with one-line descriptions. The full request/response schemas are presumably on sub-pages not included here.
- "Scenario 0" for assisted confirmation (immediate activation without staff approval) is flagged with a subtle security note: "nobody checks" the `signed_form`; the form is required for submission but its contents are not verified. This may warrant a note on the consent-management entity page under security controls.
- The `policy_unavailable` fail-closed behaviour is stated but its retry semantics or circuit-breaker configuration are not documented here.
- Beneficiary endpoints are listed as "off by default" with no explanation of what enables them — worth noting as a gap for the entity page.
- The distinction between `consent_not_found` (no matching active consent in the lookup path) and `unknown_consent` (`consent_id` not found or not active) is subtle and may confuse implementers; the entity page should distinguish them.
