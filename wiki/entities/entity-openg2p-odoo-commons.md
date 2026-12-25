---
title: OpenG2P Odoo Commons
type: entity
slug: entity-openg2p-odoo-commons
commit_sha: a85e8aedafec56d269d812b2ad648d83ba2f89d1
sources:
  - raw/repos/openg2p-odoo-commons/README.md
  - raw/repos/openg2p-odoo-commons/requirements.txt
  - raw/repos/openg2p-odoo-commons/pyproject.toml
  - raw/repos/openg2p-odoo-commons/g2p_auth_oidc/controllers/main.py
  - raw/repos/openg2p-odoo-commons/g2p_auth_oidc/controllers/session.py
  - >-
    raw/repos/openg2p-odoo-commons/g2p_disable_password_login/controllers/auth_oidc.py
  - raw/repos/openg2p-odoo-commons/g2p_documents/controllers/storage_file.py
related: []
tags:
  - odoo
  - authentication
  - oidc
  - keycloak
  - documents
  - security
  - commons
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/openg2p-odoo-commons/blob/a85e8aedafec56d269d812b2ad648d83ba2f89d1/README.md
  - >-
    https://github.com/OpenG2P/openg2p-odoo-commons/blob/a85e8aedafec56d269d812b2ad648d83ba2f89d1/requirements.txt
  - >-
    https://github.com/OpenG2P/openg2p-odoo-commons/blob/a85e8aedafec56d269d812b2ad648d83ba2f89d1/pyproject.toml
  - >-
    https://github.com/OpenG2P/openg2p-odoo-commons/blob/a85e8aedafec56d269d812b2ad648d83ba2f89d1/g2p_auth_oidc/controllers/main.py
  - >-
    https://github.com/OpenG2P/openg2p-odoo-commons/blob/a85e8aedafec56d269d812b2ad648d83ba2f89d1/g2p_auth_oidc/controllers/session.py
  - >-
    https://github.com/OpenG2P/openg2p-odoo-commons/blob/a85e8aedafec56d269d812b2ad648d83ba2f89d1/g2p_disable_password_login/controllers/auth_oidc.py
  - >-
    https://github.com/OpenG2P/openg2p-odoo-commons/blob/a85e8aedafec56d269d812b2ad648d83ba2f89d1/g2p_documents/controllers/storage_file.py
input_hash: aa9a5fa1f8a9b78cc2ebaffe41c072c92fcd4b02d3edf67513176d5e0b46a647
---
## Purpose

`openg2p-odoo-commons` is a shared library of Odoo 17.0 addon modules providing cross-cutting capabilities required by OpenG2P's Odoo-based applications. It is not a product feature itself — it is the foundational layer that all OpenG2P Odoo deployments install to standardise authentication (OIDC/Keycloak), document storage (with S3 backend option), access control, and app visibility. Other OpenG2P Odoo repos depend on these modules rather than re-implementing auth and file handling themselves.

## Public surface

The repo exposes no standalone API. Its surface is the set of HTTP route extensions it injects into the host Odoo instance's web framework:

- **OIDC login flow** (`g2p_auth_oidc`) — customises Odoo's `OAuthLogin` to use the G2P-aware provider list. The session logout controller adds a redirect to the OAuth provider's `logout_uri` when configured, enabling federated logout rather than Odoo-only session termination.
- **Direct OIDC redirect** (`g2p_disable_password_login`) — intercepts `/web/login` before the password form renders. If a `g2p_disable_password_login.direct_oauth_provider` system parameter is set, users are redirected immediately to the configured OIDC provider's auth link (302). OAuth error responses fall through to the normal login form.
- **File access control** (`g2p_documents`) — overrides `/storage.file/<slug>` with a configurable gate: `user` mode requires a logged-in Odoo internal user; `public` mode serves to anyone; any other value returns 404. The gate is controlled by the `g2p_documents.enable_storage_file_api` system parameter.

No OpenAPI spec is present in the structural files.

## Data model

No migration files were present in the structural files. What can be inferred from controller logic:

- **`storage.file`** (from `g2p_documents`) — a file record with `data` (base64), `mimetype`, and a `slug_name_with_id` identifier. Owned by the `storage_file` upstream addon; this module layers access policy on top of it.
- **`auth.oauth.provider`** — the Odoo OAuth provider record. This module reads `logout_uri` and `enabled` fields; `g2p_auth_oidc_keycloak` likely populates the Keycloak-specific provider record on bootstrap.
- **`ir.config_parameter`** — several system parameters are used as runtime feature flags (direct provider id, storage access mode). These are not structured models but are the effective configuration surface.

## Rationale

The monorepo structure groups otherwise unrelated concerns (auth, documents, security, app filter) because all are cross-cutting prerequisites — any OpenG2P Odoo application needs them, and duplicating them per-repo would create divergence. The chain `g2p_auth_oidc` → `g2p_auth_oidc_keycloak` → `g2p_disable_password_login` reflects a deliberate layering: OIDC base first, then Keycloak-specific bootstrap, then the enforcement policy that removes the password fallback. This allows deployments that use a different OIDC provider to stop at the second layer. The `boto3` pin (`<=1.15.18`) is unusually old and likely a compatibility constraint with the upstream `storage_file` addon or a known boto3 API change — worth reviewing against current AWS SDK requirements.

One notable discrepancy: the README states `MPL-2.0` but the `LICENSE` file contains the LGPL-3 text. The file content is authoritative; this may be a documentation error inherited from an OCA template.

## State and lifecycle

Document access mode is a three-state configuration switch (`user` / `public` / disabled-404) rather than a per-record lifecycle. No other state machines are visible in the structural files.

## Dependencies

**Internal (Odoo ecosystem):**
- `auth_oauth` (Odoo built-in) — provides the base `OAuthLogin` controller and `auth.oauth.provider` model
- `storage_file` (OCA) — provides the `storage.file` model and base `/storage.file/<slug>` route
- `web` (Odoo built-in) — provides `Session` controller for logout override

**External:**
- `boto3 <=1.15.18` — AWS S3 SDK, used by `g2p_documents_bootstrap_s3` for S3-backed document storage
- `python-jose` — JWT parsing, used by OIDC auth modules to validate identity tokens
- `python_slugify` — slug generation utility, used in document or security modules
- Keycloak (or any OIDC-compliant IdP) — required at runtime for the auth modules to function

## Cross-layer flows

No existing flow pages cover this entity's auth or document-serving paths. Relevant flows to document eventually:
- OIDC login and federated logout via Keycloak — no flow page exists yet
- Document file retrieval with access gating — no flow page exists yet

## Deployment shape

These are Odoo addons; they deploy as part of a host Odoo 17.0 instance and have no standalone container or service. They are installed via `pip install -e .` or included in the Odoo addons path. The `g2p_documents_bootstrap_s3` addon requires S3 credentials in the environment at first-boot to configure the S3 backend. Configuration is entirely via Odoo system parameters (`ir.config_parameter`) at runtime.

No Dockerfile, Helm chart, or docker-compose file was present in the structural files; deployment packaging is handled by the broader `openg2p-deployment` or `openg2p-helm` repos.

## Where to read deeper

- [`raw/repos/openg2p-odoo-commons/README.md`](https://github.com/OpenG2P/openg2p-odoo-commons/blob/develop/README.md) — addon inventory with version numbers
- [`raw/repos/openg2p-odoo-commons/g2p_auth_oidc/controllers/session.py`](https://github.com/OpenG2P/openg2p-odoo-commons/blob/develop/g2p_auth_oidc/controllers/session.py) — federated logout logic
- [`raw/repos/openg2p-odoo-commons/g2p_disable_password_login/controllers/auth_oidc.py`](https://github.com/OpenG2P/openg2p-odoo-commons/blob/develop/g2p_disable_password_login/controllers/auth_oidc.py) — direct OIDC redirect logic and fallback behaviour
- [`raw/repos/openg2p-odoo-commons/g2p_documents/controllers/storage_file.py`](https://github.com/OpenG2P/openg2p-odoo-commons/blob/develop/g2p_documents/controllers/storage_file.py) — file access gating implementation
- [`raw/repos/openg2p-odoo-commons/requirements.txt`](https://github.com/OpenG2P/openg2p-odoo-commons/blob/develop/requirements.txt) — external Python dependencies (note the boto3 version pin)
