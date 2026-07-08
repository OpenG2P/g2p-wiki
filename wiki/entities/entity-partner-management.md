---
title: Partner Management
type: entity
slug: entity-partner-management
commit_sha: c886641bc0f826f8b68759c073aeed5bcfda476a
sources:
  - raw/repos/partner-management/README.md
  - >-
    raw/repos/partner-management/core/api/src/openg2p_partner_management_api/controllers/__init__.py
  - >-
    raw/repos/partner-management/core/api/src/openg2p_partner_management_api/controllers/admin_partner_controller.py
  - >-
    raw/repos/partner-management/core/api/src/openg2p_partner_management_api/controllers/admin_request_controller.py
  - >-
    raw/repos/partner-management/core/api/src/openg2p_partner_management_api/controllers/key_fetch_controller.py
related:
  - entity-national-social-registry
  - entity-openg2p-iam-service
  - entity-openg2p-staff-portal-ui
tags:
  - partner-management
  - key-management
  - public-key
  - cryptography
  - platform-service
  - fastapi
  - python
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/partner-management/blob/c886641bc0f826f8b68759c073aeed5bcfda476a/README.md
  - >-
    https://github.com/OpenG2P/partner-management/blob/c886641bc0f826f8b68759c073aeed5bcfda476a/core/api/src/openg2p_partner_management_api/controllers/__init__.py
  - >-
    https://github.com/OpenG2P/partner-management/blob/c886641bc0f826f8b68759c073aeed5bcfda476a/core/api/src/openg2p_partner_management_api/controllers/admin_partner_controller.py
  - >-
    https://github.com/OpenG2P/partner-management/blob/c886641bc0f826f8b68759c073aeed5bcfda476a/core/api/src/openg2p_partner_management_api/controllers/admin_request_controller.py
  - >-
    https://github.com/OpenG2P/partner-management/blob/c886641bc0f826f8b68759c073aeed5bcfda476a/core/api/src/openg2p_partner_management_api/controllers/key_fetch_controller.py
---
## Purpose

Partner Management is the centralised public-key registry for the OpenG2P platform. It stores the identities of external third-party organisations ("partners") and their cryptographic public keys, and exposes those keys to other OpenG2P modules (g2p-bridge, consent-manager, and others) via a simple unauthenticated fetch API. The explicit goal is to prevent every module from maintaining its own partner table: any module that needs to verify a partner-signed payload fetches the key from here instead of keeping a local copy. A staff-facing admin portal handles the partner lifecycle — onboarding new partners, approving key rotations, and disabling compromised partners.

## Public surface

The service exposes two distinct API surfaces from one shared Python package (`openg2p-partner-management-api`):

**Staff-portal API** — ~12 endpoints in two groups, all gated by `PartnerManagerAuth` (Keycloak staff-realm JWT requiring the `partner_manager` role):
- *Admin: Partners* (`AdminPartnerController`) — GET endpoints for listing and inspecting partners, their keys, and their audit trail; POST endpoints to toggle partner status (`/disable`, `/enable`). Read-heavy; state changes are verbs, not REST updates.
- *Admin: Partner Requests* (`AdminRequestController`) — POST to file new `onboarding` or `key-update` requests; GET to browse and retrieve requests; POST to `/approve` or `/reject` a pending request. Approving materialises the keys; rejecting blocks them.

**Partner API** — 3 unauthenticated GET endpoints (`KeyFetchController`), intentionally cluster-internal:
- `/keys/{partner_id}` — all active keys for a partner as a list.
- `/keys/{partner_id}/{kid}` — a single key by key ID.
- `/keys/{partner_id}/jwks.json` — the partner's active keyset as a JWKS document.

All key-fetch responses set `Cache-Control: public, max-age=<configurable>`. The API is fail-closed: unknown partners, non-active partners, and partners with no valid keys all return the same uniform 404 "not available" — callers cannot distinguish these states or enumerate which partners exist.

Accepted key formats on ingestion: PEM (SubjectPublicKeyInfo or X.509 certificate) or JWK. Stored canonically as PEM. Supported algorithms: RS256, ES256, EdDSA — the union of what g2p-bridge and consent-manager verify.

## Data model

Four logical entities, all owned by this service:

- **Partner** — identity record keyed by an admin-supplied `partner_id`. Carries status (`created`, `active`, `disabled`). The administrative unit for access control.
- **PartnerKey** — a single public key bound to a Partner. Carries `kid`, algorithm, and PEM. Multiple active keys per partner are supported to allow zero-downtime rotation. Lifecycle: `active → revoked`.
- **Request** — a workflow record for a pending change: either `onboarding` (first-time partner creation with initial keys) or `key_update` (rotation). Carries a free-text description and review notes. Approving a request atomically applies the key changes; rejecting leaves the partner state unchanged.
- **AuditEvent** — immutable append-only log of actions on a partner (status transitions, request decisions, actor identity). Surfaced via the staff portal's audit endpoint; never mutated.

No migration file was provided in the input; see `Where to read deeper` for the DB schema source.

## Rationale

The central key store design eliminates the N-copies problem: before this service existed (or without it), every consuming module would need to import, store, and invalidate partner keys independently. Any compromise or rotation would require coordinated updates across modules. By making partner-key lookup a network call to one service, the platform gains a single revocation point — disabling a partner here immediately affects all consumers on their next key fetch.

The two-deployable split (staff-portal-api vs partner-api from one shared codebase) mirrors the pattern used in national-social-registry: the admin and module-facing traffic have different auth postures, different scaling needs, and different exposure surfaces. Keeping them as separate process entrypoints while sharing one DB and package avoids code duplication without merging the security boundaries.

The fail-closed enumeration-proof 404 on the key-fetch side is an explicit security decision noted in the controller docstring — partner existence is not a public fact.

## State and lifecycle

**Partner status**: `created → active → disabled`
- `created` is the initial state after an onboarding request is approved.
- `active` means keys are served to callers.
- `disabled` means the partner's key-fetch returns 404 "not available" to all callers, even if valid keys exist.
- A disabled partner can be re-enabled (`active`) by a staff action; this does not require a new request.

**PartnerKey status**: `active → revoked`
- Multiple `active` keys per partner are valid simultaneously (rotation window).
- Revoking a key removes it from key-fetch responses immediately.

**Request status**: `pending → approved | rejected`
- `onboarding` requests, when approved, create the Partner record and its initial keys in one step.
- `key_update` requests, when approved, add or replace keys on an existing partner.
- Rejected requests have no effect on partner or key state.

## Dependencies

**Internal (OpenG2P)**:
- `openg2p_fastapi_common` and `openg2p_fastapi_auth_models` — shared FastAPI base classes and auth credential models (OpenG2P commons layer).
- `commons-services-iam-staff-portal-api` — the shared IAM staff-portal login service; the UI's `IAM_URL` points here, exactly as national-social-registry wires it.
- g2p-bridge and consent-manager are downstream consumers of the partner-api, not dependencies.

**External**:
- PostgreSQL — single shared database for both staff-portal-api and partner-api deployables.
- Keycloak (staff realm) — JWT issuer for the staff-portal-api; the `partner_manager` role is checked on every admin endpoint.

## Cross-layer flows

- Partner onboarding flow (staff files request → admin approves → partner + keys created → consumers can fetch) — no flow page exists yet.
- Key rotation flow (staff files key-update request → admin approves → new key active alongside old → consumers rotate → old key revoked) — no flow page exists yet.
- Module key-verification flow (g2p-bridge or consent-manager fetches `/keys/{partner_id}` → verifies partner-signed payload) — no flow page exists yet.

## Deployment shape

Three containers: `staff-portal-api`, `partner-api`, and `staff-portal-ui` (Next.js, AWE branding). Staff-portal-api and partner-api share one PostgreSQL database and one Python package, deployed as separate pods. The UI is a static Next.js app that calls only the staff-portal-api.

Helm chart is at `deployment/charts/partner-management`. Dockerfiles at `docker/` (one per container). CI runs docker build, helm publish, and tests via `.github/` workflows.

## Where to read deeper

- `raw/repos/partner-management/README.md` — authoritative overview of layout, concepts, key formats, and the two-API split.
- `raw/repos/partner-management/core/api/src/openg2p_partner_management_api/controllers/key_fetch_controller.py` — documents the fail-closed 404 contract and caching behaviour.
- `raw/repos/partner-management/core/api/src/openg2p_partner_management_api/controllers/admin_partner_controller.py` — staff partner management endpoints and status-toggle verbs.
- `raw/repos/partner-management/core/api/src/openg2p_partner_management_api/controllers/admin_request_controller.py` — request workflow endpoints (create, approve, reject).
- `deployment/charts/partner-management/` — Helm values and service topology (not in provided input; check repo directly).
- DB migrations — not provided in structural input; look for an `alembic/` or `migrations/` directory in `core/api/` for the authoritative schema.
