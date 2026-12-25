---
title: Consent Manager
type: entity
slug: entity-consent-manager
commit_sha: 727bbbc29f6a561da26576fb45db5dd6db24a6cb
sources:
  - raw/repos/consent-manager/README.md
  - raw/repos/consent-manager/docker-compose.yml
  - >-
    raw/repos/consent-manager/backend/src/openg2p_consent_manager/controllers/__init__.py
  - >-
    raw/repos/consent-manager/backend/src/openg2p_consent_manager/controllers/assisted_views.py
  - >-
    raw/repos/consent-manager/backend/src/openg2p_consent_manager/controllers/consent_verification_controller.py
  - >-
    raw/repos/consent-manager/backend/src/openg2p_consent_manager/controllers/decisions_controller.py
  - >-
    raw/repos/consent-manager/backend/src/openg2p_consent_manager/controllers/lifecycle_controller.py
  - >-
    raw/repos/consent-manager/backend/src/openg2p_consent_manager/controllers/partner_portal_controller.py
  - >-
    raw/repos/consent-manager/backend/src/openg2p_consent_manager/controllers/staff_consent_controller.py
  - >-
    raw/repos/consent-manager/backend/src/openg2p_consent_manager/controllers/subject_controller.py
  - >-
    raw/repos/consent-manager/backend/src/openg2p_consent_manager/controllers/verification_controller.py
  - >-
    raw/repos/consent-manager/backend/src/openg2p_consent_manager/controllers/wellknown_controller.py
related: []
tags:
  - consent
  - gdpr
  - policy-decision-point
  - partner-management
  - keycloak
  - fastapi
  - python
  - exchange
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/consent-manager/blob/727bbbc29f6a561da26576fb45db5dd6db24a6cb/README.md
  - >-
    https://github.com/OpenG2P/consent-manager/blob/727bbbc29f6a561da26576fb45db5dd6db24a6cb/docker-compose.yml
  - >-
    https://github.com/OpenG2P/consent-manager/blob/727bbbc29f6a561da26576fb45db5dd6db24a6cb/backend/src/openg2p_consent_manager/controllers/__init__.py
  - >-
    https://github.com/OpenG2P/consent-manager/blob/727bbbc29f6a561da26576fb45db5dd6db24a6cb/backend/src/openg2p_consent_manager/controllers/assisted_views.py
  - >-
    https://github.com/OpenG2P/consent-manager/blob/727bbbc29f6a561da26576fb45db5dd6db24a6cb/backend/src/openg2p_consent_manager/controllers/consent_verification_controller.py
  - >-
    https://github.com/OpenG2P/consent-manager/blob/727bbbc29f6a561da26576fb45db5dd6db24a6cb/backend/src/openg2p_consent_manager/controllers/decisions_controller.py
  - >-
    https://github.com/OpenG2P/consent-manager/blob/727bbbc29f6a561da26576fb45db5dd6db24a6cb/backend/src/openg2p_consent_manager/controllers/lifecycle_controller.py
  - >-
    https://github.com/OpenG2P/consent-manager/blob/727bbbc29f6a561da26576fb45db5dd6db24a6cb/backend/src/openg2p_consent_manager/controllers/partner_portal_controller.py
  - >-
    https://github.com/OpenG2P/consent-manager/blob/727bbbc29f6a561da26576fb45db5dd6db24a6cb/backend/src/openg2p_consent_manager/controllers/staff_consent_controller.py
  - >-
    https://github.com/OpenG2P/consent-manager/blob/727bbbc29f6a561da26576fb45db5dd6db24a6cb/backend/src/openg2p_consent_manager/controllers/subject_controller.py
  - >-
    https://github.com/OpenG2P/consent-manager/blob/727bbbc29f6a561da26576fb45db5dd6db24a6cb/backend/src/openg2p_consent_manager/controllers/verification_controller.py
  - >-
    https://github.com/OpenG2P/consent-manager/blob/727bbbc29f6a561da26576fb45db5dd6db24a6cb/backend/src/openg2p_consent_manager/controllers/wellknown_controller.py
input_hash: 9ac76a33d30d967b8d7ff94ff2a449fceb4e836d5bc17fa8022a883b4fe9f1c6
---
## Purpose

The Consent Manager is the OpenG2P service that governs data-sharing consent across the ecosystem. It owns the full consent lifecycle — from an initial consent request through subject authentication, approval or denial, and eventual revocation — and acts as the Policy Decision Point (PDP) for data-access enforcement at registries. When a registry (the PEP) receives a request to share a subject's data, it calls the CM's `/validate` endpoint, which evaluates the partner-signed consent JWS or stored consent against the partner's scope policy in Partner Management, intersects effective scopes, records a decision, and returns a permit or deny with reason code. The CM also supports assisted consent scenarios, in which a partner user initiates and submits a consent request on behalf of a subject (who may then authenticate via eSignet), and a staff workflow in which approvers review the uploaded evidence before the consent is activated.

## Public surface

~30 routes across 8 controllers, split across three distinct trust realms:

**Verification API (partner-facing, no Keycloak)** — the registry/PEP hot path. Trust comes from the partner-signed consent JWS itself (key registered in Partner Management) or, for consent-token mode, from a CM-issued receipt JWS. Registry-to-CM transport is secured at the network layer (Istio mTLS / network policy). Operates in several modes: standard JWS validation, stored-consent lookup by ID, subject-based lookup, Agri Stack exchange mode (issues short-lived consent tokens), and caller-terms mode (the calling composite sets the purpose and scope ceiling rather than reading PM policy). The `/validate` endpoint is the most semantically rich surface in the codebase — its inline docstring is the clearest specification of the PDP rules. JWKS endpoint (`/.well-known/jwks.json`) is public so any party can verify CM-issued receipts without calling the CM.

**Partner Portal API (Keycloak partner realm)** — driven by partner users authenticated against the partner Keycloak realm. Every call is scoped to the token's `partner_id`; another partner's resource is a 404. Covers two assisted-consent scenarios: the evidence-based ("paper form") path where the partner uploads a signed form for staff review, and the in-session confirmation path where the subject authenticates via eSignet and immediately approves. Routes span the full assisted lifecycle: create request, evidence upload/download/delete, submit, cancel, subject-auth start/status/callback, consent list, receipt, and packaged consent record (a CM-signed ZIP for the partner's own records).

**Staff API (Keycloak staff realm, approver + admin roles)** — verification inbox: list/get pending assisted requests with evidence, approve or reject them. Admin-only audit: `GET /consent/v1/decisions` with partner/decision filter. Direct consent access: get a consent by ID with full evidence and revocation history, download its receipt, and perform staff-initiated revocations (for when a subject asks the operating organisation rather than self-service).

**Lifecycle API (authenticated callers)** — programmatic consent origination: create a consent request, optionally authenticate the subject via ID token, approve (producing a ConsentArtefact), deny, or revoke an existing artefact. Intended for service-to-service and staff-portal-backend use rather than direct partner access.

**Subject API (`/consent/v1/my`)** — GDPR data-subject self-service: list own consents, get one, download a receipt, self-revoke. Caller is authenticated as the subject; revocation is subject-scoped with 403 on mismatch.

No OpenAPI spec file was present in the ingested source files. The controller `__init__.py` and each controller's `add_api_route` calls are the canonical route list; see `Where to read deeper`.

Notable surfaces worth calling out individually:
- `POST /consent/v1/validate` — the PDP hot path. Semantically dense; handles JWS consents, stored-consent lookups, subject-based lookups, exchange/token mode, and caller-terms mode. The docstring in `verification_controller.py` is the normative spec.
- `POST /consent/v1/partner-portal/consent-requests/{id}/confirm` — the in-session confirmation endpoint for scenario 0 (eSignet-authenticated subject gives consent immediately, no staff approval step needed).
- `GET /.well-known/jwks.json` — public key publication so downstream parties can verify CM-issued consent tokens without trusting the network.

## Data model

No migration files were present in the ingested structural files; the shape below is inferred from controller schemas and service names. See `Where to read deeper` for schema files if ingested later.

- **ConsentRequest** — the origination record. Created by `LifecycleController` or `PartnerPortalController`; represents the subject's intent to grant before they have acted. Carries subject identity (type + value), purpose, requested scopes/grants (data controller + scopes), validity bounds, and status.
- **ConsentArtefact** — the granted consent. Created from an approved ConsentRequest; this is the object presented (as a JWS or by ID) at `/validate`. Carries effective_data_scopes (the intersection of requested and policy), validity, assurance level, and revocation timestamp when revoked.
- **AssistedConsentRequest** — the partner-portal variant of a ConsentRequest. Adds `partner_audience`, status values specific to the assisted workflow (`pending_verification`, `cancelled`), and links to evidence and subject-auth records.
- **Evidence** — uploaded files (e.g., a scanned signed form) attached to an AssistedConsentRequest. Stored as binary with filename and content_type; download requires fetching bytes from storage.
- **SubjectAuthContext** — the result of a subject authenticating via eSignet during the partner-portal flow. Linked to the AssistedConsentRequest; carries `auth_method`, `token_validated`, and an `id` used by staff to confirm authenticity.
- **ConsentReceipt** — a signed JSON document produced on the first successful `/validate` permit for a consent. Idempotent per (`jti`, `data_controller`): a repeated validation call returns the stored decision and receipt rather than creating a new one.
- **DecisionLog** — the audit row written for every `/validate` call (permit or deny). Queryable by admin via `GET /consent/v1/decisions`.
- **Revocation** — revocation records stored separately from the artefact status, allowing a full revocation history (multiple revocations possible, e.g. staff-recorded subject requests). Linked to the ConsentArtefact.

Non-obvious relationship: a ConsentArtefact may have no ConsentRequest if it was created by a path that bypasses the request lifecycle (e.g., a partner-signed JWS validated via `/validate` and stored). The `consent_request_id` FK is nullable.

## Rationale

The split between the partner API and staff/lifecycle API reflects fundamentally different trust models. The partner API cannot rely on Keycloak because the calling party (a registry) is a machine, not a user; trust is instead embedded in the cryptographically signed consent object. The staff API does use Keycloak because it involves human approvers and their actions are audited.

The three consent origination scenarios (direct lifecycle/self-service, partner-portal assisted with staff verification, partner-portal in-session with eSignet confirmation) reflect the operational realities of programs where subjects may be low-literacy or remotely located and need a field agent (the partner user) to mediate. The assisted scenario with evidence upload and staff approval models a paper-based fallback.

Replay protection per (`jti`, `data_controller`) — rather than simply per `jti` — is a deliberate choice that enables a consent to be presented at multiple registries (each getting its own decision and receipt) without being treated as a replay attack.

The Agri Stack exchange/caller-terms mode is an opt-in extension; by default it is off. Its design — where the calling Composite sets purpose and scope ceiling rather than the CM reading PM policy — inverts the normal trust flow and is gated by a `receipt_presenters` allow-list to prevent arbitrary callers from bypassing partner policy.

Sources are silent on why the frontend is included in this repo rather than a separate UI repo. Confidence on rationale is medium; an admin with access to design documents should fill gaps.

## State and lifecycle

**ConsentRequest (self-service / lifecycle API)**:
`created` → *(optional)* `authenticated` → `approved` / `denied`

Approval produces a ConsentArtefact; denial terminates the request. The `authenticate` step records an ID-token verification result without changing request status (the status transitions only on approve/deny).

**AssistedConsentRequest (partner-portal)**:
`draft` → `submitted` → `pending_verification` → `approved` / `rejected` / `cancelled`

Partners build up the request (uploading evidence, starting subject auth) in `draft`; `submit` moves it to the staff queue. Staff can approve or reject; partners can cancel at any `draft`/`submitted` state. The in-session confirmation path (scenario 0) skips `pending_verification`: on `confirm`, the request is approved immediately if the eSignet token validates.

**ConsentArtefact**:
`active` → `revoked`

Revocation can originate from the subject (self-service or staff-initiated on subject's request) or from a service caller. The `originated_by` field records the initiating party. A revoked artefact causes `/validate` to return `deny` with reason `revoked`.

**Verification decision (not persisted as status, logged in DecisionLog)**:
`permit` (with effective_data_scopes, receipt_id, optional consent tokens) / `deny` (with reason_code and detail)

Known deny reason codes visible in the docstring: `malformed_object`, `unknown_partner`, `policy_unavailable`, `controller_not_granted`, `subject_mismatch`, `revoked`, `expired`, `not_yet_valid`, `partner_mismatch`, `partner_consent_not_accepted`, `receipt_presenter_not_allowed`, `receipt_issuer_not_trusted`, `purpose_not_allowed`, `scope_exceeds_policy`, `subject_not_allowed`, `validity_exceeds_policy`, `signature_invalid`, `caller_terms_not_allowed`, `consent_not_found`, `unknown_consent`.

## Dependencies

**Internal (other OpenG2P services)**:
- **Partner Management** — the CM reads partner scope policies (per partner + data controller) from PM, with a cache; if PM is unreachable and nothing is cached, verification denies with `policy_unavailable`. Also the source for partner public keys used to verify consent JWS signatures.
- **eSignet** — subject national-ID authentication in the partner-portal flow. The CM initiates the OIDC-style redirect, handles the callback, and validates the returned ID token.

**External**:
- **PostgreSQL 16** — primary data store; all consent state is in one database (`consent_manager_db`).
- **Keycloak** — two realms: `staff` (approvers, admins) and `partner` (partner users). Auth can be disabled for local dev via `CONSENT_MANAGER_AUTH_ENABLED=false`.
- **Object/file storage** — inferred from `evidence_bytes(evidence)` being an async call separate from the evidence metadata; likely an S3-compatible store or filesystem volume, but the ingested files do not confirm this.
- **openg2p-fastapi-common** — base `BaseController` class and common patterns shared across OpenG2P Python services.

## Cross-layer flows

- Consent verification (registry/PEP calls `/validate` → CM evaluates JWS against PM policy → permit/deny + receipt) — no flow page exists yet.
- Assisted consent origination (partner user creates request → uploads evidence → submits → staff approves → ConsentArtefact created) — no flow page exists yet.
- In-session consent confirmation (partner user starts eSignet → subject authenticates → CM validates token → immediate approval on confirm) — no flow page exists yet.
- Subject self-service revocation (subject calls `/my/consents/{id}/revoke` → CM marks artefact revoked → subsequent `/validate` denies) — no flow page exists yet.

## Deployment shape

Three services (see `docker-compose.yml`):
- **db** — PostgreSQL 16, single instance. Database name `consent_manager_db`. Healthchecked before backend starts.
- **backend** — Python FastAPI application on port 8000. Worker count configurable via `CONSENT_MANAGER_NO_OF_WORKERS` (default 4 in compose). Auth enabled/disabled by `CONSENT_MANAGER_AUTH_ENABLED`. In production, requires a `.p12` signing key and Keycloak realm configuration (see `backend/.env.example` for the full config surface).
- **frontend** — React/Next.js (or similar) served via Nginx on port 3000, proxying to the backend.

No Helm chart or Kubernetes manifests were present in the ingested files; production topology beyond this compose is not visible from the structural files.

## Where to read deeper

- [`raw/repos/consent-manager/backend/src/openg2p_consent_manager/controllers/verification_controller.py`](https://github.com/OpenG2P/consent-manager/blob/develop/backend/src/openg2p_consent_manager/controllers/verification_controller.py) — the most information-dense file: the full normative PDP spec is in the `_VALIDATE_DESCRIPTION` docstring. Read this first to understand the validation logic.
- [`raw/repos/consent-manager/backend/src/openg2p_consent_manager/controllers/partner_portal_controller.py`](https://github.com/OpenG2P/consent-manager/blob/develop/backend/src/openg2p_consent_manager/controllers/partner_portal_controller.py) — full route table for the assisted consent scenarios; comments on each `route()` call clarify scenario semantics.
- [`raw/repos/consent-manager/backend/src/openg2p_consent_manager/controllers/lifecycle_controller.py`](https://github.com/OpenG2P/consent-manager/blob/develop/backend/src/openg2p_consent_manager/controllers/lifecycle_controller.py) — origination flow state machine visible from route/method structure.
- [`raw/repos/consent-manager/docker-compose.yml`](https://github.com/OpenG2P/consent-manager/blob/develop/docker-compose.yml) — runtime shape, environment variables, and service dependencies.
- `raw/repos/consent-manager/backend/.env.example` (not ingested) — full configuration surface for production auth and signing key setup.
- GitBook `openg2p-documentation/consent-management/` — design, API, development, and deployment documentation (the README explicitly defers to it).
