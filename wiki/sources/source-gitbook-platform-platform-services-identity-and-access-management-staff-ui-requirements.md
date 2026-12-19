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
  - rbac
  - admin-console
  - login-providers
  - keycloak
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: be2e539088e3f54fa65280608bb43db5945ad24fb0a6c56e96148b631367908c
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/identity-and-access-management/staff-ui/requirements
---
## Origin

GitBook page at `gitbook/platform/platform-services/identity-and-access-management/staff-ui/requirements.md` — the design and requirements document for the `iam-staff-ui` admin console.

## Summary

`iam-staff-ui` is an internal admin console for operations staff to manage IAM platform entities: registered applications, their roles, permissions, role-to-permission mappings, data policies, and login providers (OIDC/OAuth identity providers). It consumes REST APIs from `iam-staff-portal-api` with no direct database access. The UI is a two-section shell (Applications, Login Providers) with a detail view for each application structured as five tabs. Data policies are modelled as `DP_`-prefixed roles within `iam_core` and are exposed via the same tab structure. Several CRUD endpoints on `iam-staff-portal-api` are explicitly flagged as not yet implemented; the existing API covers only auth-side endpoints.

## Key claims

- The global nav has exactly two sections: **Applications** and **Login Providers**.
- Each application detail view has five tabs: Application, Roles, Permissions, Roles to Permissions, Data Policies.
- All screens back directly to named backend models: `StaffPortalApplication`, `StaffRole`, `StaffApplicationPermission`, `StaffRolePermission`, `LoginProvider`.
- Data policies are represented as `StaffRole` records with `role_mnemonic` prefixed `"DP_"`, managed via `iam_core/data_policy_role_helper`.
- `is_self_registered` on `StaffPortalApplication` is system-managed and not editable from the UI form.
- `client_secret` and `client_private_key` on `LoginProvider` are sensitive — the design specifies they must be masked and never redisplayed after save.
- All models extend `BaseORMModelWithTimes` (platform-standard `id`, `created_at`, `updated_at` fields).
- CRUD endpoints for Applications, Roles, Permissions, and mappings do not yet exist on `iam-staff-portal-api` and will need to be added.
- The Roles ↔ Permissions tab supports dual-direction filtering: permissions for a given role, and roles that grant a given permission.

## Terminology introduced

- **iam-staff-ui** — the internal admin console for the IAM platform, consumed by operations staff.
- **iam-staff-portal-api** — the backend REST API `iam-staff-ui` consumes; currently auth-only endpoints.
- **StaffPortalApplication** — model for a registered application in the IAM platform.
- **StaffRole** — model for a role scoped to a specific application.
- **StaffApplicationPermission** — model for a permission scoped to a specific application.
- **StaffRolePermission** — join-table model mapping roles to permissions within an application.
- **LoginProvider** — model for an OIDC/OAuth identity provider staff can authenticate against.
- **Data Policy** — a special role variant with `DP_`-prefixed `role_mnemonic`, representing a data-access policy in Keycloak; managed via `data_policy_role_helper` in `iam_core`.
- **BaseORMModelWithTimes** — platform-standard ORM base class adding `id` and timestamp fields to all models.

## Cross-references

- `iam-staff-portal-api` — backend API layer this UI exclusively depends on.
- `iam_core` — provides `LoginProvider` model and `data_policy_role_helper` for data policy management.
- Keycloak — downstream consumer of data policies and role mappings pushed from this stack.
- Staff RBAC documentation (referenced internally as a broken link to `/broken/pages/s3m01FOkuQUMPO3z5NVf`) — describes how data policies flow to Keycloak.

## Notes for synthesis

- The reference to Staff RBAC is a broken internal GitBook link; the target page may exist under a different path or may not yet be ingested. The synthesis pass for the IAM entity should note this gap.
- The source explicitly flags that CRUD endpoints for Applications, Roles, Permissions, and mappings are **not yet implemented** on `iam-staff-portal-api` — this is a known gap, not an error. Entity pages for `iam-staff-portal-api` should capture this incompleteness.
- The masking requirement for `client_secret` / `client_private_key` is stated as a question ("confirm the UI should mask") — the design intent is clear but backend confirmation is pending; confidence on that claim should remain medium.
- The attachment reference (`iam-staff-ui-requirements.pdf`) is a GitBook asset that is not separately ingested; the PDF may contain wireframes or additional detail not captured in this markdown.
