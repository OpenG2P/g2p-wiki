---
title: Identity and Access Management (IAM and RBAC Overview)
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
created: 2026-05-07T00:00:00.000Z
updated: 2026-05-07T00:00:00.000Z
confidence: high
source_hash: 34ab0e4f05b91171ce612ece12b7c9287e68194b88c0acdfc6577edba6e84e4f
source_urls:
  - 'https://docs.openg2p.org/latest/identity-and-access-management'
---
## Origin

GitBook page at `gitbook/identity-and-access-management/README.md`, covering IAM and RBAC concepts within the OpenG2P platform.

## Summary

OpenG2P uses a decoupled IAM architecture: authentication is delegated to an external Identity Provider (Keycloak by default, but swappable), while authorization (RBAC) is centralised in a dedicated `openg2p-iam-service`. Three user channels — Staff, Agent, and Beneficiary — are isolated at the Keycloak realm level and at the database level; only the Staff channel is fully implemented as of v1.0.0. Each business product (Registry, PBMS, Bridge, SPAR) runs three independent API runtimes, one per channel, each of which validates JWTs and delegates RBAC resolution to a shared IAM library rather than embedding access control logic directly. The design emphasises separation of concerns, channel isolation, and independent scalability of IAM and product API runtimes.

## Key claims

- Keycloak is the default IdP but OpenG2P supports multiple IdPs in a single installation; for example, the Beneficiary Portal may use eSignet while the Staff Portal uses Keycloak.
- Three realms are defined: `staff`, `agents`, and `beneficiaries`, each providing security isolation and independent lifecycle management.
- Staff realm clients include `openg2p-registry` (confidential), Rancher, Keycloak (internal), and MinIO.
- JWT tokens carry a `resource_access` claim containing application-specific roles; this is the primary claim used for RBAC enforcement in product APIs.
- The IAM service (`openg2p-iam-service`) owns authentication orchestration, token mediation, and RBAC enforcement support; it is backed by separate databases per channel.
- Only `openg2p-iam-staff-api` is active; `openg2p-iam-agent-api` and `openg2p-iam-bene-api` are planned.
- Product APIs import a shared IAM library and call permission validation methods rather than duplicating RBAC logic.
- RBAC for third-party applications (Rancher, Keycloak, MinIO) is self-managed by those applications, not by the IAM service.
- Login and logout events are stored as transactional audit data per channel.
- Authentication follows the OIDC Authorization Code Flow; SSO within the staff realm allows a single login to access multiple applications.

## Terminology introduced

- **IdP** — External Identity Provider; Keycloak by default.
- **Realm** — Logical isolation boundary in Keycloak, one per user channel.
- **Client** — Application registered with the IdP.
- **IAM Service** — OpenG2P's central service (`openg2p-iam-service`) managing RBAC logic; distinct from the IdP.
- **IAM Library** — Shared library imported by product APIs to resolve permissions without embedding RBAC logic.
- **resource_access** — JWT claim carrying application-specific roles, critical for RBAC enforcement.
- **Channel** — One of three independent user audiences: Staff, Agent, or Beneficiary; each has its own realm, database, and API runtime.

## Cross-references

- Keycloak (external identity provider)
- eSignet (alternative IdP, mentioned for Beneficiary Portal)
- openg2p-iam-service and openg2p-iam-service-deployment repositories
- Registry RBAC roles and permissions (detailed in Registry documentation)
- Registry, PBMS, Bridge, SPAR — products with per-channel API runtimes
- Rancher, MinIO — third-party applications integrated with the staff realm

## Notes for synthesis

- The document skips section numbers 9, 10, and 11 entirely; either they were removed or never written. The synthesis pass should flag this gap if a fuller IAM design document is expected.
- Agent and Beneficiary RBAC APIs are described as "planned" with no implementation detail; entity pages for those channels should carry `confidence: low` or `needs-review` until a source with implementation detail is ingested.
- The claim that RBAC for third-party apps (Rancher, Keycloak, MinIO) is "self-managed" (section 8.2 labels them all as "Internal") appears contradictory — section 8.1 says third-party RBAC is self-managed, but section 8.2 shows all three as "Internal". This inconsistency should be noted in `wiki/contradictions.md`.
