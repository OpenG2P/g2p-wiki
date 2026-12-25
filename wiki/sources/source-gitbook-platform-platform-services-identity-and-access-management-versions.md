---
title: 'IAM Service: Versions'
type: source
slug: >-
  source-gitbook-platform-platform-services-identity-and-access-management-versions
sources:
  - >-
    gitbook/platform/platform-services/identity-and-access-management/versions.md
related: []
tags:
  - iam
  - versioning
  - changelog
  - helm
  - docker
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 55789953f1a30f06b5c4965261f727c059aecebefe7317b7543d662c32d45f3c
source_urls:
  - https://docs.openg2p.org/platform/platform-services/identity-and-access-management/versions
---
## Origin

GitBook page at `gitbook/platform/platform-services/identity-and-access-management/versions.md`, documenting IAM service release history and versioning.

## Summary

This page catalogues IAM service releases from v1.0.0 (17-Apr-2026) through v1.3.0 (17-Jul-2026), with a live changelog starting at v1.4.0 hosted at `openg2p.github.io/versions/iam/CHANGELOG.html`. The source repository migrated from the archived `iam-service` repo to the current `iam` repo on GitHub. The `openg2p-iam-service` Helm chart and its three Docker images (`iam-staff-portal-api`, `iam-agent-portal-api`, `iam-staff-ui`) are co-versioned. Notable evolution across releases includes CSRF protection, Redis-persisted refresh tokens, `DataPolicyMiddleware`, removal of `user_type` business logic, and fixes to `AuthMiddleware` for FastAPI 0.137+ nested route resolution.

## Key claims

- The IAM source repository is `github.com/OpenG2P/iam`; the former `iam-service` repository is archived.
- Three Docker images are published under the same version: `iam-staff-portal-api`, `iam-agent-portal-api`, `iam-staff-ui`.
- All versions from 1.0.0 to 1.3.0 are documented inline; v1.4.0+ is tracked in a separate hosted changelog.
- v1.3.0 (17-Jul-2026): added Redis-persisted refresh tokens with auto-refresh middleware, configurable refresh TTL, CSRF protection for authenticated requests, and `DataPolicyMiddleware` with data-policy role helpers.
- v1.2.1 (19-Jun-2026): fixed `AuthMiddleware` nested-route resolution regression introduced with FastAPI 0.137+; bumped `openg2p-fastapi-common` from v1.1.6 to v1.1.7.
- v1.2.0 (15-Jun-2026): made Auth verify an optional parameter; restructured codebase and deployment layout.
- v1.1.0 (08-May-2026): removed `user_type` field and all business logic depending on it; improved middleware handling; refined OIDC specification compliance.
- v1.0.0 / v1.0.1 (17-Apr-2026): initial release — Staff Portal API as gateway for staff login, interfacing with ID providers for token issuance and validation.
- Versioning strategy is shared with other components and documented at `gitbook/releases/helm-docker-versioning-and-ci/README.md`.
- All OpenG2P component versions are indexed at `openg2p.github.io/versions`.

## Terminology introduced

- **`iam-staff-portal-api`** — Docker image name for the IAM staff portal backend API.
- **`iam-agent-portal-api`** — Docker image name for the IAM agent portal backend API.
- **`iam-staff-ui`** — Docker image name for the IAM staff portal frontend.
- **`openg2p-iam-service`** — Helm chart name for the IAM service deployment.
- **`DataPolicyMiddleware`** — middleware component introduced in v1.3.0 for enforcing data-policy roles.
- **`AuthMiddleware`** — authentication middleware that resolves permission checks to endpoint handlers; had a nested-route bug fixed in v1.2.1.

## Cross-references

- IAM Helm chart in the `iam` GitHub repository
- `openg2p-fastapi-common` library (dependency of IAM service)
- Helm and Docker versioning strategy documentation
- OpenG2P versions index at `openg2p.github.io/versions`
- IAM changelog at `openg2p.github.io/versions/iam/CHANGELOG.html`

## Notes for synthesis

- The repository rename from `iam-service` to `iam` is a breaking provenance change — any entity page referencing the old repo name should be updated.
- The removal of `user_type` in v1.1.0 is a potentially significant schema/API break; entity pages covering IAM data model or integrations should note this if they predate v1.1.0.
- The FastAPI 0.137+ `AuthMiddleware` fix in v1.2.1 implies a minimum FastAPI version dependency that may affect other OpenG2P services using the same middleware pattern.

## Links in the source

- [iam](https://github.com/OpenG2P/iam)
- [OpenG2P/iam/tree/v1.3.0/deployments/charts/openg2p-iam-service](https://github.com/OpenG2P/iam/tree/v1.3.0/deployments/charts/openg2p-iam-service)
- [OpenG2P/iam/tree/v1.2.1](https://github.com/OpenG2P/iam/tree/v1.2.1)
- [OpenG2P/iam/tree/v1.2.0](https://github.com/OpenG2P/iam/tree/v1.2.0)
- [OpenG2P/openg2p-iam-service-deployment/tree/1.0.0](https://github.com/OpenG2P/openg2p-iam-service-deployment/tree/1.0.0)
