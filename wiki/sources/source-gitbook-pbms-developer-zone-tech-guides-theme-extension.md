---
title: PBMS Theme Extension — Developer Guide
type: source
slug: source-gitbook-pbms-developer-zone-tech-guides-theme-extension
sources:
  - gitbook/pbms/developer-zone/tech-guides/theme-extension.md
related:
  - entity-openg2p-deployment
  - entity-pbms
tags:
  - pbms
  - odoo
  - theme
  - branding
  - frontend
  - country-implementation
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 80d9ffd7155e8884b118268d392b558436360290d415abfcdffc28d2d50e479a
source_urls:
  - >-
    https://docs.openg2p.org/latest/pbms/developer-zone/tech-guides/theme-extension
---
## Origin

GitBook page at `gitbook/pbms/developer-zone/tech-guides/theme-extension.md`, part of the PBMS Developer Zone tech guides series (step 5 of the Country Implementation Guide).

## Summary

PBMS ships an Odoo module called `pbms_theme_extension` that controls the back-office and login page branding: favicon, logo, fonts, login/reset-password templates, window title, and login error messages. The module lives at `odoo/extensions/pbms_theme_extension/` and is structured around Odoo's standard extension points — XML template inheritance with `priority="99"` overrides, `res.company` and `res.users` model extensions, and asset bundles split between `web.assets_backend` (back-office) and `web.assets_frontend` (login page). For a country deployment, implementers either edit the module in place or fork it as a new `<country>_theme_extension` module placed in the same `odoo/extensions/` directory. Either approach is automatically picked up by the Odoo Dockerfile, which copies the entire extensions directory into the addons path at image-build time.

## Key claims

- The module is `pbms_theme_extension`, located at `odoo/extensions/pbms_theme_extension/`.
- Login and reset-password pages are customised via XML templates (`g2p_login_page.xml`, `g2p_reset_password.xml`) that inherit Odoo's stock templates at `priority="99"`.
- Back-office assets (JS, CSS) are registered under `web.assets_backend`; login-page styling is registered under `web.assets_frontend`.
- Favicon is served by two mechanisms: a `<link>` override in `web.layout` (via `webclient_templates.xml`) and a `get_g2p_favicon()` method on `res.company` that reads the PNG from the module's static directory and returns it base64-encoded.
- Roboto fonts are bundled as `.woff` files inside the module (under `static/src/css/fonts/`) to support air-gapped installs; no CDN dependency.
- The browser tab title is controlled by `static/src/js/g2p_window_title.js`.
- Login error messages and reset-password lookup behaviour are overridden in `controllers/web_login.py` and `models/res_user.py` respectively.
- Forking strategy: copy the module to `odoo/extensions/<country>_theme_extension/`, rename in `__manifest__.py`, and install in place of or after the base theme.
- The Odoo Dockerfile (`docker/openg2p-pbms-odoo/utils/Dockerfile`) copies the entire `odoo/extensions/` directory into the addons path; any module placed there is automatically included on image rebuild.
- This theming step is independent of registry work and can be performed at any point in the country implementation sequence (it is step 5 of the Country Implementation Guide).

## Terminology introduced

- **`pbms_theme_extension`** — the Odoo module that carries PBMS back-office and login branding.
- **`web.assets_backend`** — Odoo asset bundle for back-office (authenticated) pages.
- **`web.assets_frontend`** — Odoo asset bundle for public/frontend pages (login, reset-password).
- **`get_g2p_favicon()`** — `res.company` method that reads and base64-encodes the module's favicon PNG for serving as the company favicon.
- **`EXTRA_ADDONS_DIR`** — Docker environment variable pointing to the Odoo addons path where extensions are mounted.
- **Country Implementation Guide** — a multi-step guide for adapting PBMS to a country deployment; theme extension is step 5.

## Cross-references

- PBMS (Programme and Beneficiary Management System) — the parent product this module belongs to.
- Odoo — the back-office framework the theme module extends.
- Country Implementation Guide — the broader deployment guide that contextualises this step.
- PBMS Odoo Dockerfile (`docker/openg2p-pbms-odoo/utils/Dockerfile`) — packages the extensions directory into the Odoo image.
- `auth_signup` — Odoo module this theme depends on (for login/signup template inheritance).

## Notes for synthesis

- The document provides concrete file paths and code snippets; entity or concept pages should characterise the theming mechanism rather than reproduce the code.
- No mention of how `priority="99"` interacts with other installed Odoo themes — could be a gap if multiple theme modules are installed simultaneously.
- The air-gapped font bundling rationale is explicitly stated (no CDN) — worth surfacing in any entity page covering PBMS deployment constraints.
- The two-mechanism favicon approach (web layout head + company model) is slightly redundant but intentional; the synthesis pass should note this as a design decision rather than a contradiction.
