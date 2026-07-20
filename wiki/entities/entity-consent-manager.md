---
title: Consent Manager
type: entity
slug: entity-consent-manager
commit_sha: 954ee5f21b87245c3c5dfc2583552881f23d4f77
sources:
  - raw/repos/consent-manager/README.md
  - raw/repos/consent-manager/docker-compose.yml
  - >-
    raw/repos/consent-manager/backend/src/openg2p_consent_manager/controllers/__init__.py
  - >-
    raw/repos/consent-manager/backend/src/openg2p_consent_manager/controllers/awe_controller.py
  - >-
    raw/repos/consent-manager/backend/src/openg2p_consent_manager/controllers/decisions_controller.py
  - >-
    raw/repos/consent-manager/backend/src/openg2p_consent_manager/controllers/lifecycle_controller.py
  - >-
    raw/repos/consent-manager/backend/src/openg2p_consent_manager/controllers/partner_controller.py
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
  - pdp
  - policy
  - partner-management
  - awe
  - keycloak
  - fastapi
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/consent-manager/blob/954ee5f21b87245c3c5dfc2583552881f23d4f77/README.md
  - >-
    https://github.com/OpenG2P/consent-manager/blob/954ee5f21b87245c3c5dfc2583552881f23d4f77/docker-compose.yml
  - >-
    https://github.com/OpenG2P/consent-manager/blob/954ee5f21b87245c3c5dfc2583552881f23d4f77/backend/src/openg2p_consent_manager/controllers/__init__.py
  - >-
    https://github.com/OpenG2P/consent-manager/blob/954ee5f21b87245c3c5dfc2583552881f23d4f77/backend/src/openg2p_consent_manager/controllers/awe_controller.py
  - >-
    https://github.com/OpenG2P/consent-manager/blob/954ee5f21b87245c3c5dfc2583552881f23d4f77/backend/src/openg2p_consent_manager/controllers/decisions_controller.py
  - >-
    https://github.com/OpenG2P/consent-manager/blob/954ee5f21b87245c3c5dfc2583552881f23d4f77/backend/src/openg2p_consent_manager/controllers/lifecycle_controller.py
  - >-
    https://github.com/OpenG2P/consent-manager/blob/954ee5f21b87245c3c5dfc2583552881f23d4f77/backend/src/openg2p_consent_manager/controllers/partner_controller.py
  - >-
    https://github.com/OpenG2P/consent-manager/blob/954ee5f21b87245c3c5dfc2583552881f23d4f77/backend/src/openg2p_consent_manager/controllers/subject_controller.py
  - >-
    https://github.com/OpenG2P/consent-manager/blob/954ee5f21b87245c3c5dfc2583552881f23d4f77/backend/src/openg2p_consent_manager/controllers/verification_controller.py
  - >-
    https://github.com/OpenG2P/consent-manager/blob/954ee5f21b87245c3c5dfc2583552881f23d4f77/backend/src/openg2p_consent_manager/controllers/wellknown_controller.py
---
## Purpose

The Consent Manager (CM) is OpenG2P's consent lifecycle orchestrator and Policy Decision Point (PDP). It manages the full arc of a data-sharing consent — from initial request through subject authentication, approval or denial, receipt issuance, and eventual revocation. At runtime, registry systems (PEP layer) present partner-signed consent objects to CM's `/validate` endpoint; CM verifies the object against the partner's signing keys, checks scope and status, and returns an allow/deny decision with a reason code. CM also owns the partner policy layer: each partner has a versioned data-share policy specifying allowed data scopes and purposes, and any attempt to widen that policy triggers a human-approval workflow via the external AWE (Approval Workflow Engine). Consent receipts are signed JWS documents, making them self-verifying without a round-trip to CM.

## Public surface

CM exposes two logically separate API planes under the same process, differentiated by trust model:

**Partner API (no Keycloak)** — the PDP hot path. Trust derives entirely from the partner-signed consent JWS and CM's verification of the partner's keys fetched from Partner Management. The carrier network is secured at the transport layer (Istio mTLS / network policy); there is no Keycloak realm on this plane. Three endpoints: `POST /consent/v1/validate` (the PDP decision), `GET /consent/v1/consents/{id}/status`, and `GET /consent/v1/receipts/{id}` (public — the signature makes receipts self-verifying).

**Staff API (Keycloak-gated)** — four controller groups, each requiring a specific Keycloak role:
- *Admin role* — partner/policy CRUD (`/consent/v1/partners/...`) and the decisions audit log (`GET /consent/v1/decisions`).
- *Approver role* — a thin proxy layer (`/consent/v1/awe/tasks/...`, `/consent/v1/awe/requests/...`) that forwards approver actions to AWE using the approver's own JWT. CM has no approver UI; AWE does, but CM's UI proxies through this layer.
- *Authenticated identity (any staff/service caller)* — the origination flow (`/consent/v1/consent-requests/...`, `/consent/v1/consents/{id}/revoke`).
- *Authenticated subject* — GDPR self-service (`/consent/v1/my/consents/...`, `/consent/v1/my/receipts/{id}`), scoped to the caller's subject identity.

**AWE webhook** (`POST /consent/v1/awe/webhooks/decision`) — HMAC-only, no bearer token. AWE posts terminal policy-approval decisions here after human review.

**Well-known** — `GET /.well-known/jwks.json` publishes CM's signing public keys; unauthenticated, enables any party to verify consent receipts offline.

No OpenAPI spec file was present in the structural files extracted. See controller files under `raw/repos/consent-manager/backend/src/openg2p_consent_manager/controllers/` for the full path list.

## Data model

CM owns several related entities, inferred from controller schemas and service references (no migration files were included in the extracted structural files):

- **ConsentRequest** — the pre-consent negotiation object. Carries subject authentication context and transitions through origination states before becoming a ConsentArtefact. One per consent grant attempt.
- **ConsentArtefact** — the live consent record. Carries `status`, `granted_scopes`, and `revoked_at`. Referenced by receipts, decision logs, and audit logs. The thing partners ultimately present at `/validate`.
- **ConsentReceipt** — an immutable signed document (`document` field stores the JWS). Issued on approval; publicly fetchable without auth because the signature is self-verifying.
- **Partner** — a policy binding, not a full partner record. Stores `partner_mgmt_id` (a reference into Partner Management) and `controller_id`. Partner identity, lifecycle, and signing keys live in Partner Management; CM fetches keys at verification time. Because partners are referenced by ConsentArtefact, ConsentReceipt, ConsentRequest, DecisionLog, and AuditLog, hard-delete is explicitly forbidden (see TODO in `partner_controller.py`). Soft-delete via `archived` status is planned but not yet implemented.
- **DataSharePolicy** — versioned, per-partner. Each version has a `PolicyStatus` (`pending` or `active`). The prior active version remains in force until AWE confirms a widening change. `awe_request_id` links the pending version to the AWE approval workflow.
- **DecisionLog** — appended on every `/validate` call. Queryable by admin for audit purposes.

## Rationale

**Split trust model (partner API vs. staff API)**: The PDP hot path must not depend on Keycloak availability — a Keycloak outage cannot block registry lookups. By securing the partner API at the transport layer (Istio mTLS) and trusting the partner-signed JWS for identity, CM decouples consent verification from the IAM plane. The staff API then carries Keycloak JWT for all human-facing operations where availability is not as latency-critical.

**Partner as policy binding, not identity**: Partner identity and key management live in the Partner Management service. CM stores only `partner_mgmt_id` and fetches keys at verify-time. This keeps CM's data model small and avoids duplicating key-rotation logic; the tradeoff is a runtime dependency on Partner Management for every validate call.

**AWE-gated policy widening**: Any expansion of a partner's allowed data scopes or purposes requires human approval via AWE. The pending policy version is stored but not activated; the prior active version remains in force during review. This pattern prevents scope creep from being deployed unilaterally by an admin.

**Self-verifying receipts**: Receipts are signed JWS documents; CM publishes its public keys at `/.well-known/jwks.json`. Any consumer can verify a receipt without calling CM, enabling offline or disconnected verification. The receipt fetch endpoint (`GET /receipts/{id}`) is also public for convenience.

## State and lifecycle

**ConsentRequest**:
```
CREATED → AUTHENTICATED → APPROVED (→ ConsentArtefact issued)
                        → DENIED
```
Origination is driven by an authenticated staff/service caller. Authentication step validates the subject's `id_token`. Approval requires `granted_scopes`; denial accepts an optional reason.

**ConsentArtefact**:
```
ACTIVE → REVOKED
```
Revocation can be initiated by staff (via `LifecycleController`) or by the subject themselves (via `SubjectController`). The `originated_by` field records which actor triggered it.

**DataSharePolicy**:
```
(new version) PENDING → ACTIVE
```
A narrowing or equal policy change takes effect immediately (active on upsert). A widening change is set to `pending`, submitted to AWE, and a `awe_request_id` is stored. AWE's terminal webhook (`/consent/v1/awe/webhooks/decision`) transitions it to `active` or rejects it.

## Dependencies

**Internal (OpenG2P)**:
- **Partner Management service** — CM fetches partner signing keys at verify-time using `partner_mgmt_id`. This is a runtime call on every `/validate` invocation.
- **AWE (Approval Workflow Engine)** — external workflow engine for policy-change approvals. CM calls AWE to create approval requests and receives terminal decisions via HMAC-authenticated webhook. If AWE is unreachable, policy widening returns 502 but the pending version is preserved for retry.

**External**:
- **Keycloak** — staff/approver/subject realm for all human-facing API planes. Disabled in local dev (`CONSENT_MANAGER_AUTH_ENABLED=false`).
- **PostgreSQL 16** — primary data store.
- **PKCS#12 key (.p12)** — CM's signing key for consent receipts. Ephemeral key used in dev when auth is disabled; a real `.p12` is required in production deployments.

## Cross-layer flows

- Consent validation (Registry/PEP → CM PDP → allow/deny decision) — no flow page exists yet.
- Policy change approval (Admin → CM → AWE → HMAC webhook → policy activation) — no flow page exists yet.
- Consent origination (staff/service → create request → authenticate subject → approve/deny → receipt issuance) — no flow page exists yet.
- Subject consent revocation (GDPR subject → CM → artefact status update) — no flow page exists yet.

## Deployment shape

Three services (docker-compose):
- **backend** — FastAPI, 4 Gunicorn workers by default (`CONSENT_MANAGER_NO_OF_WORKERS`), port 8000. Built from `docker/consent-manager-api/Dockerfile`.
- **frontend** — React app served via nginx, port 3000. Contains the approver UI that proxies through CM's AWE controller.
- **db** — PostgreSQL 16 Alpine, port 5432, volume-backed.

Production requires Keycloak configuration and a `.p12` signing key (see `backend/.env.example`). The `CONSENT_MANAGER_AUTH_ENABLED=false` flag disables both Keycloak auth and enables an ephemeral signing key for local development.

## Where to read deeper

- `raw/repos/consent-manager/backend/src/openg2p_consent_manager/controllers/verification_controller.py` — PDP logic entry point; explains the trust model and JWS replay-guard design.
- `raw/repos/consent-manager/backend/src/openg2p_consent_manager/controllers/partner_controller.py` — policy widening / AWE submission path; includes the rationale for the soft-delete TODO.
- `raw/repos/consent-manager/backend/src/openg2p_consent_manager/controllers/awe_controller.py` — HMAC webhook verification pattern and approver proxy design.
- `raw/repos/consent-manager/backend/src/openg2p_consent_manager/controllers/lifecycle_controller.py` — consent origination state machine.
- `raw/repos/consent-manager/docker-compose.yml` — deployment topology and config surface.
