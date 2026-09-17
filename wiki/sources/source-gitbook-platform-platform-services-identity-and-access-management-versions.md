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
  - helm
  - docker
  - keycloak
  - fastapi
created: 2026-09-13T00:00:00.000Z
updated: 2026-09-13T00:00:00.000Z
confidence: high
source_hash: d4261993029dc4d7383f942c01c61dc589836ac8200f9190f3d8f3ccdfa65a69
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/identity-and-access-management/versions
---
## Origin

GitBook page at `gitbook/platform/platform-services/identity-and-access-management/versions.md`, documenting release history for the IAM service (formerly `iam-service`, now `iam` repository).

## Summary

This page is a version matrix for the OpenG2P IAM service, covering Helm chart versions from 1.0.0 through the current develop build (0.0.0-develop.98). The IAM service ships three Docker images — `iam-staff-portal-api`, `iam-agent-portal-api`, and `iam-staff-ui` — all versioned together. The changelog reveals a rapid evolution from a simple staff-portal auth gateway (1.0.0) to a full admin console with data policies, agent portal support, CSRF protection, Redis-backed token refresh, and a UI for managing roles, permissions, and login providers (1.4.0+). The develop branch publishes chart versions as `0.0.0-develop.<run-number>` with Docker images tagged `develop`.

## Key claims

- The canonical source repository is `github.com/OpenG2P/iam`; the former `iam-service` repository is archived.
- Helm chart and Docker images follow matched semantic versions for tagged releases; develop branch uses `0.0.0-develop.N` chart and `develop` image tags.
- As of 1.4.0 (01-Sep-2026), the IAM service includes: IAM Staff UI (admin console for applications, roles, permissions, login providers, data policies), data policies with ALLOW/DISALLOW filters published to Keycloak, an evaluate API for PEPs, and the agent portal API enabled in Helm by default.
- As of 1.4.1, staff and agent auth cookies are separated; agent API auth capabilities match staff (logout, logged-in user endpoint); a `401` is returned when a token cannot be verified.
- As of 1.4.2, `openg2p-fastapi-common` was bumped to `1.2.1` and DB sessions use a shared `get_async_session_maker` across services.
- As of 1.3.0, refresh tokens are persisted in Redis with auto-refresh middleware, configurable refresh TTL, logout support, and CSRF protection for authenticated requests.
- As of 1.2.1, `AuthMiddleware` correctly resolves nested FastAPI routes (required for FastAPI 0.137+).
- As of 1.1.0, `user_type` and all dependent business logic were removed; OIDC specification was refined.
- The 1.0.0 release established the IAM Staff Portal API as a gateway for staff login, interfacing with ID providers for token issuance and validation.
- Partner JWT verification via `CryptoFactory` was introduced in `openg2p-fastapi-common` 1.2.0, consumed by IAM 1.4.0.

## Terminology introduced

- **IAM Staff Portal API** — backend service handling staff authentication, permission checks, and token management via Keycloak.
- **IAM Agent Portal API** — parallel backend for agent-facing authentication, introduced as a separate image in 1.4.0.
- **IAM Staff UI** — admin web console (introduced 1.4.0) for managing applications, roles, permissions, login providers, and data policies.
- **Data policies** — ALLOW/DISALLOW filters defined in IAM, published to Keycloak, and evaluated by a dedicated API for Policy Enforcement Points (PEPs).
- **DataPolicyMiddleware** — middleware introduced in 1.3.0 that enforces data policies on requests.
- **`get_async_session_maker`** — shared DB session factory from `openg2p-fastapi-common`, adopted across IAM services in 1.4.2.
- **`CryptoFactory`** — utility in `openg2p-fastapi-common` for partner JWT verification, consumed since IAM 1.4.0.

## Cross-references

- `openg2p-fastapi-common` (shared FastAPI library, dependency for IAM; versions 1.1.6, 1.1.7, 1.2.0, 1.2.1 cited)
- Keycloak (identity provider that IAM publishes data policies to and interfaces with for token issuance)
- Redis (used for refresh token persistence since 1.3.0)
- IAM Helm chart at `github.com/OpenG2P/iam/deployments/charts/openg2p-iam-service`
- Docker Hub images: `openg2p/iam-staff-portal-api`, `openg2p/iam-agent-portal-api`, `openg2p/iam-staff-ui`

## Notes for synthesis

- The version history shows a significant architectural expansion: IAM grew from a single staff-portal auth proxy to a multi-service system with a dedicated UI, agent portal, and data-policy enforcement. Entity pages for IAM should reflect the current multi-image deployment, not the simpler 1.0.x shape.
- The separation of staff and agent auth cookies in 1.4.1 implies two independent auth flows; synthesis of any IAM entity page should model both paths.
- `user_type` removal in 1.1.0 is a potentially breaking simplification — worth flagging if any downstream documentation still references it.
- The develop row's "Last modified" date (02-Sep-2026) is intended to be kept current manually; it is not a reliable proxy for actual code change dates.
