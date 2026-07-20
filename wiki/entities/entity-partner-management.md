---
title: OpenG2P Partner Management
type: entity
slug: entity-partner-management
commit_sha: 2085c3d1c815126e7e0e5b153a29513962f71506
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
related: []
tags:
  - partner
  - keys
  - jwks
  - onboarding
  - auth
  - fastapi
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/partner-management/blob/2085c3d1c815126e7e0e5b153a29513962f71506/README.md
  - >-
    https://github.com/OpenG2P/partner-management/blob/2085c3d1c815126e7e0e5b153a29513962f71506/core/api/src/openg2p_partner_management_api/controllers/__init__.py
  - >-
    https://github.com/OpenG2P/partner-management/blob/2085c3d1c815126e7e0e5b153a29513962f71506/core/api/src/openg2p_partner_management_api/controllers/admin_partner_controller.py
  - >-
    https://github.com/OpenG2P/partner-management/blob/2085c3d1c815126e7e0e5b153a29513962f71506/core/api/src/openg2p_partner_management_api/controllers/admin_request_controller.py
  - >-
    https://github.com/OpenG2P/partner-management/blob/2085c3d1c815126e7e0e5b153a29513962f71506/core/api/src/openg2p_partner_management_api/controllers/key_fetch_controller.py
---
## Purpose

OpenG2P Partner Management is a FastAPI service that governs trusted external partners — integrators, data consumers, or other systems — that interact with the OpenG2P platform under a cryptographic trust model. It handles the full partner lifecycle: onboarding via a staff-reviewed request workflow, key registration and rotation, active/disabled status toggling, and an audit trail per partner. It also exposes a cluster-internal, unauthenticated key-fetch API that other OpenG2P services call to retrieve the public keys needed to verify partner-signed payloads.

## Public surface

Two distinct surfaces with different security postures:

**Admin surface (~10 endpoints, 2 controller groups, staff-realm auth):** `AdminPartnerController` exposes REST-style GET endpoints to list, retrieve, and audit partners and their keys, plus POST endpoints for `enable` and `disable` lifecycle actions. `AdminRequestController` handles the request workflow — creating onboarding or key-rotation requests (POST), listing and fetching them (GET), and approving or rejecting them (POST). All admin routes are gated by `PartnerManagerAuth`, a staff-realm credential check.

**Key-fetch surface (3 GET endpoints, unauthenticated, cluster-internal):** `KeyFetchController` serves public key material at `/keys/{partner_id}`, `/keys/{partner_id}/{kid}`, and `/keys/{partner_id}/jwks.json`. No caller credentials are required — responses contain only public key material and the routes are intended for the cluster-internal gateway, not the public internet. The API sets `Cache-Control` headers to allow downstream caching of key responses.

Notable design in key-fetch: it is **fail-closed and deliberately opaque** — an unknown partner, a disabled partner, and a partner with no currently-valid keys all return the same `404 not available`. Callers cannot distinguish these states, which prevents partner enumeration.

## Data model

Four conceptual entities, with no migration files available in the ingested source to enumerate columns:

- **Partners** — the core registry record; holds identity, status (`active` or `disabled`), and metadata. The unit of trust.
- **Keys** — public cryptographic keys attached to a partner, identified by `kid`. A partner may hold multiple keys; only keys for `active` partners are served by the key-fetch surface.
- **Requests** — pending onboarding or key-rotation intents that require staff approval before taking effect. Requests carry `notes` from the reviewing actor.
- **AuditEvents** — append-only per-partner log of lifecycle actions (status changes, request decisions) with actor attribution.

The non-obvious relationship: a partner's keys are not live until the partner is `active` AND the key-fetch service finds at least one currently-valid key. Disabling a partner is effectively a key revocation without deleting key records.

## Rationale

The fail-closed, opaque key-fetch design is a deliberate security choice: callers that cannot distinguish "partner unknown" from "partner disabled" from "no valid keys" cannot probe the partner registry. This is documented inline in `KeyFetchController`.

The two-step request-then-approve pattern for onboarding and key rotation places a human gate before any new partner or rotated key becomes active. This is appropriate for a trust boundary — adding a new signing identity is a privileged operation even within the staff realm.

Exposing the key-fetch surface without authentication is standard practice for JWKS endpoints (analogous to `/.well-known/jwks.json` in OIDC), since the material served is public by design; restricting to the cluster-internal gateway enforces that only co-located services can call it.

The rationale for specific technology choices (FastAPI, monorepo layout) is not captured in the available sources.

## State and lifecycle

**Partner status:**
```
active ←→ disabled
```
Toggled by staff via `POST /partners/{partner_id}/enable` and `POST /partners/{partner_id}/disable`. Disabling is immediately effective — key-fetch returns `not available` from that point.

**Request lifecycle:**
```
PENDING → approved | rejected
```
Requests are created by staff (`create_onboarding` or `create_key_update`) and remain pending until another staff actor calls `approve` or `reject` with optional review notes. Approval of an onboarding request activates a new partner; approval of a key-update request registers new keys.

## Dependencies

**Internal (OpenG2P framework):**
- `openg2p_fastapi_common` — base controller and service component framework
- `openg2p_fastapi_auth_models` — `AuthCredentials` schema used by `PartnerManagerAuth`

**External:**
- A relational database (implied by `PartnerService`, `KeyService`, `RequestService`, `AuditService` — specific engine not visible in ingested files)
- An identity provider / staff realm for `PartnerManagerAuth` token validation (provider not named in available sources)

## Cross-layer flows

- Partner key-fetch used by modules verifying incoming partner-signed payloads — no flow page exists yet.
- Partner onboarding request → staff approval → partner activation — no flow page exists yet.

## Deployment shape

A single FastAPI application (`core/api/`) with three mounted controllers. Admin and key-fetch surfaces likely sit behind different ingress points — staff-facing gateway for admin routes, cluster-internal gateway for key-fetch. No helm chart or Dockerfile was available in the ingested structural files to confirm topology.

## Where to read deeper

- `raw/repos/partner-management/core/api/src/openg2p_partner_management_api/controllers/admin_partner_controller.py` — partner lifecycle and audit endpoints
- `raw/repos/partner-management/core/api/src/openg2p_partner_management_api/controllers/admin_request_controller.py` — onboarding and key-rotation request workflow
- `raw/repos/partner-management/core/api/src/openg2p_partner_management_api/controllers/key_fetch_controller.py` — key-fetch design, fail-closed rationale, caching behaviour
- Migration files and OpenAPI spec were not present in the ingested source; check the live repository for schema and full endpoint definitions.
