---
title: IAM Staff UI Requirements
type: source
slug: >-
  source-gitbook-platform-platform-services-identity-and-access-management-staff-ui-requirements
sources:
  - >-
    gitbook/platform/platform-services/identity-and-access-management/staff-ui/requirements.md
related: []
tags:
  - iam
  - staff-ui
  - admin-console
  - rbac
  - login-providers
  - requirements
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: ae8afcd2428549b8e2d66e288f1888f6c0e01ed06b8a4c3c36262b8861c65f82
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/identity-and-access-management/staff-ui/requirements
---
## Origin

GitBook page at `gitbook/platform/platform-services/identity-and-access-management/staff-ui/requirements.md`, describing design and UI requirements for the `iam-staff-ui` internal admin console.

## Summary

`iam-staff-ui` is the internal admin console for operations staff to manage IAM platform applications and login providers. It consumes REST APIs from `iam-staff-portal-api` with no direct database access. The UI has two primary sections: Applications (with a detail view containing five tabs — Application, Roles, Permissions, Roles-to-Permissions, and Data Policies) and Login Providers. Data Policies are a notable design quirk: they are not a separate model but are `StaffRole` rows whose `role_mnemonic` is prefixed `"DP_"`, presented as a distinct tab with the prefix stripped for display. Several CRUD API endpoints needed by this UI do not yet exist in `iam-staff-portal-api`.

## Key claims

- `iam-staff-ui` is an internal admin console consuming REST APIs from `iam-staff-portal-api`; no direct DB access from the UI.
- Left-nav has exactly two items: Applications and Login Providers.
- Applications are backed by model `StaffPortalApplication`; the `is_self_registered` boolean is system-managed and not editable via the create form.
- Application Detail View has five tabs: Application, Roles (`StaffRole`), Permissions (`StaffApplicationPermission`), Roles↔Permissions (`StaffRolePermission`), and Data Policies.
- The Roles↔Permissions tab supports filtering by role or permission to answer "what permissions does a role grant?" and "what roles grant a permission?".
- Data Policies are implemented as `StaffRole` rows with `role_mnemonic` prefixed `"DP_"` (from `iam_core` / `DataPolicyMiddleware` / `DP_ROLE_PREFIX`); the UI strips the prefix for display and re-applies it on create.
- Login Providers are backed by model `LoginProvider` (one row per OIDC/OAuth IdP); `client_secret` and `client_private_key` are sensitive and must be masked after save.
- All models extend `BaseORMModelWithTimes`, providing standard `id` and created/updated timestamp fields.
- `iam-staff-portal-api` currently exposes only auth-related endpoints; CRUD endpoints for Applications, Roles, Permissions, and mappings must be added to support this UI.

## Terminology introduced

- `iam-staff-ui` — the internal admin console being specified.
- `iam-staff-portal-api` — the backend REST API the UI consumes.
- `StaffPortalApplication` — model representing a registered application in the IAM platform.
- `StaffRole` — model for roles scoped to an application; also used (with `DP_` prefix) to represent data policies.
- `StaffApplicationPermission` — model for permissions scoped to an application.
- `StaffRolePermission` — join-table model mapping roles to permissions.
- `LoginProvider` — model for an OIDC/OAuth identity provider.
- `BaseORMModelWithTimes` — platform base model providing `id` and created/updated timestamps.
- `DP_ROLE_PREFIX` / `DataPolicyMiddleware` — `iam-core` convention for encoding data policies as prefixed role rows.
- `is_self_registered` — boolean on `StaffPortalApplication` indicating the app registered itself via API rather than being created manually.

## Cross-references

- `iam-staff-portal-api` — the backend API this UI depends on; currently lacks CRUD endpoints for Applications, Roles, Permissions, and mappings.
- `iam-core` — houses `LoginProvider` model, `DataPolicyMiddleware`, and the `DP_ROLE_PREFIX` convention.
- IAM platform (Identity & Access Management) — the broader platform this UI administers.

## Notes for synthesis

- The Data Policy implementation (reuse of `StaffRole` with a naming prefix) is explicitly flagged as a temporary design: the document anticipates a future dedicated data-policy model and asks that the tab's data source be swappable without UX changes. This is a known technical debt point worth capturing on the IAM entity page.
- Several CRUD API endpoints are documented as not yet existing; the requirements document is aspirational/forward-looking, not a description of current system state. Synthesised entity pages should reflect this gap.
- The `client_secret` / `client_private_key` masking requirement is an open question awaiting confirmation — confidence on that detail is medium.
- No pagination page size or default sort order is confirmed; that detail needs backend team input.
