---
title: "Assign a Role to a User (Social Registry)"
type: source
slug: source-gitbook-assign-a-role-to-a-user
sources:
  - gitbook/products/registry/registry/social-registry/features/administration/user-guide/assign-a-role-to-a-user.md
related: []
tags:
  - social-registry
  - administration
  - user-management
  - access-control
  - roles
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook page at `gitbook/products/registry/registry/social-registry/features/administration/user-guide/assign-a-role-to-a-user.md`, part of the Social Registry Administration user guide.

## Summary

This source is a step-by-step procedural guide for assigning a role to a user within the Social Registry module. It requires the operator to have an Administrator role and to enable debug mode before proceeding. The procedure navigates through Odoo's Settings → Users & Companies → Users path to reach a user's Access Rights tab, where role and permission fields are configured. Roles specific to OpenG2P include Administrator and Registrar; optional module-gated roles include Crypto Admin, Crypto Dummy, Document Admin, Document Write, Document Read, Rest API GET, and Rest API POST.

## Key claims

- Assigning a role requires the operator to hold the Administrator role and have debug mode enabled.
- Role assignment is done via Settings → Users & Companies → Users → Access Rights tab.
- User types available are: Internal User, Portal, and Public.
- The Administration field's "Settings" value must only be selected for the Administrator role.
- OpenG2P Module Access section exposes two core roles: Administrator and Registrar.
- The Security module (when installed) adds Crypto Admin and Crypto Dummy role options.
- The Documents module (when installed) adds Document Admin, Document Write, and Document Read role options.
- The REST API section adds Rest API GET and Rest API POST permissions for authenticated/authorised API users.
- The TECHNICAL section is composed of out-of-the-box Odoo options; "Access to export feature" and "Mail Template Editor" are the most commonly checked.
- The EXTRA RIGHTS section most commonly has "Contact Creation" checked.
- The OTHER section most commonly has "Bypass HTML Field Sanitize" checked.

## Terminology introduced

- **Administrator** — OpenG2P-specific role granting full administrative access within the Social Registry module.
- **Registrar** — OpenG2P-specific role for data entry and registration operations in the Social Registry module.
- **Crypto Admin / Crypto Dummy** — roles added by the optional OpenG2P Security module to control cryptographic operations.
- **Document Admin / Document Write / Document Read** — roles added by the optional OpenG2P Documents module to control document access.
- **Rest API GET / Rest API POST** — permissions controlling authenticated access to the OpenG2P REST API.
- **OPENG2P MODULE ACCESS** — the Access Rights tab section that groups OpenG2P-specific roles (Administrator, Registrar).
- **OPENG2P SECURITY MODULE** — the Access Rights tab section that appears when the Security module is installed.
- **OPENG2P DOCUMENTS MODULE** — the Access Rights tab section that appears when the Documents module is installed.
- **OPENG2P REST API** — the Access Rights tab section governing REST API access permissions.
- **Debug mode** — an Odoo system mode that must be enabled before role assignment can be performed.

## Cross-references

- Social Registry module
- OpenG2P Security module
- OpenG2P Documents module
- OpenG2P REST API
- Odoo (underlying platform providing user/company management and base TECHNICAL permissions)
- FastAPI (referenced as a separate permission section for API access)

## Notes for synthesis

- The source does not define what capabilities each role (Administrator vs Registrar) grants beyond the access rights UI; entity synthesis should source role capabilities from other documents.
- Debug mode is listed as a prerequisite but the source does not explain how to enable it — a gap for the administration entity page.
- The FASTAPI section is mentioned in the access rights table but not elaborated; the relationship between FastAPI permissions and "Rest API GET/POST" is not clarified.
- Accounting, Website, Job Queue, and Dashboard fields are listed as "retain the default values" without stating what those defaults are.
