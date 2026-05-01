---
title: "Configure Portal User to Limit Accessing Location"
type: source
slug: source-gitbook-configure-portal-user-to-limit-accessing-location
sources:
  - gitbook/products/registry/registry/social-registry/features/online-assisted-registration/user-guides/configure-portal-user-to-limit-accessing-location.md
related: []
tags:
  - social-registry
  - registration-portal
  - portal-user
  - location-permissions
  - online-assisted-registration
  - user-guide
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook user guide at `gitbook/products/registry/registry/social-registry/features/online-assisted-registration/user-guides/configure-portal-user-to-limit-accessing-location.md`, part of the Social Registry Online Assisted Registration feature documentation.

## Summary

This source is a step-by-step procedural guide for restricting a portal user's geographic access in the Registration Portal. An administrator assigns specific Region, Zone, and Woreda combinations to a portal user via the Social Registry back-office, using a section called "Registrant Woreda Permissions." Once saved and portal access is granted, that user sees only their permitted locations in the Region, Zone, and Woreda drop-downs — both on the dashboard filter and when creating new household records. The location selection follows a strict cascade: Region must be chosen first to enable Zone, then Zone to enable Woreda.

## Key claims

- Portal users can be restricted to one or more specific administrative locations (Region → Zone → Woreda hierarchy) within the Registration Portal.
- Location restrictions are configured inside the Social Registry back-office under the portal user record, in a section labelled "Registrant Woreda Permissions."
- The administrator adds rows to the Registrant Woreda Permissions table by selecting Region, Zone, and Woreda from drop-downs, then explicitly grants portal access via an "Actions → Grant portal access" action.
- After configuration, the restricted user's Registration Portal dashboard and the "Create New Household" form both display only the permitted locations in their respective drop-downs.
- The location drop-downs are cascading and dependent: selecting a Region enables the Zone drop-down; selecting a Zone enables the Woreda drop-down.
- Prerequisites are access to both Social Registry and the Registration Portal.
- The Social Registry is accessed at `socialregistry.<project-specific>.openg2p.org/web/login`.

## Terminology introduced

- **Registrant Woreda Permissions** — a section on the portal user record in Social Registry where administrative location access is defined per user.
- **Woreda** — the third-level administrative unit in the hierarchy (below Region and Zone), used in the Ethiopian context exemplified by this guide.
- **Grant portal access** — an explicit action on a portal user record that activates the configured location permissions for Registration Portal login.
- **Online Assisted Registration** — the feature set within Social Registry that encompasses portal-based data entry by field registrants.

## Cross-references

- Social Registry (back-office application)
- Registration Portal (portal-user-facing data entry interface)
- Online Assisted Registration feature

## Notes for synthesis

- The example locations (Tigray region, North Western zone, Zana woreda) are Ethiopian administrative units; the guide appears to be written for an Ethiopia deployment but the feature itself is generic to any project using the Region/Zone/Woreda hierarchy.
- The guide does not explain how many location rows a single user may have, nor whether permissions are additive (union of all assigned woredas) or exclusive.
- No mention of a role or group mechanism — permissions appear to be per-user only, not role-based.
