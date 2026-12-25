---
title: 'Partner Management: Technical Architecture'
type: source
slug: >-
  source-gitbook-platform-platform-services-partner-management-technical-architecture
sources:
  - >-
    gitbook/platform/platform-services/partner-management/technical-architecture.md
related: []
tags:
  - partner-management
  - architecture
  - authentication
  - data-model
  - audit
  - keycloak
  - fastapi
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 421c540ea78198d5ff8c4e948d95265f2df2ec8d43e4cd4ea98bb299d931e2c5
source_urls:
  - https://docs.openg2p.org/platform/platform-services/partner-management/technical-architecture
---
## Origin

GitBook documentation page at `gitbook/platform/platform-services/partner-management/technical-architecture.md`, covering the Partner Management service's components, staff authentication flow, data model, key/policy fetch paths, auditability design, and how other OpenG2P modules consume it.

## Summary

Partner Management is split into two deployables — `staff-portal-api` and `partner-api` — built from the same `openg2p-partner-management-api` Python package and sharing one PostgreSQL database. The staff-portal-api handles onboarding and approvals, gated by Keycloak staff-realm JWTs with the `partner_manager` role; the partner-api is an unauthenticated internal-gateway endpoint that serves key and policy fetches to other modules. Both are built on `openg2p-fastapi-common`. The data model comprises five append-only or immutable-on-delete tables: partners, public keys, access policies, requests, and an audit ledger. Auditability is layered: a local `pm_audit_events` table is written atomically with every change (always on, never drifts), while a non-blocking middleware ships events to the central Audit Manager for cross-platform correlation. Consumers integrate via a `PartnerMgmtKeyStore` in `openg2p-fastapi-common` that caches keys and policies in-process, so each service makes at most one HTTP call per partner per refresh window.

## Key claims

- The same `openg2p-partner-management-api` package is deployed twice with different entrypoints (`staff_portal_main` / `partner_main`); both run the same migrations against a shared database.
- Staff login is handled by the shared `commons-services-iam-staff-portal-api`; the staff-portal-ui is a Next.js BFF that proxies auth to that shared service and forwards `Bearer` tokens server-side, never exposing them to browser JavaScript.
- The `partner_manager` role is a client role under the `<release>-staff-portal` Keycloak client, provisioned by `keycloak-init`.
- Five tables use UUID string PKs: `pm_partners`, `pm_partner_keys`, `pm_partner_policies`, `pm_partner_requests`, `pm_audit_events`. Keys and policies are never deleted — revoked/superseded rows are kept.
- Policy rows carry exactly one of `data_controller` (scope policy) or `use_case` (use-case policy) set; the status lifecycle is `pending → active / rejected / superseded / revoked`.
- Key material is validated and normalised at request-creation time into `proposed_keys`, making approval a cheap deterministic apply — the same path a future AWE webhook would call.
- `get_servable_keys(partner_id)` returns active keys only for an `active` partner; `None` maps to a uniform `404 not available`.
- Policy fetch returns active policies only for an `active` partner; missing or inactive partner maps to a uniform `404 PM-POLICY-404`. Default `Cache-Control` for policies is 60 s (shorter than keys).
- The local `pm_audit_events` table is written in the same DB transaction as the change — it cannot be lost or drift. It powers the per-partner History view (`GET /partners/{partner_id}/audit`). Rows are never updated or deleted.
- Audit Manager integration is config-gated (`AUDIT_ENABLED` + `AUDIT_MANAGER_URL`) and fire-and-forget — a down Audit Manager never fails or delays a request.
- Consumer services opt in to the `PartnerMgmtKeyStore` via two env vars (`<PREFIX>_CRYPTO_BACKEND=partner-mgmt`, `<PREFIX>_PARTNER_MGMT_API_URL=...`) and stop seeding their own local `partner_keys` / `crypto_partner_certs` table.
- The cache honours PM's `Cache-Control`, refreshes on an unknown `kid`, serves last-known-good keys if PM is briefly unreachable (bounded by a hard TTL, then fails closed), and negative-caches disabled/unknown partners.
- JSONB is used on PostgreSQL; falls back to JSON on SQLite to allow the test suite to run without Postgres.

## Terminology introduced

- **staff-portal-api** — the FastAPI deployable that handles partner onboarding, approvals, and admin APIs; requires staff JWT + `partner_manager` role.
- **partner-api** — the FastAPI deployable that serves unauthenticated key and policy fetches to other modules in-cluster.
- **`partner_manager` role** — Keycloak client role required to access the staff-portal-api; provisioned by `keycloak-init`.
- **`PartnerMgmtKeyStore`** — the in-process cache in `openg2p-fastapi-common` that fetches and caches partner public keys from partner-api (`crypto_backend="partner-mgmt"` option).
- **fail-closed** — the partner-api's behaviour: after a bounded hard TTL with PM unreachable, the cache stops serving last-known-good keys and starts returning errors.
- **`pm_audit_events`** — the append-only local audit ledger written atomically with every domain change; powers the History view.
- **`FASTAPI_COMMON_REF`** — a build-arg / workflow input that pins which git ref of `openg2p-fastapi-common` the images track (defaults to `develop`).
- **AWE webhook** — referenced as a future approval path that would reuse the same deterministic apply logic used for human approvals.
- **`pm_partner_policies.revoke_policies`** — the column storing policy keys to revoke in a request (referred to as column `revoke` in the policies context).

## Cross-references

- `openg2p-fastapi-common` — shared FastAPI framework providing `Initializer`, `BaseController`, `BaseService`, `Settings`, async SQLAlchemy 2.0, `JwtBearerAuth`, and `PartnerMgmtKeyStore`.
- `openg2p-fastapi-auth` — companion library providing `JwtBearerAuth` for JWT validation against the staff realm.
- `commons-services-iam-staff-portal-api` — the shared IAM service handling login/OIDC callbacks for all staff portals.
- Keycloak — IdP for staff authentication (staff realm, `<release>-staff-portal` client).
- Audit Manager — platform-level central audit service receiving CloudEvents from partner-management and other services.
- Consent Manager — mentioned as a consumer of the policy-fetch API; noted as using its own key/audience model and a separate integration.
- G2P Bridge — example consumer that opts into `PartnerMgmtKeyStore` via `G2P_BRIDGE_` env prefix.
- National Social Registry — described as the architectural pattern Partner Management follows for the two-deployable split.
- OpenG2P AWE (Approval Workflow Engine) — referenced as a future integration path for the approval flow.
- Composite (Exchange) — mentioned as a consumer that enforces policies using the policy-fetch API.

## Notes for synthesis

- The source states the local `pm_audit_events` ledger is "a deliberate divergence from the (central-only) OpenG2P reference" — this is an explicit design decision worth capturing in an entity page's Rationale section.
- The partner-api is described as "no auth" / internal gateway only — synthesis passes should flag this in any entity page so operators understand it must not be exposed externally.
- Consent Manager key handling is explicitly carved out: "consent-manager keys on `audience` and uses its own model, so it is a separate integration." Entity synthesis for Consent Manager should not assume it uses `PartnerMgmtKeyStore`.
- The `FASTAPI_COMMON_REF` defaulting to `develop` is a notable build-time coupling — a potential risk if `develop` is updated between releases.
- The source cross-references `functional-specifications.md#access-policies` and `integration.md` in the same directory, and `../../architecture/openg2p-fastapi-common/README.md#jws-crypto` — these should be ingested as companion sources.

## Links in the source

- [openg2p-fastapi-common](https://github.com/OpenG2P/openg2p-fastapi-common)
