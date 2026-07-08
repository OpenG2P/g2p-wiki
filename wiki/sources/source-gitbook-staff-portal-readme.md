---
title: Staff Portal README
type: source
slug: source-gitbook-staff-portal-readme
sources:
  - gitbook/staff-portal/README.md
related:
  - entity-openg2p-staff-portal-ui
tags:
  - staff-portal
  - ui
  - access-management
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 465a3b61fd39d14c7cbc5a25917272b1faa20996d7bbb109ac5ae7ed1e1bdfeb
source_urls:
  - 'https://docs.openg2p.org/latest/staff-portal'
---
## Origin

GitBook documentation page at `gitbook/staff-portal/README.md`, the top-level README for the Staff Portal module.

## Summary

The Staff Portal is a unified web interface that serves as the central gateway for staff members to access all internal OpenG2P applications and services. It provides role-based visibility so users only see applications they are permitted to access, with all apps protected behind authentication. The portal is designed for scalable integration, allowing applications to be added or removed dynamically. Version 1.0.0 was the first stable release (April 2026); version 1.1.0 (May 2026) bumped the Docker tag for consistency and updated the Helm chart to use Bitnami's `commons` module.

## Key claims

- The Staff Portal is a single entry point for all staff-facing OpenG2P applications and tools.
- Application visibility is governed by user permissions (role-based access).
- All applications behind the portal are authentication-protected.
- The portal supports dynamic addition and removal of integrated applications.
- Helm version 1.1.0 / image `openg2p-staff-portal-ui:1.1.0` was published 08-May-2026; no staff portal code changed, only the Docker tag and Helm chart (`commons` module from Bitnami).
- Helm version 1.0.0 / image `openg2p-staff-portal-ui:1.0.0` (April 2026) is the first stable release.

## Terminology introduced

- **Staff Portal** — the unified web UI aggregating all internal OpenG2P staff applications, distinct from beneficiary-facing portals.
- **Role-Based Visibility** — the pattern where the portal surfaces only the applications a user's roles permit.

## Cross-references

- OpenG2P staff portal UI repository (`openg2p-staff-portal-ui`)
- OpenG2P IAM / authentication layer (gates all portal applications)
- Bitnami Helm `commons` module (used in chart from v1.1.0)

## Notes for synthesis

- Source is sparse on technical architecture — no detail on how role-based visibility is implemented (RBAC integration, OIDC, etc.).
- No mention of which specific OpenG2P modules are surfaced through the portal; a fuller entity page would need to enumerate or characterise the integrated applications.
- Version table uses GitBook's HTML table format; the 1.1.0 Helm chart link points to `https://github.com/OpenG2P/openg2p-staff-portal-ui/tree/v1.1.0`.
