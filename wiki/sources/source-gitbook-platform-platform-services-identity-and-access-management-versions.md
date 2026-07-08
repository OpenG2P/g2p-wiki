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
  - entity-openg2p-deployment
  - entity-openg2p-iam-service-deployment
  - entity-openg2p-iam-service
tags:
  - iam
  - versions
  - helm
  - docker
  - releases
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 6d15713ff31bdca3cf97574d2a37b5ee0bbe8fe74165df2287b62ff33562b7c2
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/identity-and-access-management/versions
---
## Origin

GitBook page at `gitbook/platform/platform-services/identity-and-access-management/versions.md`, documenting the release history and versioning scheme for the OpenG2P IAM Service.

## Summary

This page is the authoritative version table for the IAM Service, tracking Helm chart versions against Docker image tags and summarising the changes in each release. The service has evolved from three separate repositories (`openg2p-iam-service`, `openg2p-iam-service-docker`, `openg2p-iam-service-deployment`) into a single consolidated `iam-service` repo as of the develop branch. Five versioned Helm releases are documented (1.0.0 through 1.2.1) alongside the rolling `0.0.0-develop` build. The image tag always matches the `iam-service` repository ref (branch name or git tag), so the `develop` branch always produces images tagged `develop`. As of the develop snapshot, only the Staff Portal API is fully active; Agent and Beneficiary Portal APIs are scaffolded but planned.

## Key claims

- Helm chart `openg2p-iam-service` lives under `deployments/charts` in the single consolidated `iam-service` repository.
- The three previously separate repos (`openg2p-iam-service`, `openg2p-iam-service-docker`, `openg2p-iam-service-deployment`) have been consolidated into one.
- Docker image tags always match the `iam-service` repository ref (branch or git tag).
- `0.0.0-develop` is the rolling develop build, last modified 02-July-2026; all images are tagged `develop` on this branch.
- Helm 1.0.0 (17-Apr-2026) introduced the IAM Staff Portal API as a gateway for staff login, interfacing with ID providers for token issuance and validation.
- Helm 1.1.0 (08-May-2026) removed `user_type` and all dependent business logic, improved middleware handling, and refined OIDC specification support.
- Helm 1.2.0 (15-Jun-2026) added optional auth-verify parameter and restructured codebase and deployment layout.
- Helm 1.2.1 (19-Jun-2026) fixed `AuthMiddleware` to correctly resolve nested FastAPI routes (required for FastAPI 0.137+) and bumped `openg2p-fastapi-common` from v1.1.6 to v1.1.7.
- Staff auth SSL verification is disabled by default on the develop branch (`IAM_STAFF_AUTH_VERIFY_SSL: false`).
- Agent Portal API and Beneficiary Portal API are scaffolded in develop but not yet active.

## Terminology introduced

- **IAM Service** — the OpenG2P identity and access management service, providing staff/agent/beneficiary portal authentication gateways.
- **IAM Staff Portal API** — the active API component that gatekeeps staff login and interfaces with ID providers for token issuance and validation.
- **IAM Agent Portal API** — scaffolded API for agent portal authentication (planned, not yet active).
- **IAM Bene Portal API** — scaffolded API for beneficiary portal authentication (planned, not yet active).
- **`0.0.0-develop`** — the rolling Helm chart version tracking the `develop` branch; not a stable release.
- **`openg2p-fastapi-common`** — shared FastAPI library used as a dependency by the IAM service.

## Cross-references

- IAM Service Helm chart repository (`iam-service` on GitHub under OpenG2P organisation)
- Docker Hub images: `openg2p/iam-staff-portal-api`, `openg2p/iam-agent-portal-api`, `openg2p/iam-bene-portal-api`
- `openg2p-fastapi-common` shared library
- Staff Portal (consumer of IAM Staff Portal API)
- ID Providers (interfaced by IAM for token issuance and validation)
- FastAPI framework (version compatibility note at 0.137+)

## Notes for synthesis

- The repo consolidation (three repos → one) is a significant structural change; entity pages for IAM should reflect the new single-repo layout and not reference the old split repos as current.
- SSL verification disabled by default on develop (`IAM_STAFF_AUTH_VERIFY_SSL: false`) is a security-relevant default that should be flagged in any entity page describing the IAM deployment surface.
- The FastAPI 0.137+ routing fix in 1.2.1 implies the service targets recent FastAPI versions; synthesis should note the minimum FastAPI version constraint.
- Agent and Beneficiary Portal APIs being "scaffolded (planned)" means the develop Docker images exist but the APIs are not functional — avoid implying multi-portal support is live.
