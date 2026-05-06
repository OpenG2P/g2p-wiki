---
title: Odoo Post Install Configuration
type: source
slug: source-gitbook-deployment-deployment-guide-odoo-post-install-configuration
sources:
  - gitbook/deployment/deployment-guide/odoo-post-install-configuration.md
related: []
tags:
  - deployment
  - odoo
  - configuration
  - post-install
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: low
source_hash: a959050cbf5676372c24e3038480f09777975cc49efca90d2e27fda285d13a4d
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/odoo-post-install-configuration
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/odoo-post-install-configuration.md`, part of the OpenG2P deployment guide series.

## Summary

This source provides a brief checklist for configuring Odoo after initial installation. It covers setting critical system parameters (`web.base.url`, `web.base.url.freeze`, `auth_oauth.authorization_header`), updating and installing G2P-specific apps and modules, creating users and assigning roles, and performing initial Registry configuration. The document is explicitly marked as a work-in-progress ("WIP") and is incomplete.

## Key claims

- Admin must enable debug mode before performing post-install configuration.
- The system parameter `web.base.url` must be set to the deployment's base URL.
- `web.base.url.freeze` must be set to `True` to lock the base URL.
- `auth_oauth.authorization_header` must be set to `True` to enable OAuth authorization header support.
- G2P Apps & Modules are installed via the Odoo Apps section using the "Update Apps List" action.
- After app installation, users are created and roles are assigned before operational use begins.
- The `admin` user should not be used after the user setup step; operators should log in as regular users.
- ID Types must be configured under Registry → Configuration as part of post-install setup.

## Terminology introduced

- `web.base.url` — Odoo system parameter controlling the deployment's base URL.
- `web.base.url.freeze` — Odoo system parameter that, when set to `True`, prevents automatic URL overwriting.
- `auth_oauth.authorization_header` — Odoo system parameter enabling OAuth authorization via HTTP header.
- ID Types — Registry configuration entities defining the kinds of identifiers used in the G2P registry.
- Debug mode — Odoo's advanced UI mode required for accessing Technical settings.

## Cross-references

- Odoo (the underlying ERP platform on which OpenG2P modules are deployed)
- G2P Registry module (referenced via "Registry → Configuration" for ID Types setup)
- OpenG2P Apps & Modules (installed through Odoo's app management interface)

## Notes for synthesis

- The document is explicitly marked "WIP" at the end, indicating it is incomplete. Steps beyond ID Types configuration are missing and should not be assumed complete.
- No version specifics are provided (Odoo version, OpenG2P release), reducing traceability.
- The instruction to avoid using the `admin` user after setup implies a security hardening requirement, but the rationale is not stated.
- The list of "required G2P Apps & Modules" is not enumerated — this is a notable gap for implementers.
