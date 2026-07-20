---
title: OpenG2P Odoo Commons
type: entity
slug: entity-openg2p-odoo-commons
commit_sha: b5a68cd082f9b9191829f9f64d2d550d3aa86088
sources:
  - raw/repos/openg2p-odoo-commons/README.md
  - raw/repos/openg2p-odoo-commons/requirements.txt
  - raw/repos/openg2p-odoo-commons/pyproject.toml
  - raw/repos/openg2p-odoo-commons/g2p_auth_oidc/controllers/main.py
  - raw/repos/openg2p-odoo-commons/g2p_auth_oidc/controllers/session.py
  - >-
    raw/repos/openg2p-odoo-commons/g2p_disable_password_login/controllers/auth_oidc.py
  - raw/repos/openg2p-odoo-commons/g2p_documents/controllers/storage_file.py
related:
  - entity-keycloak-init
tags:
  - odoo
  - authentication
  - oidc
  - documents
  - security
  - commons
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/openg2p-odoo-commons/blob/b5a68cd082f9b9191829f9f64d2d550d3aa86088/README.md
  - >-
    https://github.com/OpenG2P/openg2p-odoo-commons/blob/b5a68cd082f9b9191829f9f64d2d550d3aa86088/requirements.txt
  - >-
    https://github.com/OpenG2P/openg2p-odoo-commons/blob/b5a68cd082f9b9191829f9f64d2d550d3aa86088/pyproject.toml
  - >-
    https://github.com/OpenG2P/openg2p-odoo-commons/blob/b5a68cd082f9b9191829f9f64d2d550d3aa86088/g2p_auth_oidc/controllers/main.py
  - >-
    https://github.com/OpenG2P/openg2p-odoo-commons/blob/b5a68cd082f9b9191829f9f64d2d550d3aa86088/g2p_auth_oidc/controllers/session.py
  - >-
    https://github.com/OpenG2P/openg2p-odoo-commons/blob/b5a68cd082f9b9191829f9f64d2d550d3aa86088/g2p_disable_password_login/controllers/auth_oidc.py
  - >-
    https://github.com/OpenG2P/openg2p-odoo-commons/blob/b5a68cd082f9b9191829f9f64d2d550d3aa86088/g2p_documents/controllers/storage_file.py
---
## Purpose

`openg2p-odoo-commons` is a shared Odoo 17.0 addon library that provides cross-cutting infrastructure for all OpenG2P Odoo-based products. It is not an end-user product; it is a foundation layer that other G2P Odoo modules install as a dependency. The library covers three domains: identity and authentication (OIDC/Keycloak integration, forced-SSO enforcement), document storage (access-controlled S3-backed file serving), and security hardening (group and permission primitives). Splitting these concerns into a commons repo avoids duplicating the same auth and storage logic across every OpenG2P Odoo product.

## Public surface

The modules extend existing Odoo and OCA routes rather than exposing new API surfaces. Two route overrides carry G2P-specific behaviour:

- `GET /web/session/logout` — overridden by `g2p_auth_oidc` to redirect to the OAuth provider's `logout_uri` when configured, enabling SSO single-logout rather than Odoo-local session teardown only.
- `GET /storage.file/<slug_name_with_id>` — overridden by `g2p_documents` to gate document access behind a configurable policy (`user` requires an internal Odoo user; `public` is open). Policy is controlled at runtime via the `g2p_documents.enable_storage_file_api` system parameter.

`g2p_disable_password_login` extends the login controller one level further: when the `g2p_disable_password_login.direct_oauth_provider` system parameter is set, the web login page immediately redirects to the named OIDC provider instead of rendering the password form. This is the mechanism OpenG2P uses to prevent credential bypass on hardened deployments.

No new JSON/REST API endpoints are introduced. Controller source in `raw/repos/openg2p-odoo-commons/g2p_auth_oidc/controllers/` and `raw/repos/openg2p-odoo-commons/g2p_documents/controllers/`.

## Data model

No migration files were provided in the structural extract, so column-level detail is unavailable. The modules operate on two external data models:

- `auth.oauth.provider` — Odoo's built-in OIDC provider record. `g2p_auth_oidc` consults its `logout_uri` field; `g2p_auth_oidc_keycloak` bootstraps provider records pointing at a Keycloak realm.
- `storage.file` — OCA `storage_file` addon model. `g2p_documents` wraps its slug-based retrieval endpoint with the G2P access control layer.

`g2p_security` and `g2p_app_filter` likely define security groups and record rules, but their internals were not in the structural extract.

## Rationale

The addon-per-concern split (rather than one monolithic auth/security addon) reflects Odoo's module system: operators can install only what they need. A deployment that does not require forced-SSO skips `g2p_disable_password_login`; one that uses filesystem storage skips `g2p_documents_bootstrap_s3`. The layered controller override chain (`auth_oidc` → `auth_oidc_keycloak` → `disable_password_login`) allows each module to extend the prior one cleanly without knowing the full chain at authoring time.

Choosing `boto3` for S3 integration (pinned to `<=1.15.18` in `requirements.txt`) rather than Odoo's built-in attachment store reflects a need for externally accessible, URL-served documents rather than Odoo-internal binary fields.

Note: The README declares an MPL-2.0 license, but the `LICENSE` file on disk is LGPL-3. This discrepancy is unresolved in the source; a downstream consumer should verify the intended license before redistribution.

## Dependencies

**Internal (OpenG2P):** Consumed as a dependency by other OpenG2P Odoo products (social registry, farmer registry, payments). Requires [[entity-keycloak-init]] in production to provide the OIDC provider that `g2p_auth_oidc_keycloak` bootstraps.

**External:**
- Odoo 17.0 framework
- OCA `auth_oauth` addon (base for `g2p_auth_oidc`)
- OCA `storage_file` addon (base for `g2p_documents`)
- AWS S3 via `boto3<=1.15.18` (document storage backend)
- `python-jose` (JWT handling for OIDC token validation)
- `python_slugify` (slug generation, likely for document URLs)

## Cross-layer flows

- OIDC login and SSO single-logout flow (`g2p_auth_oidc` → Keycloak → Odoo session) — no flow page exists yet.
- Document access control flow (client → `/storage.file/<slug>` → `g2p_documents` access check → S3 retrieval) — no flow page exists yet.

## Deployment shape

Seven Odoo addons packaged as a single Python distribution (`odoo-addons-openg2p-odoo-commons`) via `pyproject.toml` using Hatchling. All addons run inside the same Odoo process as the host application — there is no separate service. S3 credentials for `g2p_documents_bootstrap_s3` are the only external runtime dependency beyond the Keycloak OIDC provider URL. Addons are selected per deployment by Odoo's module installation mechanism; the package does not force-install all seven.

## Where to read deeper

- `raw/repos/openg2p-odoo-commons/g2p_auth_oidc/controllers/session.py` — SSO single-logout override logic
- `raw/repos/openg2p-odoo-commons/g2p_disable_password_login/controllers/auth_oidc.py` — forced OIDC redirect implementation; the `direct_oauth_provider` system parameter is the key config surface
- `raw/repos/openg2p-odoo-commons/g2p_documents/controllers/storage_file.py` — document access control; the `enable_storage_file_api` system parameter drives the policy branch
- `raw/repos/openg2p-odoo-commons/pyproject.toml` — canonical addon list and inter-module dependency declarations
