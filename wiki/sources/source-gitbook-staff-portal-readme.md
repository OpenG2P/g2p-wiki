---
title: Staff Portal README
type: source
slug: source-gitbook-staff-portal-readme
sources:
  - gitbook/staff-portal/README.md
related: []
tags:
  - staff-portal
  - ui
  - helm
  - versioning
created: 2026-05-09T00:00:00.000Z
updated: 2026-05-09T00:00:00.000Z
confidence: high
source_hash: 465a3b61fd39d14c7cbc5a25917272b1faa20996d7bbb109ac5ae7ed1e1bdfeb
source_urls:
  - 'https://docs.openg2p.org/latest/staff-portal'
---
## Origin

GitBook documentation page at `gitbook/staff-portal/README.md`, the top-level overview of the OpenG2P Staff Portal.

## Summary

The Staff Portal is a unified web interface that serves as the central gateway for staff members accessing OpenG2P modules and tools. It provides role-based visibility so each user sees only the applications their permissions allow, with all apps protected behind authentication. The portal is designed to be scalable — applications can be added or removed dynamically. As of May 2026, version 1.1.0 is the latest Helm release (image `openg2p-staff-portal-ui:1.1.0`), with no functional code change from 1.0.0 beyond a Docker tag bump and a Helm chart update to use the Bitnami `commons` module.

## Key claims

- Staff Portal is the single entry point for all internal OpenG2P applications and services.
- Application visibility is controlled by user permissions (role-based).
- All applications behind the portal are protected by authentication.
- Applications can be added or removed dynamically, indicating a configuration-driven integration model.
- Helm version 1.1.0 (published 08-May-2026) carries no staff portal code changes; the bump was for Docker tag consistency and adoption of the Bitnami `commons` Helm module.
- Helm version 1.0.0 (Apr-2026) is the first stable release.

## Terminology introduced

- **Staff Portal** — the OpenG2P-branded unified web gateway for staff-facing internal applications.
- **Bitnami commons module** — a shared Helm dependency being standardised across OpenG2P charts.

## Cross-references

- OpenG2P modules and tools (accessed through the portal)
- Helm chart repository: `openg2p-staff-portal-ui` on GitHub under OpenG2P organisation
- Bitnami commons (Helm dependency)

## Notes for synthesis

- The source does not describe which specific OpenG2P modules are surfaced through the portal, nor the authentication mechanism used (Keycloak is assumed from broader context but not stated here).
- No information about backend services or API surface — this is a pure UI aggregator description.
- The versioning table suggests active release cadence; synthesis should check whether a dedicated entity page for Staff Portal exists and link the Helm chart details there.
