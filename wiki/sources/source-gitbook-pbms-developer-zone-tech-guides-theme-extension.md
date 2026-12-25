---
title: PBMS Theme Extension Developer Guide
type: source
slug: source-gitbook-pbms-developer-zone-tech-guides-theme-extension
sources:
  - gitbook/pbms/developer-zone/tech-guides/theme-extension.md
related: []
tags:
  - pbms
  - odoo
  - theme
  - branding
  - country-implementation
created: 2026-12-25T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: high
source_hash: ad8eafaf265a326d1407fd8fef5e28b192a64545050a63f16ae25654b3360f7b
source_urls:
  - >-
    https://docs.openg2p.org/products/pbms/developer-zone/tech-guides/theme-extension
---
## Origin

GitBook page at `gitbook/pbms/developer-zone/tech-guides/theme-extension.md`, part of the PBMS Developer Zone tech guides series.

## Summary

PBMS ships an Odoo module called `pbms_theme_extension` that controls the branding of the Odoo back-office and login experience, including the login page, favicon, logo, fonts, and browser tab title. The module lives at `odoo/extensions/pbms_theme_extension/` and is step 5 of the Country Implementation Guide. It uses Odoo's template inheritance with `priority="99"` to override the base login and reset-password pages, splits assets between `web.assets_backend` (back-office styling, window title JS) and `web.assets_frontend` (login page SCSS), and bundles Roboto fonts locally to support air-gapped deployments. Country deployers can either edit the module in place or fork it as a new `<country>_theme_extension` module; either way, the Dockerfile's `COPY odoo/extensions` step picks it up automatically on image rebuild.

## Key claims

- The module `pbms_theme_extension` controls the Odoo back-office and login branding for PBMS deployments.
- Module path is `odoo/extensions/pbms_theme_extension/` within the PBMS repository.
- Login page template (`g2p_login_page.xml`) inherits `web.login` and `auth_signup.login` at `priority="99"`, overriding the base theme.
- Assets split between `web.assets_backend` (back-office CSS and window-title JS) and `web.assets_frontend` (login page SCSS).
- `controllers/web_login.py` extends Odoo's `Home` controller to reword login error messages.
- `models/res_user.py` overrides `res.users` to customise reset-password lookup and the `_login` hook, enforcing registrant/self-service back-office access rules.
- Favicon is served via two mechanisms: a `<link>` override in `web.layout` head and a `get_g2p_favicon()` method on `res.company` that returns a base64-encoded PNG from module static assets.
- Roboto fonts are bundled as `.woff` files under `static/src/css/fonts/` to keep the back-office self-contained for air-gapped installs.
- Two forking strategies exist: edit in place (simplest) or copy to a new `<country>_theme_extension` module (cleaner upgrade path).
- The Dockerfile copies the entire `odoo/extensions/` directory into the Odoo addons path; any module placed there is automatically included on image rebuild.
- Each immediate subdirectory of `EXTRA_ADDONS_DIR` becomes an `addons_path` entry, handled by [`docker-entrypoint.d/00-gather-addons.sh`](https://github.com/OpenG2P/pbms/blob/develop/docker/openg2p-pbms-odoo/utils/docker-entrypoint.d/00-gather-addons.sh).
- Module version declared as `3.1.1`; depends on `base`, `web`, `auth_signup`, `website`.

## Terminology introduced

- **`pbms_theme_extension`** — the Odoo module shipped with PBMS that provides back-office and login branding.
- **`web.assets_backend`** — Odoo asset bundle for back-office (authenticated) pages.
- **`web.assets_frontend`** — Odoo asset bundle for public/frontend pages (including login).
- **`EXTRA_ADDONS_DIR`** — Docker environment variable pointing to the directory where PBMS Odoo extensions are installed.
- **Country theme fork** — a copy of `pbms_theme_extension` renamed `<country>_theme_extension` placed in `odoo/extensions/` for country-specific branding.

## Cross-references

- Country Implementation Guide (step 5 of the guide; step 6 covers image rebuild)
- PBMS Odoo Dockerfile at [`docker/openg2p-pbms-odoo/utils/Dockerfile`](https://github.com/OpenG2P/pbms/blob/develop/docker/openg2p-pbms-odoo/utils/Dockerfile)
- [`docker/openg2p-pbms-odoo/utils/docker-entrypoint.d/00-gather-addons.sh`](https://github.com/OpenG2P/pbms/blob/develop/docker/openg2p-pbms-odoo/utils/docker-entrypoint.d/00-gather-addons.sh)
- Odoo `res.company`, `res.users` models (overridden by this module)
- PBMS module / entity

## Notes for synthesis

- The guide is self-contained and unambiguous. No contradictions detected.
- The `models/res_user.py` override that "enforces self-service / registrant access rules to the back-office" is mentioned briefly but not elaborated; the entity page for PBMS should note that login access control for registrants is partially implemented here, not only in the core IAM layer.
- Version `3.1.1` in the manifest is a data point for the PBMS entity page's version tracking.
- The bundled-fonts rationale (air-gapped support) is a design decision worth capturing in PBMS entity rationale.
