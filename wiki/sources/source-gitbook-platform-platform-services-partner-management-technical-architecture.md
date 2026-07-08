---
title: 'Partner Management: Technical Architecture'
type: source
slug: >-
  source-gitbook-platform-platform-services-partner-management-technical-architecture
sources:
  - >-
    gitbook/platform/platform-services/partner-management/technical-architecture.md
related:
  - entity-g2p-bridge
  - entity-keycloak-init
  - entity-national-social-registry
  - entity-partner-management
tags:
  - partner-management
  - architecture
  - fastapi
  - keycloak
  - audit
  - cryptography
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 14e72769fb40be0d0535a00c2b5ecbe4c0a2bc00c0efde84b89776d8b2870de7
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/partner-management/technical-architecture
---
## Origin

GitBook page at `gitbook/platform/platform-services/partner-management/technical-architecture.md`, part of the OpenG2P platform-services documentation.

## Summary

Partner Management follows the national-social-registry split-backend pattern: one `openg2p-partner-management-api` Python package is built into two distinct images — `staff-portal-api` (Keycloak-JWT-gated, admin operations) and `partner-api` (public, unauthenticated key-fetch only) — both running the same migrations against a single shared PostgreSQL database. The UI is a Next.js App Router frontend acting as a backend-for-frontend; it proxies authentication through the shared `commons-services-iam-staff-portal-api` and forwards domain calls as Bearer-token requests so the JWT never reaches browser JavaScript. The data model has three tables (`pm_partners`, `pm_partner_keys`, `pm_partner_requests`) with UUID PKs, and uses JSONB for key material. Auditability is implemented at two layers: an atomic local ledger (`pm_audit_events`) written in the same DB transaction as each change, and a fire-and-forget forward to the central Audit Manager CloudEvent endpoint. Other modules consume partner keys through a `PartnerMgmtKeyStore` in `openg2p-fastapi-common`, which caches keys in-process and resolves them via the unauthenticated partner-api — integration is config-only, requiring no application code changes.

## Key claims

- Two API deployables (`staff-portal-api`, `partner-api`) are built from the same Python package with different entrypoints; both run the same idempotent migrations.
- `staff-portal-api` requires a Keycloak `partner_manager` client role under the `<release>-staff-portal` client, provisioned by `keycloak-init`.
- The staff-portal-ui is a Next.js BFF; login/profile proxy through `commons-services-iam-staff-portal-api`; domain API calls go via `/api/pm/*` with server-side Bearer forwarding; the token never reaches browser JavaScript.
- Three database tables: `pm_partners`, `pm_partner_keys`, `pm_partner_requests`; UUID string PKs; JSONB columns (falls back to JSON for SQLite in tests).
- Key material is validated at request-creation time and stored in `proposed_keys`; approval is a deterministic apply of that pre-validated material.
- `get_servable_keys(partner_id)` returns valid keys only for an `active` partner; `None` maps uniformly to `404 not available`.
- The local audit ledger (`pm_audit_events`) is append-only, written atomically with the state change, and is deliberately kept as the guaranteed system-of-record independent of the central Audit Manager.
- Audit Manager integration is config-gated (`AUDIT_ENABLED` + `AUDIT_MANAGER_URL`) and non-blocking (fire-and-forget); a down Audit Manager never fails or delays a request.
- Consumer modules opt in via two env vars (`<PREFIX>_CRYPTO_BACKEND=partner-mgmt`, `<PREFIX>_PARTNER_MGMT_API_URL`) and no application code changes; the `PartnerMgmtKeyStore` handles caching, rotation detection via unknown `kid`, fail-safe with last-known-good keys bounded by a hard TTL, and negative-caching for disabled/unknown partners.
- Both backend images track `openg2p-fastapi-common` at the `develop` git ref by default, pinnable to a release tag via the `FASTAPI_COMMON_REF` build-arg.

## Terminology introduced

- **staff-portal-api** — the Keycloak-JWT-gated FastAPI service handling partner onboarding, approvals, and admin operations.
- **partner-api** — the public (unauthenticated), in-cluster FastAPI endpoint for key fetch only; no admin surface exposed.
- **partner_manager** — Keycloak client role required on the staff JWT to access the staff-portal-api.
- **PartnerMgmtKeyStore** — the in-process key cache in `openg2p-fastapi-common` (`crypto_backend="partner-mgmt"`) that resolves and caches partner public keys from the partner-api.
- **pm_audit_events** — local, append-only audit ledger table; records actor, timestamp, entity, request id, and before→after summary; atomic with each state change.
- **proposed_keys** — the pre-validated key material stashed in a partner request at submission time, so approval is a cheap deterministic apply.
- **FASTAPI_COMMON_REF** — build-arg / workflow input that pins the `openg2p-fastapi-common` git ref used for image builds.
- **national-social-registry pattern** — the architectural convention of splitting one package into staff-facing and public-facing deployables sharing a single database, reused across OpenG2P services.

## Cross-references

- OpenG2P FastAPI Common (`openg2p-fastapi-common`) — shared framework providing `Initializer`, `BaseController`, `BaseService`, async SQLAlchemy 2.0, settings system, error envelope, and `PartnerMgmtKeyStore`.
- `openg2p-fastapi-auth` — companion library providing `JwtBearerAuth` JWT validation against the Keycloak staff realm.
- Commons IAM staff-portal-api (`commons-services-iam-staff-portal-api`) — shared login/profile service; BFF proxies authentication through it.
- Audit Manager — central OpenG2P platform service receiving CloudEvents (`POST /v1/auditmanager/events`) from the staff-portal-api middleware.
- Keycloak (staff realm) — identity provider for staff authentication; `keycloak-init` provisions the `<release>-staff-portal` client and `partner_manager` role.
- G2P Bridge, Consent Manager — named as example consumers of the partner-api key-fetch via `PartnerMgmtKeyStore`.

## Notes for synthesis

- The two-layer audit design (local ledger + central Audit Manager) is explicitly described as a deliberate divergence from the OpenG2P reference architecture, justified by PM's low-volume, high-sensitivity change set. Entity page should capture this rationale.
- The `partner-api` is described as "fail-closed" — the key-fetch cache serves last-known-good keys up to a hard TTL, then fails closed. This bounded-availability behaviour is architecturally significant and should appear in the entity's state/lifecycle or public-surface characterisation.
- The consent-manager integration is noted as separate from the standard `PartnerMgmtKeyStore` path (it keys on `audience` and uses its own model); entity synthesis should flag this as a variant integration pattern.
- The document references the OpenG2P FastAPI Common JWS crypto documentation (`../../architecture/openg2p-fastapi-common/README.md#jws-crypto`) as the full backend/cache reference — that source should be ingested to fill gaps in the `PartnerMgmtKeyStore` behaviour description.
