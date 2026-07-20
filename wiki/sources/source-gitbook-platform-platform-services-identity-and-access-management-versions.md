---
title: IAM Service Versions
type: source
slug: >-
  source-gitbook-platform-platform-services-identity-and-access-management-versions
sources:
  - >-
    gitbook/platform/platform-services/identity-and-access-management/versions.md
related:
  - entity-iam-service
tags:
  - iam
  - versioning
  - changelog
  - helm
  - docker
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: d4bf5685b9346e5535ca0fbc6b4277a24f2395e5a3fd4535531de02197a2c031
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/identity-and-access-management/versions
---
## Origin

GitBook page at `gitbook/platform/platform-services/identity-and-access-management/versions.md`, documenting the release history of the OpenG2P IAM Service Helm chart and its bundled Docker images.

## Summary

This page is the version history table for the IAM Service, covering Helm chart versions from 1.0.0 through the active `0.0.0-develop` line. The project consolidated from three separate repositories (`openg2p-iam-service`, `openg2p-iam-service-docker`, `openg2p-iam-service-deployment`) into a single `iam-service` monorepo as of `0.0.0-develop` (02-Jul-2026). Three portal API images are now built from this monorepo: `iam-staff-portal-api` (active), `iam-agent-portal-api` (scaffolded), and `iam-bene-portal-api` (scaffolded). The most significant recent addition is a `POST /user-access/staff_portal_applications` self-registration API that allows applications such as registries to push their tiles, roles, and permissions into IAM at install time rather than having them hardcoded in the IAM seed.

## Key claims

- Helm chart version `1.0.0` (17-Apr-2026) shipped the initial Staff Portal API — a gateway for staff login that interfaces with ID providers for token issuance and validation.
- Version `1.1.0` (08-May-2026) removed `user_type` and all business logic depending on it; also refined OIDC specification handling.
- Version `1.2.0` (15-Jun-2026) restructured the codebase and deployment, and made auth verification an optional parameter.
- Version `1.2.1` (19-Jun-2026) fixed `AuthMiddleware` to correctly resolve nested FastAPI routes (required for FastAPI 0.137+) and bumped `openg2p-fastapi-common` from `v1.1.6` to `v1.1.7`.
- `0.0.0-develop` (02-Jul-2026) marks the monorepo consolidation; Staff Portal API is active, Agent and Beneficiary Portal APIs are scaffolded but not yet functional.
- `0.0.0-develop.20` (10-Jul-2026) introduced the self-registration API: applications register their tiles, roles, and permissions into IAM at install time via `POST /user-access/staff_portal_applications`; multiple registry instances are supported.
- Registry tile/roles/permissions were removed from the IAM seed data as of `0.0.0-develop.20` — each registry now pushes them via the self-registration API.
- On the `develop` branch, the chart version is `0.0.0-develop` and all Docker images are tagged `develop`; the image tag always matches the `iam-service` repository ref (branch name or git tag).
- Staff auth SSL verification is disabled by default in the develop line (`IAM_STAFF_AUTH_VERIFY_SSL: false`).

## Terminology introduced

- **IAM Staff Portal API** — the active gateway component for staff authentication, interfacing with ID providers for token issuance and validation.
- **IAM Agent Portal API** — a planned portal API for agent authentication, currently scaffolded only.
- **IAM Beneficiary Portal API** — a planned portal API for beneficiary authentication, currently scaffolded only.
- **Staff Portal application self-registration** — a pattern whereby an application (e.g., a registry) calls `POST /user-access/staff_portal_applications` at install time to register its own tiles, roles, and permissions into IAM, replacing hardcoded seed data.
- **`0.0.0-develop.<run-number>`** — unique per-CI-run Helm chart versioning scheme used on the develop branch.

## Cross-references

- IAM Service (the entity this version history belongs to)
- OpenG2P Registry (referenced as a consumer of the self-registration API)
- Keycloak / ID providers (IAM interfaces with these for token issuance and validation)
- `openg2p-fastapi-common` (shared library dependency, version bump noted in 1.2.1)
- Staff Portal (the UI that the IAM Staff Portal API serves)

## Notes for synthesis

- The three-to-one repo consolidation (`openg2p-iam-service`, `openg2p-iam-service-docker`, `openg2p-iam-service-deployment` → `iam-service`) is architecturally significant and should be reflected in the entity page for IAM Service; any references to the old split-repo structure are now superseded.
- The self-registration API (`POST /user-access/staff_portal_applications`) represents a design pivot: IAM no longer owns the definition of which applications exist; each application declares itself. This has implications for how the registry entity page describes its relationship to IAM.
- The `user_type` removal in 1.1.0 is a potentially breaking semantic change; the entity page should note this if it documented `user_type`-based flows.
- Agent and Beneficiary Portal APIs exist as Docker image targets but have no functional surface yet — entity page should mark these as planned/scaffolded to avoid implying they are usable.
