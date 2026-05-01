---
title: "Create User and Assign Role — Social Registry User Guide"
type: source
slug: source-gitbook-create-user-and-assign-role
sources: [gitbook/products/registry/registry/social-registry/features/administration/user-guide/create-user-and-assign-role.md]
related: []
tags: [social-registry, user-management, administration, access-rights, oauth, 2fa]
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook documentation page at `gitbook/products/registry/registry/social-registry/features/administration/user-guide/create-user-and-assign-role.md`, part of the Social Registry administration user guide.

## Summary

This page is a step-by-step procedural guide for creating a new user in the Social Registry module. It covers navigating to the Settings area, filling in user identity fields (name, email, photo), configuring access rights across functional areas (Accounting, Website, Administration, Job Queue, Dashboard), setting preferences (language, timezone, notifications), configuring OAuth/OIDC integration, and enabling two-factor authentication. The guide presupposes the operator holds both Registrar and Administrator roles. Upon completion, the new user appears in the system's user list.

## Key claims

- Creating a user requires the operator to hold both Registrar and Administrator roles in Social Registry.
- User creation is accessed via Settings → Users & Companies → Users in the main menu.
- A new user record requires a name and a valid email address; an invitation email is sent to that address.
- Access rights are configured under an "Access Rights" tab and span Accounting (Billing, Billing Administrator), Website (Restricted Editor, Editor and Designer), Administration (Access Rights, Settings), Job Queue (Job Queue Manager), and Dashboard (Admin).
- User preferences include language, timezone, notification channel (email or Odoo), and email signature.
- OAuth integration is configured via an OAuth tab, which accepts an OAuth Provider, OAuth User ID, and optional OIDC Groups Reset / OIDC Userinfo Reset flags.
- Two-factor authentication is enabled per-user via an "Invite to use 2FA" button on the Account Security tab.
- User actions available from the record include Archive, Duplicate, Change Password, Disable two-factor authentication, Send Password Reset Instructions, and Privacy Lookup.

## Terminology introduced

- **Registrar and Administrator role** — the combined role prerequisite required to manage users in Social Registry.
- **OIDC Groups Reset** — an OAuth access token option that resets group assignments on OIDC login.
- **OIDC Userinfo Reset** — an OAuth access token option that resets user info on OIDC login.
- **Invite to use 2FA** — the UI action that triggers a two-factor authentication enrollment invitation for a user.

## Cross-references

- Social Registry module (the system in which user management is performed)
- Odoo (the underlying platform; notification handling references "Handle in Odoo")
- OAuth / OIDC provider (external identity provider configured in the OAuth tab)

## Notes for synthesis

- The document title says "Create User" but the source file name includes "create-user-and-assign-role"; the role-assignment portion is referenced only implicitly through the Access Rights tab — no dedicated "assign role" procedure is described in the content provided. Synthesis of an entity or concept page covering Social Registry user management should note this gap.
- The Access Rights fields listed (Accounting, Website, Administration, Job Queue, Dashboard) appear to be standard Odoo platform roles rather than Social Registry-specific roles; the Social Registry-specific role model (e.g., Registrar role) is not elaborated here.
- No information is given about how the OAuth Provider list is populated or which OIDC providers are pre-configured; this is a gap for the entity synthesis pass.
