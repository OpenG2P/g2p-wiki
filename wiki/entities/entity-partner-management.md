---
title: Partner Management
type: entity
slug: entity-partner-management
commit_sha: 59ed0264b6eb71c654c79d054b23e8ac01a9b3a3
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
  - >-
    raw/repos/partner-management/core/api/src/openg2p_partner_management_api/controllers/policy_fetch_controller.py
related: []
tags:
  - partner-management
  - cryptographic-keys
  - jwks
  - policy
  - consent
  - request-review
  - authentication
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/partner-management/blob/59ed0264b6eb71c654c79d054b23e8ac01a9b3a3/README.md
  - >-
    https://github.com/OpenG2P/partner-management/blob/59ed0264b6eb71c654c79d054b23e8ac01a9b3a3/core/api/src/openg2p_partner_management_api/controllers/__init__.py
  - >-
    https://github.com/OpenG2P/partner-management/blob/59ed0264b6eb71c654c79d054b23e8ac01a9b3a3/core/api/src/openg2p_partner_management_api/controllers/admin_partner_controller.py
  - >-
    https://github.com/OpenG2P/partner-management/blob/59ed0264b6eb71c654c79d054b23e8ac01a9b3a3/core/api/src/openg2p_partner_management_api/controllers/admin_request_controller.py
  - >-
    https://github.com/OpenG2P/partner-management/blob/59ed0264b6eb71c654c79d054b23e8ac01a9b3a3/core/api/src/openg2p_partner_management_api/controllers/key_fetch_controller.py
  - >-
    https://github.com/OpenG2P/partner-management/blob/59ed0264b6eb71c654c79d054b23e8ac01a9b3a3/core/api/src/openg2p_partner_management_api/controllers/policy_fetch_controller.py
input_hash: 84abb7ef6c1e4a0b56c2eade85b57c5049c472dd6823ad3ce0b62f77c3940ec2
---
## Purpose

Partner Management is the trust-anchor registry for external systems that integrate with OpenG2P. It governs who may participate in data exchanges by: registering partner identities and their public cryptographic keys; recording what data access each partner is authorised to request (policies); and enforcing a human-in-the-loop approval workflow for all lifecycle changes (onboarding, key rotation, policy updates). Other OpenG2P modules — primarily the Consent Manager and Composite — call its unauthenticated cluster-internal endpoints at runtime to verify that a given partner is active, retrieve their public keys for signature verification, and check what data scopes they are permitted to request.

## Public surface

The API exposes two structurally distinct surfaces from four controllers:

**Admin surface** (authenticated via `PartnerManagerAuth` staff-realm token): covers partner browsing and status toggling (`AdminPartnerController`) and the full request lifecycle (`AdminRequestController`). All admin routes are GET/POST — no PUT or PATCH; state changes go through the request-review workflow rather than direct mutation. The metadata endpoint (`GET /metadata`) advertises the full set of allowed algorithms, status values, request types, and signing algorithms — it is the discovery contract for the UI.

**Public/cluster-internal surface** (no authentication; network-gated): two controllers serve public key material and partner policies to other OpenG2P services. Both are **fail-closed**: an unknown partner, a non-active partner, and a partner with no valid keys/policies all return the same 404 "not available" — callers cannot distinguish these states or enumerate partners. Both surfaces set `Cache-Control` headers keyed off configurable `max_age` values, so downstream services can cache without stampeding.

The catalogue endpoint (`GET /catalogue`) deserves special mention: it dynamically reads data scopes from configured registries and use cases from exchanges to populate policy forms in the UI. Sources that cannot be read return an `error` field rather than failing the whole response.

Full route signatures in `raw/repos/partner-management/core/api/src/openg2p_partner_management_api/controllers/`.

## Data model

The sources expose service and schema names but no migration files. The domain objects visible from the controllers and their roles are:

- **Partner** — the core identity record. Carries a `partner_id`, status (`active` / `disabled`), and an attached key list and policy list.
- **Key** — a public cryptographic key record owned by a partner. Has a `kid` (key ID) and a status lifecycle. Served in both native format and JWKS format.
- **Policy** — a scoped data-access authorisation record for a partner. Versioned (`name@major` addressing). Links a partner to specific data scopes (from a registry `data_controller`) or use cases (from an exchange). Active policy version is what is served externally; version history is preserved.
- **Request** — the pending-approval record for a lifecycle change. Three types: `onboarding` (new partner), `key-update` (key rotation), `policy` (new or changed policy). Carries submitter, reviewer, notes, and resolution status.
- **Audit event** — an append-only record of all state changes to a partner, queryable per partner.
- **Catalogue** — not a persisted table; a live aggregation of available data scopes and use cases pulled from configured external sources at request time.

Point at migration files (not present in structural input) for column-level detail.

## Rationale

The dual-surface design — authenticated admin vs. unauthenticated cluster-internal — reflects two different trust models operating simultaneously. Staff need to manage the registry with accountability; other services need to verify keys and policies at runtime with minimal latency and without coupling to auth infrastructure. The fail-closed, state-indistinguishable 404 on the public surface is an explicit security property: it prevents partner enumeration by indirect probing, which matters because knowing whether a given partner ID is active is itself sensitive.

The request-review workflow (rather than direct CRUD for lifecycle changes) reflects that partner onboarding and key rotation are consequential, audited events in a system that may carry beneficiary data. Requests create an audit trail and require a second actor to approve, which satisfies separation-of-duties requirements common in social protection deployments.

Policy versioning with `name@major` addressing suggests the system is designed for long-lived integrations where policies evolve but consuming services need to pin to a compatible version rather than silently receiving breaking changes.

Sources are silent on why a separate microservice was chosen over embedding partner management in the Consent Manager or Social Registry. Set confidence to `medium`.

## State and lifecycle

**Partner status:**
`active` → `disabled` (via admin disable endpoint, actor-logged)
`disabled` → `active` (via admin enable endpoint, actor-logged)
Disabling is immediately visible to key-fetch and policy-fetch callers (they receive 404). Re-enabling restores active key serving.

**Request status:**
`PENDING` (created by any admin) → `approved` (second admin approves, with optional notes) → effect materialised (partner created, key added, policy activated)
`PENDING` → `rejected` (second admin rejects, with optional notes) → no effect

**Key status:**
Enumerated in `KeyStatus` model; exact values not in structural files. The concept of "currently-valid keys" (used in `get_servable_keys`) implies at minimum `active` and some form of expired or revoked state.

**Policy status:**
Enumerated in `PolicyStatus`. `all_versions` flag on list endpoint implies older versions are retained and distinguishable from current active version.

## Dependencies

**Internal (OpenG2P):**
- Consent Manager — consumes `GET /policies/{partner_id}` and `GET /policies` to check what a given partner is authorised to request.
- Composite service — also consumes public policy and key fetch endpoints (mentioned in `PolicyFetchController` docstring).

**External:**
- Keycloak (or compatible OIDC IdP) — provides the staff realm tokens validated by `PartnerManagerAuth`.
- PostgreSQL (inferred from async service layer pattern) — primary data store for partners, keys, policies, requests, audit events.
- Configured data-scope catalogue sources (registries and exchanges) — polled at catalogue request time; no persistent coupling.

**Framework:**
- `openg2p_fastapi_common` — shared FastAPI base, `BaseController`, component registry pattern.

## Cross-layer flows

- Partner onboarding and key/policy activation flow (admin creates request → second admin approves → partner becomes active, keys become servable) — no flow page exists yet.
- Consent Manager policy check flow (Consent Manager calls `GET /policies/{partner_id}` before issuing or validating a consent token) — no flow page exists yet.

## Deployment shape

The structural files do not include a Dockerfile, helm chart, or docker-compose. From the monorepo layout (`core/api/`), this is a FastAPI service (`openg2p_partner_management_api`) likely packaged as a single container. The public key-fetch and policy-fetch routes are described as exposed on the "cluster-internal gateway", implying a network-layer split between the admin routes (external) and the public routes (internal mesh only).

Point at helm charts and Dockerfile (not present in structural input) for deployment values.

## Where to read deeper

- [`raw/repos/partner-management/core/api/src/openg2p_partner_management_api/controllers/key_fetch_controller.py`](https://github.com/OpenG2P/partner-management/blob/develop/core/api/src/openg2p_partner_management_api/controllers/key_fetch_controller.py) — fail-closed design, JWKS serving, cache-control strategy.
- [`raw/repos/partner-management/core/api/src/openg2p_partner_management_api/controllers/policy_fetch_controller.py`](https://github.com/OpenG2P/partner-management/blob/develop/core/api/src/openg2p_partner_management_api/controllers/policy_fetch_controller.py) — policy versioning filter syntax, catalogue-driven policy forms.
- [`raw/repos/partner-management/core/api/src/openg2p_partner_management_api/controllers/admin_partner_controller.py`](https://github.com/OpenG2P/partner-management/blob/develop/core/api/src/openg2p_partner_management_api/controllers/admin_partner_controller.py) — catalogue endpoint and metadata discovery contract.
- [`raw/repos/partner-management/core/api/src/openg2p_partner_management_api/controllers/admin_request_controller.py`](https://github.com/OpenG2P/partner-management/blob/develop/core/api/src/openg2p_partner_management_api/controllers/admin_request_controller.py) — request-review workflow, three request types.
