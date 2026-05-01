---
title: "ODK App User Mapping (g2p_odk_user_mapping)"
type: source
slug: source-gitbook-odk-app-user-mapping
sources: [gitbook/products/registry/registry/social-registry/developer-zone/odoo-modules/odk-app-user-mapping.md]
related: []
tags: [odoo, odk, registration-portal, social-registry, module]
created: 2026-05-01
updated: 2026-05-01
confidence: medium
---

## Origin

GitBook page at `gitbook/products/registry/registry/social-registry/developer-zone/odoo-modules/odk-app-user-mapping.md`, documenting the `g2p_odk_user_mapping` Odoo module in the OpenG2P Social Registry developer zone. The page is marked "WORK IN PROGRESS".

## Summary

The `g2p_odk_user_mapping` Odoo module extends the Social Registry Registration Portal by adding two drop-down menus: one to select an ODK Configuration and one to select an ODK App User. App users are fetched dynamically from the ODK API based on the chosen configuration. The module depends on `base`, `account`, and `g2p_odk_importer`. Configuration involves setting ODK credentials in the ODK menu of the Social Registry module and then mapping an ODK user within the Registration Portal user settings. Source code lives in the `openg2p-registration-portal` repository on the `17.0-develop` branch.

## Key claims

- Module name is `g2p_odk_user_mapping`; technology base is Odoo.
- Adds a "Select ODK Config" drop-down to the Registration Portal that fetches available ODK Configurations dynamically.
- Adds a "Select App User" drop-down that calls the ODK API to list app users for the selected configuration.
- Module dependencies are `base`, `account`, and `g2p_odk_importer`.
- Source code is at `https://github.com/OpenG2P/openg2p-registration-portal` on branch `17.0-develop` under `g2p_odk_user_mapping`.
- Installation requires the three dependency modules to be present before installing this module via the Odoo Apps interface.

## Terminology introduced

- **ODK Config** — an ODK Configuration record stored in the Social Registry ODK menu, holding ODK user credentials and project details.
- **ODK App User** — an app-level user in ODK Central, fetched via the ODK API and mapped to a Registration Portal user.
- **Registration Portal** — the OpenG2P UI surface (within the Social Registry module) where beneficiary registration is managed and where this mapping is configured.

## Cross-references

- `g2p_odk_importer` — a sibling Odoo module listed as a direct dependency.
- Social Registry module — the parent product context; ODK Config is navigated through its ODK menu.
- ODK API — external integration point used to retrieve App User lists.
- `openg2p-registration-portal` GitHub repository — canonical source of the module code.

## Notes for synthesis

- The page is explicitly marked "WORK IN PROGRESS", so content may be incomplete or subject to change; confidence is medium rather than high.
- Design notes and User interface sections are listed as "N/A", limiting detail available for entity-page synthesis.
- No API endpoint signatures or data-model details are provided; entity synthesis will need to read the source repository directly.
