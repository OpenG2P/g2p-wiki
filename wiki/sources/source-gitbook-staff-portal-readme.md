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
  - navigation
  - role-based-access
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 420e6887029657119eb4597b8dfc35e8aa1292602017b88d7b8cf3ab6d0475c2
source_urls:
  - https://docs.openg2p.org/platform/portals-and-apps/staff-portal
---
## Origin

GitBook documentation page at `gitbook/staff-portal/README.md`, the top-level overview for the OpenG2P Staff Portal module.

## Summary

The Staff Portal is described as a centralised gateway that provides staff members with a unified interface to access all OpenG2P modules and tools required for managing and delivering social benefit programs. It features role-based visibility so users only see applications they have permission to use, with all apps protected behind authentication. Versioning is tracked via a changelog starting at 1.2.0 (2026-09-01); the Helm chart and Docker image share the same version identifier. Earlier releases go back to 1.0.0 (April 2026), with 1.1.0 being a chart-only update aligning to the Bitnami commons module pattern used across OpenG2P charts.

## Key claims

- The Staff Portal is a single entry point for all internal OpenG2P staff applications and services.
- Applications are shown or hidden based on the authenticated user's role/permissions.
- All linked applications are protected behind authentication — the portal itself does not bypass security.
- Applications can be added or removed dynamically, implying a configuration-driven integration model.
- The `openg2p-staff-portal-ui` Helm chart and Docker image always carry the same version number.
- The changelog begins at 1.2.0 (2026-09-01); 1.1.0 (May 2026) made no code changes — only bumped the Docker tag and migrated the Helm chart to use Bitnami's commons module.
- Versioning strategy is shared with other OpenG2P charts and documented in a cross-cutting guide (`releases/helm-docker-versioning-and-ci`).

## Terminology introduced

- **Staff Portal** — the unified web UI through which staff access all OpenG2P operational modules.
- **openg2p-staff-portal-ui** — the name of both the Helm chart and Docker image for the Staff Portal.
- **Bitnami commons module** — a Helm dependency used consistently across OpenG2P charts as of the 1.1.0 release.

## Cross-references

- OpenG2P Staff Portal UI (GitHub repo: `OpenG2P/openg2p-staff-portal-ui`)
- Helm & Docker Versioning Strategy and CI guide (cross-cutting releases documentation)
- Staff Portal changelog hosted at `openg2p.github.io`

## Notes for synthesis

The source is sparse on what specific modules are accessible through the portal and how the dynamic add/remove of applications is implemented (configuration file, database, feature flags?). The entity page should note this gap. The claim that applications are shown based on user permissions implies integration with an IAM/RBAC system but the source does not name it.

## Links in the source

- [OpenG2P/openg2p-staff-portal-ui/tree/v1.1.0](https://github.com/OpenG2P/openg2p-staff-portal-ui/tree/v1.1.0)
