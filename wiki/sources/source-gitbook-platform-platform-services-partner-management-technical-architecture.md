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
  - fastapi
  - keycloak
  - data-model
  - audit
  - cryptography
  - policy
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: 1489f9d443eb1a8c3e1de928c298717b10d318a463d920ef45f6b01aebc5f37b
source_urls:
  - >-
    https://docs.openg2p.org/platform/platform-services/partner-management/technical-architecture
---
## Origin

GitBook documentation page at `gitbook/platform/platform-services/partner-management/technical-architecture.md`, part of the OpenG2P platform services documentation.

## Summary

Partner Management follows the national-social-registry pattern, splitting its backend into two deployable services (`staff-portal-api` and `partner-api`) that share a single Python package (`openg2p-partner-management-api`) and a single PostgreSQL database. The staff-portal-api handles onboarding and approvals behind Keycloak staff-realm JWT authentication with the `partner_manager` role, while the partner-api serves key and policy fetch endpoints to other modules with no authentication (internal gateway only). Both are built on `openg2p-fastapi-common`. A five-table data model covers partners, keys, policies, requests, and an append-only audit ledger; the audit design deliberately layers a local ledger (atomic with every state change) over the platform-wide Audit Manager. Consumers use an in-process cache (`PartnerMgmtKeyStore`) that is configured with two environment variables and requires no application code changes.

## Key claims

- Two API deployables (`staff-portal-api`, `partner-api`) are built from the **same Python package** with different entrypoints; both run the same migrations against the shared database.
- The staff-portal-ui is a Next.js BFF: it proxies auth through `commons-services-iam-staff-portal-api` using httpOnly cookies; the access token never reaches browser JavaScript.
- Staff-portal-api requires Keycloak client role `partner_manager` under the `<release>-staff-portal` client; `keycloak-init` provisions this role.
- The partner-api's key/policy fetch endpoints carry **no authentication** and are intended for in-cluster, internal-gateway use only.
- Five database tables: `pm_partners`, `pm_partner_keys`, `pm_partner_policies`, `pm_partner_requests`, `pm_audit_events`. All use UUID string PKs. No rows are ever deleted (revoked keys and superseded policies are retained).
- Policy rows have exactly one of `data_controller` or `use_case` set; status cycles through `pending → active → superseded / rejected / revoked`. Only one pending change per policy key is allowed at a time.
- Key material is validated and stored in the request's `proposed_keys` at request-creation time, making approval a cheap, deterministic apply.
- `get_servable_keys(partner_id)` returns `None` (mapped to 404) for non-active partners or keys outside their validity window.
- Policy fetch maps an unknown/non-active partner or no matching active policy to a uniform `404 PM-POLICY-404`; default cache TTL is 60 seconds.
- Two-layer audit: (1) `pm_audit_events` — append-only, written in the **same DB transaction** as every state change, never lossy; (2) Audit Manager — fire-and-forget CloudEvent (`POST /v1/auditmanager/events`), config-gated (`AUDIT_ENABLED` + `AUDIT_MANAGER_URL`), never blocks a request.
- The local audit ledger is described as a **deliberate divergence** from the central-only OpenG2P reference, justified by PM's low-volume, high-sensitivity change set.
- Consumers opt in to partner key verification via two env vars (`<PREFIX>_CRYPTO_BACKEND=partner-mgmt`, `<PREFIX>_PARTNER_MGMT_API_URL=...`); `PartnerMgmtKeyStore` in `openg2p-fastapi-common` handles all caching, rotation (unknown `kid` triggers refresh), fail-closed on hard TTL expiry, and negative-caching.
- The images track `openg2p-fastapi-common` at the `develop` git ref by default, pinnable to a release tag via `FASTAPI_COMMON_REF` build-arg.

## Terminology introduced

- **staff-portal-api** — the Partner Management deployable serving staff onboarding/approval workflows; requires `partner_manager` Keycloak role.
- **partner-api** — the Partner Management deployable serving key and policy fetch to other modules; no authentication, internal gateway only.
- **`openg2p-partner-management-api`** — the single Python package both API deployables are built from.
- **`partner_manager` role** — Keycloak client role required by the staff-portal-api; provisioned by `keycloak-init`.
- **`PartnerMgmtKeyStore`** — in-process cache in `openg2p-fastapi-common` that fetches partner keys from the partner-api and caches them, honouring `Cache-Control`.
- **`pm_audit_events`** — append-only local audit ledger written atomically with every state change.
- **`get_servable_keys`** — function returning currently-active, valid keys for an active partner only; returns `None` otherwise.
- **`PM-POLICY-404`** — the uniform 404 error code returned when a policy lookup finds no active policy for a partner.
- **`FASTAPI_COMMON_REF`** — build-arg / workflow input controlling which git ref of `openg2p-fastapi-common` the images track.
- **fail-closed** — the partner-api's behaviour: on hard TTL expiry with PM unreachable, verification fails (denies access) rather than allowing through stale keys.

## Cross-references

- `openg2p-fastapi-common` — shared FastAPI framework underpinning both backend services; provides `Initializer`, `BaseController`, `BaseService`, `Settings`, async SQLAlchemy 2.0, `JwtBearerAuth`, and the `PartnerMgmtKeyStore` crypto backend.
- `openg2p-fastapi-auth` — companion library providing JWT Bearer auth (`JwtBearerAuth`) used by staff-portal-api.
- `commons-services-iam-staff-portal-api` — shared IAM service handling OIDC login/profile/logout proxy for the staff-portal-ui.
- Audit Manager — platform-level service receiving CloudEvents from staff-portal-api for cross-service forensic audit trail.
- Consent Manager — referenced as a consumer of the policy fetch API (uses `audience`-based keying and its own model).
- G2P Bridge — referenced as an example consumer of `PartnerMgmtKeyStore`.
- Composite (Exchange) — referenced as a consumer of the policy fetch API.
- National Social Registry — the architectural pattern that Partner Management follows for its two-deployable, shared-package, shared-DB split.

## Notes for synthesis

- The description of the partner-api as "fail-closed, cached" in the architecture diagram warrants synthesis attention: fail-closed applies to the consumer-side `PartnerMgmtKeyStore` (hard TTL then deny), not to the partner-api itself (which is stateless).
- The `pm_partner_policies` table schema embeds business rules (exactly one of `data_controller`/`use_case`, one-pending-per-key constraint) that are enforced at application level, not via DB constraints — worth flagging in an entity page for data integrity notes.
- The Consent Manager's integration is called out as a "separate integration" from the standard `PartnerMgmtKeyStore` path; the entity synthesis pass should note this divergence and link to the integration doc.
- The `FASTAPI_COMMON_REF` defaulting to `develop` (not a pinned release) is a supply-chain risk worth surfacing in deployment guidance.
- The two-layer audit design (local ledger + Audit Manager) is explicitly described as a deliberate divergence from the OpenG2P reference architecture; the entity page should capture the stated rationale (low-volume, high-sensitivity).

## Links in the source

- [openg2p-fastapi-common](https://github.com/OpenG2P/openg2p-fastapi-common)
