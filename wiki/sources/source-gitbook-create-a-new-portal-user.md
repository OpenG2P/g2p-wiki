---
title: "Create a New Portal User (Social Registry)"
type: source
slug: source-gitbook-create-a-new-portal-user
sources: [gitbook/products/registry/registry/social-registry/features/online-assisted-registration/user-guides/create-a-new-portal-user.md]
related: []
tags: [social-registry, portal-user, user-management, online-assisted-registration, user-guide]
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook user guide at `gitbook/products/registry/registry/social-registry/features/online-assisted-registration/user-guides/create-a-new-portal-user.md`, covering portal user creation and access management in the Social Registry module.

## Summary

This document is a step-by-step procedural guide for creating and managing portal users in the Social Registry (SR) module. It covers four operations: creating a new portal user record, granting that user portal access, deleting a system user, and deleting a portal user record. The guide requires the operator to hold both Registrar and Administrator roles in the SR module. Portal access is granted separately from user creation via an explicit "Grant Portal Access" action through the Actions menu.

## Key claims

- Access to the SR module requires navigating to `socialregistry.<project-specific>.openg2p.org/web/login`.
- Creating a portal user requires the operator to have both Registrar and Administrator roles.
- A portal user record captures: name, address, phone, mobile, email, and website.
- Portal access is not granted at creation time; it requires a separate "Grant Portal Access" action via the Action button on the portal user record.
- The "Grant Portal Access" action opens a Portal Access Management screen with a "Grant Access" button.
- Deleting a system user is done via Settings → Users & Companies → Users, then Action → Delete.
- Deleting a portal user record is done via the Portal User screen, then Action → Delete.
- Both delete operations present a confirmation dialog ("Bye-bye, record!") with Delete and "No, keep it" options.

## Terminology introduced

- **Portal User** — a user entity in the Social Registry who is granted access to the registration portal; distinct from internal system users.
- **Grant Portal Access** — a specific Action menu item that enables a portal user to access the registration portal; must be invoked explicitly after user record creation.
- **Portal Access Management** — the screen displayed when granting portal access, containing the "Grant Access" button.
- **Registrar role** — an SR role required (alongside Administrator) to create and manage portal users.

## Cross-references

- Social Registry (SR) module
- Online Assisted Registration feature within Social Registry
- Settings module (Users & Companies section, for system user deletion)

## Notes for synthesis

- The guide consistently misspells "Grant" as "Grand" in the UI label descriptions (e.g., "Grand portal access", "Grand Portal Access") — this appears to be a documentation typo rather than the actual UI label name; synthesis passes should not propagate this spelling.
- There is a distinction between deleting a "user" (system-level, via Settings) and deleting a "portal user" (record-level, via Portal User screen) — these are two separate objects and two separate deletion flows.
- The document does not explain what happens if portal access is granted before the underlying system user account exists, which may be a gap in the documentation.
