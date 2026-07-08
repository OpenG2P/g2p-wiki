---
title: Consent Management API Reference — Conventions
type: source
slug: source-gitbook-consent-management-api-readme
sources:
  - gitbook/consent-management/api/README.md
related:
  - entity-openg2p-deployment
  - entity-partner-management
tags:
  - consent-management
  - api
  - authentication
  - rest
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: e6703460805e3b906dffe44a92313c02f177226ac1581e132f9666dda490d6c6
source_urls:
  - 'https://docs.openg2p.org/latest/consent-management/api'
---
## Origin

GitBook page at `gitbook/consent-management/api/README.md` — the normative conventions reference for the Consent Manager HTTP API, covering base path, audience-based deployment, authentication, the decision/error model, and shared reason codes.

## Summary

The Consent Manager exposes a versioned REST API rooted at `/consent/v1`. It is deployed as a single Helm chart but instantiated once per API audience (staff-api, partner-api, beneficiary-api), with each deployment sharing the same code and Postgres but serving a distinct router and authentication model. The partner-api deployment is the Policy Decision Point (PDP) and uses no Keycloak token — trust derives solely from a partner-signed JWS consent object verified against Partner Management keys, with Istio mTLS securing the transport layer. The verification endpoint returns HTTP 200 for both permit and deny decisions so the Policy Enforcement Point can always read the structured reason code. The service is built on openg2p-fastapi-common with PostgreSQL, is stateless and horizontally scalable, and runs consent expiry as an external CronJob rather than an in-pod scheduler.

## Key claims

- Base path is `/consent/v1`; breaking changes increment the path version. JWKS is served at `/.well-known/jwks.json` (unversioned).
- The CM ships as one Helm chart but is deployed once per audience (staff-api, partner-api, beneficiary-api); deployments share code and Postgres, differ only in router/auth.
- **partner-api** (the PDP) has no Keycloak integration — the partner-signed consent object's JWS signature is the sole application-layer proof; Istio mTLS secures the transport between the Registry and CM.
- **staff-api** uses Keycloak (staff realm) with roles `CONSENT_MANAGER_ADMIN` and `CONSENT_MANAGER_APPROVER`.
- **beneficiary-api** uses Keycloak (beneficiary realm) scoped to the authenticated subject; described as "scaffolded/later", implying it is not yet fully implemented.
- The verification endpoint always returns HTTP 200 (permit or deny) so the PEP can read the structured reason code; all other endpoints use standard HTTP status codes with a problem body.
- Twelve shared reason codes are defined covering: permit (`ok`), schema errors, unknown partner, invalid signature, audience/subject/purpose/scope/validity policy violations, expiry, revocation, and replay.
- Idempotency: re-validating the same consent object (by `jti`) returns the same `consent_id` / `receipt_id`.
- Consent expiry is handled by an external CronJob (`python -m openg2p_consent_manager.expire`); the hot path lazily expires on read.
- Partner keys and policies are cached per pod with a short TTL to keep `/validate` cheap at high request rates.
- GitBook is declared the normative source for the API contract; FastAPI also serves a live OpenAPI/Swagger UI at `/docs`.

## Terminology introduced

- **PDP (Policy Decision Point)** — the partner-api deployment of the Consent Manager; issues permit/deny decisions.
- **PEP (Policy Enforcement Point)** — the caller of `/validate` (e.g., the Registry); enforces the decision the PDP returns.
- **partner-signed consent object** — a JWS-signed consent artefact whose signature (verified via Partner Management keys) is the sole application-layer proof of trust on the partner-api deployment.
- **jti** — JWT ID field used as a replay guard; re-submitting the same `jti` returns a cached decision rather than re-processing.
- **reason_code** — structured code in the decision response body that communicates permit or the specific denial cause.
- **AWE approver proxy** — mentioned as a staff-api endpoint group; not defined further in this source.

## Cross-references

- Verification API (`verification-api.md`) — partner-api audience; the `/validate` endpoint is the core PDP surface.
- Partner & Policy API (`partner-and-policy-api.md`) — staff-api audience; partner onboarding and policy configuration.
- Consent Lifecycle API (`consent-lifecycle-api.md`) — beneficiary-api audience; consent origination (scaffolded).
- Subject API (`subject-api.md`) — beneficiary-api audience; GDPR subject rights (scaffolded).
- Partner Management (PM) — external service whose keys are used to verify partner-signed consent objects.
- openg2p-fastapi-common — shared Python framework the CM is built on.
- Keycloak — identity provider for staff-api and beneficiary-api audiences.
- Istio — provides mTLS transport security between the Registry and the CM partner-api deployment.
- PostgreSQL — the sole shared state store; consent expiry CronJob also targets it.

## Notes for synthesis

- The beneficiary-api audience is explicitly marked "scaffolded/later" for two of its four endpoint groups (Consent Lifecycle and Subject APIs), indicating partial implementation. Entity pages for the Consent Manager should flag this caveat.
- The document asserts GitBook is the normative API contract, not the live OpenAPI spec — an unusual arrangement worth noting in any entity page, since the `/docs` Swagger UI is described as supplementary.
- The replay-guard on `jti` implies the CM maintains a record of processed consent objects; the data model implications (retention policy, storage growth) are not addressed here.
- The "AWE approver proxy" mentioned under staff-api endpoints is unexplained in this source; synthesis should look for it in the partner-and-policy-api page.
