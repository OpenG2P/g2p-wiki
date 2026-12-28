---
title: IAM Staff UI — Requirements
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
  - access-management
  - requirements
  - keycloak
  - login-providers
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: 5b80179716f4aa8d13cf92a0b741fac23fe6763036d72030f0e87cdbc22a03ed
source_urls:
  - >-
    https://docs.openg2p.org/platform/platform-services/identity-and-access-management/staff-ui/requirements
---
## Origin

GitBook page at `gitbook/platform/platform-services/identity-and-access-management/staff-ui/requirements.md` — design and requirements document for the `iam-staff-ui` internal admin console.

## Summary

`iam-staff-ui` is the internal admin console that operations staff use to manage applications registered in the IAM platform and the login providers that authenticate their users. It is a pure frontend that consumes REST APIs from `iam-staff-portal-api` with no direct database access. The UI is organised around two top-level navigation sections — Applications and Login Providers. The Applications section exposes a five-tab detail view covering application attributes, roles, permissions, role-to-permission mappings, and data policies. The Login Providers section manages OIDC/OAuth identity provider configuration including sensitive OAuth client credentials. As of writing, the backend `iam-staff-portal-api` does not yet expose the CRUD endpoints required by this UI design, making this a requirements document for forthcoming work.

## Key claims

- `iam-staff-ui` consumes REST APIs from `iam-staff-portal-api`; there is no direct database access from the UI.
- Global navigation has exactly two items: **Applications** and **Login Providers**.
- The Applications list is backed by the `StaffPortalApplication` model; `is_self_registered` is system-managed and not editable from the UI form.
- Application Detail View has five tabs: Application, Roles, Permissions, Roles to Permissions, and Data Policies.
- The Roles tab is backed by `StaffRole`; the Permissions tab by `StaffApplicationPermission`; the join tab by `StaffRolePermission`.
- Data Policies are modelled as `StaffRole` records with `role_mnemonic` prefixed `"DP_"`, and their propagation to Keycloak is handled by `iam_core` / `data_policy_role_helper`.
- The Login Providers section is backed by the `LoginProvider` model (one row per OIDC/OAuth provider) stored in `iam_core/models`.
- `LoginProvider` fields include full OIDC endpoint configuration (`issuer`, `authorization_endpoint`, `token_endpoint`, `userinfo_endpoint`, `jwks_uri`, etc.) and OAuth client credentials (`client_secret`, `client_private_key`) that should be masked and never redisplayed after save.
- `keymanager_app_id` and `keymanager_ref_id` on `LoginProvider` are system-managed and read-only in the UI.
- All models extend `BaseORMModelWithTimes`, carrying standard `id` and created/updated timestamp fields.
- New applications are inserted at the top of the list, implying the API returns records sorted by `created_at desc`.
- Delete/remove actions on roles, permissions, mappings, and data policies are described as irreversible and should carry a confirmation step.
- `iam-staff-portal-api` currently exposes only auth-related endpoints; CRUD endpoints for Applications, Roles, Permissions, and mappings still need to be added.

## Terminology introduced

- **iam-staff-ui** — the internal admin console frontend for IAM management.
- **iam-staff-portal-api** — the backend REST API service that `iam-staff-ui` consumes.
- **StaffPortalApplication** — backend model representing an application registered in the IAM platform.
- **StaffRole** — backend model for a role scoped to a specific application.
- **StaffApplicationPermission** — backend model for a permission scoped to a specific application.
- **StaffRolePermission** — join-table model mapping roles to permissions within an application.
- **LoginProvider** — backend model (in `iam_core/models`) representing one OIDC/OAuth identity provider.
- **Data Policy** — a specialised role whose `role_mnemonic` is prefixed `"DP_"`, propagated to Keycloak via `data_policy_role_helper`.
- **BaseORMModelWithTimes** — platform base ORM model providing `id` and created/updated timestamps to all IAM models.
- **`is_self_registered`** — boolean flag on `StaffPortalApplication` set by the API when an application self-registers; not editable from the UI.
- **`application_mnemonic`** — stable, unique string key identifying an application in the IAM platform.

## Cross-references

- `iam-staff-portal-api` — the REST API backend this UI consumes; currently missing CRUD endpoints for Applications, Roles, Permissions, and mappings.
- `iam_core` — referenced as the source module for `LoginProvider` model and `data_policy_role_helper`.
- Keycloak — the downstream IAM system that data policies (DP_-prefixed roles) are propagated to.
- Data Policies: Staff Portal Users — a separate GitBook page (referenced at `identity-and-access-management/data-policies/staff-portal-users.md`) that describes how data policies are modelled and reach Keycloak.

## Notes for synthesis

- This is a **design/requirements document**, not a description of a fully implemented system. The open questions section explicitly notes that CRUD endpoints for the Applications, Roles, Permissions, and mappings screens do not yet exist in `iam-staff-portal-api`. Any entity page for `iam-staff-ui` or `iam-staff-portal-api` should flag this gap.
- The masking behaviour for `client_secret` and `client_private_key` is listed as an open question (confirm with backend team), so it is an intent rather than a confirmed implementation requirement.
- Pagination page size and default sort order are also unconfirmed — noted as needing alignment with the backend team.
- The document references a PDF attachment (`iam-staff-ui-requirements.pdf`) that may contain additional diagrams or detail not captured in the markdown.
- The relationship between Data Policies and Keycloak roles (`DP_`-prefix convention) is described only by cross-reference; the synthesis pass should ensure this is linked to the data-policies concept page when one exists.
