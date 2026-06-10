---
title: Identity and Access Management — OpenG2P IAM Overview
type: source
slug: source-gitbook-identity-and-access-management-readme
sources:
  - gitbook/identity-and-access-management/README.md
related: []
tags:
  - iam
  - rbac
  - keycloak
  - authentication
  - authorization
  - identity
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 34ab0e4f05b91171ce612ece12b7c9287e68194b88c0acdfc6577edba6e84e4f
source_urls:
  - 'https://docs.openg2p.org/latest/identity-and-access-management'
---
## Origin

GitBook documentation page at `gitbook/identity-and-access-management/README.md`, describing IAM and RBAC architecture within the OpenG2P platform.

## Summary

OpenG2P uses a decoupled IAM architecture where authentication is delegated to an external Identity Provider (Keycloak by default, but swappable) and authorization (RBAC) is handled internally by a dedicated IAM service (`openg2p-iam-service`). Three user channels — Staff, Agents, and Beneficiaries — are isolated at the Keycloak realm level and at the database level. As of v1.0.0, only the Staff channel is fully implemented; Agent and Beneficiary channels are planned. Product APIs (Registry, PBMS, Bridge, SPAR) each run three independent runtimes per channel and enforce permissions via a shared IAM library rather than duplicating RBAC logic internally. The JWT `resource_access` claim is the primary vehicle for role propagation from Keycloak into OpenG2P products.

## Key claims

- Authentication is handled by Keycloak (default); other IdPs are supported, and multiple IdPs can coexist in a single installation (e.g., eSignet for Beneficiary Portal, Keycloak for Staff Portal).
- Authorization (RBAC) is centralized in the IAM service, not embedded in individual product APIs.
- Three user channels exist: Staff, Agents, Beneficiaries — each maps to a dedicated Keycloak realm (`staff`, `agents`, `beneficiaries`) and a separate IAM database.
- Staff channel (v1.0.0) is fully implemented; Agent and Beneficiary channels are planned.
- The IAM service owns the authentication transaction lifecycle: login redirection, authorization code exchange, session management, and token validation/normalization.
- JWT tokens follow OIDC standards; the `resource_access` claim carries per-application roles and is the key field for RBAC enforcement.
- Product APIs import a shared IAM library to resolve permissions; they do not duplicate RBAC logic.
- Each product (Registry, PBMS, Bridge, SPAR) exposes three independent API runtimes per channel (staff, agent, beneficiary).
- IAM API runtimes are per-channel FastAPI services, independently deployed and scaled.
- The IAM service data model distinguishes configuration data (applications, roles, permissions, identity providers — Staff only) from transactional data (login/logout logs — all channels).
- Roles and permissions for third-party applications (Rancher, MinIO, Keycloak) are self-managed by those applications; only OpenG2P product roles are managed by the IAM service.
- Staff realm SSO: one login grants access to multiple applications sharing the Keycloak realm session.

## Terminology introduced

- **IdP** — External Identity Provider; Keycloak is the default but others (e.g., eSignet) are supported.
- **Realm** — Keycloak logical isolation boundary; one per user channel in OpenG2P.
- **Client** — Application registered within a Keycloak realm (e.g., `openg2p-registry`).
- **IAM Service** — OpenG2P's central service managing RBAC logic (`openg2p-iam-service`).
- **`resource_access`** — JWT claim containing per-application role assignments; the critical RBAC signal in OpenG2P tokens.
- **Channel** — One of three user personas (Staff, Agent, Beneficiary), each with independent identity, API, and scaling boundaries.
- **IAM library** — Shared library imported by product APIs to perform permission validation without duplicating RBAC logic.

## Cross-references

- openg2p-iam-service (repository)
- openg2p-iam-service-deployment (repository)
- Keycloak (external identity provider)
- eSignet (alternative IdP, mentioned for Beneficiary Portal)
- OpenG2P Registry, PBMS, Bridge, SPAR (products that consume the IAM service)
- Rancher, MinIO (third-party applications registered in the Staff realm)
- Registry RBAC roles and permissions documentation (linked from this page)

## Notes for synthesis

- The document skips section numbers 9, 10, and 11 entirely — jumping from section 8 to section 12. This likely indicates content that was planned but not yet written, or removed. Worth flagging as a gap when building a concept page for IAM.
- Agent and Beneficiary channels are described as "foundational design" only; the entity page for the IAM service should mark those as planned/unimplemented to avoid overstating coverage.
- The token structure shown is illustrative (example JSON with placeholder values), not a machine-readable spec. The synthesis pass should not treat it as a normative schema.
- No explicit versioning is given for the IAM service itself; v1.0.0 is mentioned only in the context of the Staff channel being complete.
