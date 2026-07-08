---
title: Odoo Post Install Configuration
type: source
slug: source-gitbook-deployment-deployment-guide-odoo-post-install-configuration
sources:
  - gitbook/deployment/deployment-guide/odoo-post-install-configuration.md
related:
  - entity-openg2p-deployment
tags:
  - odoo
  - deployment
  - configuration
  - post-install
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: low
source_hash: a959050cbf5676372c24e3038480f09777975cc49efca90d2e27fda285d13a4d
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/odoo-post-install-configuration
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/odoo-post-install-configuration.md` in the OpenG2P documentation repository.

## Summary

This source describes the post-installation configuration steps required after an Odoo server is deployed for OpenG2P. It covers enabling debug mode, setting critical system parameters (`web.base.url`, `web.base.url.freeze`, `auth_oauth.authorization_header`), installing G2P apps from the Odoo Apps catalogue, creating users with appropriate roles, and configuring ID Types in the Registry module. The document is explicitly marked as a work-in-progress and is incomplete.

## Key claims

- After Odoo is running, admin must enable debug mode and set `web.base.url` to the deployment's base URL.
- Two additional system parameters must be created: `web.base.url.freeze` set to `True` and `auth_oauth.authorization_header` set to `True`.
- G2P Apps and Modules are installed via the Odoo Apps UI using the "Update Apps List" action.
- After app installation, users should be created and roles assigned; the `admin` user should not be used after this point.
- ID Types must be configured under `Registry` → `Configuration`.

## Terminology introduced

- `web.base.url` — Odoo system parameter that sets the deployment's canonical base URL.
- `web.base.url.freeze` — system parameter that prevents automatic URL overwriting.
- `auth_oauth.authorization_header` — system parameter enabling OAuth authorisation header handling.
- `ID Types` — Registry configuration objects defining the kinds of identifiers used for registrants.
- `debug mode` — Odoo's developer/technical UI mode, required to access System Parameters.

## Cross-references

- Odoo (the underlying platform OpenG2P modules are deployed on)
- OpenG2P Registry module
- G2P Apps and Modules (generic reference to the OpenG2P Odoo module suite)

## Notes for synthesis

The document is explicitly marked "WIP" and ends abruptly — it is incomplete and should not be treated as a comprehensive post-install reference. Steps for user creation, role assignment, and further Registry configuration are mentioned but not elaborated. Confidence is set to `low` due to the incomplete state of the source.
