---
title: Identity and Access Management — OpenG2P IAM Overview
type: source
slug: source-gitbook-identity-and-access-management-readme
sources:
  - gitbook/identity-and-access-management/README.md
related:
  - entity-iam-service
  - entity-openg2p-iam-service
  - entity-pbms
  - entity-registry-platform
  - entity-spar
tags:
  - iam
  - rbac
  - keycloak
  - authentication
  - authorization
  - identity
  - access-control
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 17bfd1e5a9a39b65c04f4031e3ba8098e3e5e736a814fbed2040444bb9bdcb45
source_urls:
  - 'https://docs.openg2p.org/latest/identity-and-access-management'
---
## Origin

GitBook documentation page at `gitbook/identity-and-access-management/README.md`, describing IAM and RBAC concepts within the OpenG2P platform.

## Summary

OpenG2P uses a decoupled IAM architecture where authentication is delegated to an external Identity Provider (Keycloak by default) while authorization (RBAC) is handled internally by a dedicated `iam-service`. Three independent user channels — Staff, Agents, and Beneficiaries — are isolated at the Keycloak realm level and at the database level. The `iam-service` repository contains `iam-core`, per-channel portal API packages, Docker images, and a Helm chart; as of v1.0.0 only the Staff channel is fully implemented. Product APIs (Registry, PBMS, Bridge, SPAR) each run three independent runtimes per channel, consume the IAM shared library for permission resolution, and never embed RBAC logic directly. Authentication follows the OIDC Authorization Code flow; the `resource_access` JWT claim is the critical carrier of application-scoped roles used for RBAC enforcement.

## Key claims

- OpenG2P uses Keycloak as the default IdP but supports multiple IdPs in a single installation (e.g., eSignet for the Beneficiary Portal alongside Keycloak for Staff).
- Three user channels exist: Staff, Agents, Beneficiaries — each mapped to a dedicated Keycloak realm and a separate IAM database.
- The central IAM service repository is `github.com/OpenG2P/iam-service` and contains `iam-core`, `iam-*-portal-api` packages, Docker images, and the Helm chart at `deployments/charts/openg2p-iam-service`.
- Only `openg2p-iam-staff-api` is active; `openg2p-iam-agent-api` and `openg2p-iam-bene-api` are planned.
- Each product (Registry, PBMS, Bridge, SPAR) runs three independent API runtimes — one per channel — that import the IAM library for permission checks rather than implementing RBAC themselves.
- RBAC roles and permissions for OpenG2P products are managed in the IAM service; third-party apps (Rancher, MinIO, Keycloak) manage their own RBAC internally.
- The `resource_access` field in the JWT is the authoritative source of application-specific roles for RBAC enforcement.
- IAM transactional data (login/logout logs) is stored per channel for audit purposes.
- Staff clients registered in Keycloak include `openg2p-registry` (confidential), Rancher, Keycloak (internal), and MinIO.
- Design principles: separation of concerns, centralized authorization, decoupled authentication via OIDC/OAuth2, realm- and database-level channel isolation, independent scalability per channel.

## Terminology introduced

- **IdP (Identity Provider)** — external system handling user authentication; Keycloak is the default.
- **Realm** — Keycloak's logical isolation boundary; one realm per user channel.
- **Client** — application registered with the IdP.
- **IAM Service** — the central OpenG2P service managing RBAC logic, distinct from the IdP.
- **resource_access** — JWT claim carrying per-application role assignments, critical for OpenG2P RBAC.
- **Channel** — one of three independent user types: Staff, Agent, Beneficiary.
- **iam-core** — the core IAM library/package within the `iam-service` repository.
- **user_type** — JWT claim used to identify channel membership (e.g., `STAFF`).

## Cross-references

- Keycloak (Identity Provider)
- OpenG2P Registry (product API, RBAC roles documented separately in Registry design docs)
- PBMS, Bridge, SPAR (product APIs with per-channel runtimes)
- MinIO, Rancher (third-party applications with self-managed RBAC registered as Keycloak clients)
- eSignet (alternative IdP mentioned for Beneficiary Portal)
- `iam-service` GitHub repository

## Notes for synthesis

- Section numbering jumps from 8 to 12 (sections 9–11 are absent); the document may be incomplete or those sections were removed.
- Agent and Beneficiary channel IAM APIs are planned but not yet implemented — entity pages for those channels should mark this as in-progress, not present.
- The document states RBAC logic is "centralized in IAM service, accessed via shared library" but does not specify the library's distribution mechanism (pip package, internal PyPI, git submodule) — a gap worth flagging in the entity page.
- Roles and permissions for the Registry platform are documented separately at the Registry RBAC design notes URL; that page should be ingested to complete the IAM picture.
