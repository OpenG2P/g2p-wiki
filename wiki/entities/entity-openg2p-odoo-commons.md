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
  - addon
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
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

`openg2p-odoo-commons` is a monorepo of seven Odoo addons that provide cross-cutting infrastructure for every OpenG2P module that runs on Odoo 17. It handles three concerns that every G2P Odoo deployment needs: OIDC-based single sign-on (with optional password-login enforcement), document storage with configurable access control, and a base security layer. Rather than reimplementing these capabilities per-module, the commons repo centralises them so downstream repos (registry, beneficiary management, etc.) can depend on a single well-tested foundation.

## Public surface

The repo exposes no standalone REST API. Its HTTP surface is three controller overrides wired into Odoo's routing layer:

- **`/web/session/logout`** (`g2p_auth_oidc`) — overrides Odoo's default session logout to redirect to the OAuth provider's configured `logout_uri` when present, enabling OIDC single-logout (SLO). Falls through to Odoo's standard logout when no provider logout URI is set.
- **`/storage.file/<slug>`** (`g2p_documents`) — overrides the OCA StorageFileController to enforce access control before serving file content. The behaviour is controlled by the `g2p_documents.enable_storage_file_api` system parameter: `user` (default) requires the caller to be an authenticated Odoo internal user; `public` allows unauthenticated access; any other value returns 404. This three-state switch is the only configurable surface here; the actual file data is fetched from the underlying `storage.file` model.
- **Login redirect** (`g2p_disable_password_login`) — overrides `web_login` to silently redirect to a designated OIDC provider's auth URL when `g2p_disable_password_login.direct_oauth_provider` is set and the request is not already carrying an `oauth_error`. This forces the browser through OIDC rather than showing the username/password form.

## Data model

The structural files provided contain no DB migration files, which means these addons extend existing models rather than owning significant persistent schema of their own. The key model dependencies are:

- `auth.oauth.provider` (Odoo base `auth_oauth`) — extended by `g2p_auth_oidc` to carry a `logout_uri` field; the `list_providers` method is delegated to the model via `sudo()` rather than computed in the controller.
- `storage.file` (OCA `storage_file`) — used as-is by `g2p_documents`; the controller wraps it with access-control logic without schema changes.
- `ir.config_parameter` — both `g2p_documents` and `g2p_disable_password_login` read runtime configuration from Odoo's system parameters rather than custom tables.

Where to look for full schema: no migration files were present in the extracted structural files; inspect each addon's `models/` directory in the source repo for any model extensions.

## Rationale

Grouping auth, documents, and security into one commons repo — rather than bundling them into the first consuming module — avoids duplicating these concerns across registries, payment modules, and portals that all need OIDC and file storage. The layered auth design (auth_oidc → auth_oidc_keycloak + disable_password_login as separate addons) lets deployments pick exactly the combination they need: a non-Keycloak OIDC provider can use `g2p_auth_oidc` alone; Keycloak deployments layer on `g2p_auth_oidc_keycloak`; deployments that must block password login add `g2p_disable_password_login`. This mirrors the OCA convention of thin, composable addons.

The choice to extend Odoo's `auth_oauth` rather than implement OIDC from scratch reduces maintenance surface — token verification and provider registration stay in the upstream module; this repo only adds the SLO redirect and the Keycloak-specific bootstrap.

The `g2p_documents_bootstrap_s3` addon follows the same bootstrap pattern used by `g2p_auth_oidc_keycloak`: a thin "initialiser" addon that configures the storage backend for a specific deployment target (S3), separate from the core document store logic. This keeps the core addon infrastructure-agnostic.

Note: the README declares `MPL-2.0` but the committed LICENSE file is `LGPL-3.0`. This inconsistency should be resolved by an admin.

## State and lifecycle

Not applicable — this repo provides infrastructure addons with no domain-level lifecycle state machines of their own. The only lifecycle-adjacent behaviour is the login redirect flow: unauthenticated request → OIDC provider auth → callback → Odoo session creation, which is owned by Odoo's `auth_oauth` module and only intercepted here at the redirect step.

## Dependencies

**Internal (OpenG2P)**:
- No direct dependency on other OpenG2P repos; this repo is a leaf dependency consumed by others.
- [[entity-keycloak-init]] — the Keycloak initialisation repo configures the OIDC provider records that `g2p_auth_oidc` and `g2p_auth_oidc_keycloak` consume.

**External**:
- Odoo 17 (`auth_oauth`, `web`, base modules)
- OCA `storage_file` module (document storage backend)
- `boto3` ≤ 1.15.18 — AWS SDK used by `g2p_documents_bootstrap_s3` for S3 configuration; version pin is tight and may be load-bearing against a specific OCA storage module's interface.
- `python-jose` — JWT parsing for OIDC token validation in `g2p_auth_oidc`.
- `python_slugify` — likely used by the documents module for slug-based file identification.

## Cross-layer flows

- OIDC login and single-logout flow involving `g2p_auth_oidc` and the Keycloak provider — no flow page exists yet.
- Document upload and retrieval flow from the registry or beneficiary portal through `g2p_documents` to the S3 backend — no flow page exists yet.

## Deployment shape

Seven Odoo addons installed into a shared Odoo 17 instance alongside other OpenG2P addons. No standalone services or separate containers — everything runs inside the Odoo process. S3 credentials and OIDC provider URLs are configured via `ir.config_parameter` (Odoo system parameters) or through the Odoo Settings UI once `g2p_auth_oidc_keycloak` / `g2p_documents_bootstrap_s3` bootstrap them. No Helm chart or Dockerfile is present in this repo; deployment is handled by the broader OpenG2P deployment repos.

## Where to read deeper

- `raw/repos/openg2p-odoo-commons/README.md` — addon listing and version table.
- `raw/repos/openg2p-odoo-commons/g2p_auth_oidc/controllers/session.py` — SLO logout redirect logic.
- `raw/repos/openg2p-odoo-commons/g2p_disable_password_login/controllers/auth_oidc.py` — forced OIDC redirect on login.
- `raw/repos/openg2p-odoo-commons/g2p_documents/controllers/storage_file.py` — three-state file access control.
- `raw/repos/openg2p-odoo-commons/requirements.txt` — external Python dependencies with version constraints.
