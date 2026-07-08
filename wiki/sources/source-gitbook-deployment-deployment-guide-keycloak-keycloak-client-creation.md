---
title: Keycloak Client Creation
type: source
slug: source-gitbook-deployment-deployment-guide-keycloak-keycloak-client-creation
sources:
  - gitbook/deployment/deployment-guide/keycloak/keycloak-client-creation.md
related:
  - entity-keycloak-init
  - entity-openg2p-deployment
tags:
  - keycloak
  - oidc
  - authentication
  - deployment
  - client-configuration
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 86a99156add21892f0995a7d67afd8ea796706362a48e1c658882cbf3ca1113d
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/keycloak/keycloak-client-creation
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/keycloak/keycloak-client-creation.md`, part of the OpenG2P deployment guide series.

## Summary

OpenG2P uses Keycloak as its OIDC authentication provider across all modules, with users and clients (OAuth2 application registrations) configured within Keycloak realms. This guide covers two mechanisms to create a Keycloak client: a 13-step manual procedure via the Keycloak admin UI, and an automated approach via a Helm chart (referenced as Keycloak Init Automation). The manual procedure configures an OpenID Connect client with specific authentication flows, claim mappers, and scope adjustments required for OpenG2P module compatibility. Notably, the default "Audience Resolve" mapper must be replaced with an explicit Audience mapper, and the "roles" scope must be removed in favour of a custom `client_roles` claim.

## Key claims

- Keycloak is the OIDC auth provider for all OpenG2P module login flows.
- Clients must be created per module (or per environment) and have their client ID and secret noted for use during module installation via Rancher UI.
- Required client settings: type `OpenID Connect`, authentication flows `Standard flow` and `Service accounts roles`, `Client authentication: On`, valid redirect URIs set to `*`.
- The "Audience Resolve" predefined mapper must be removed and replaced with an explicit Audience mapper that adds the client's own audience to both Access Token and ID Token.
- The "Client Roles" mapper must be updated to use `client_roles` as the token claim name and must be added to ID token and userinfo.
- The "roles" scope must be removed from the client's scope list after mapper configuration.
- An automated Helm-chart-based approach exists (Keycloak Init Automation) that can create all required clients in bulk.

## Terminology introduced

- **Client** — an OAuth2/OIDC application registration in Keycloak that allows a module or service to authenticate users via Keycloak.
- **Realm** — a Keycloak namespace grouping users, clients, and roles; OpenG2P deployments select or create a realm before configuring clients.
- **Client Scopes** — Keycloak mechanism for bundling claim mappers; OpenG2P requires specific predefined mappers and removal of the default "roles" scope.
- **Audience mapper** — a Keycloak token mapper that explicitly adds a named audience to Access and ID tokens; required because the default "Audience Resolve" mapper is insufficient for OpenG2P's needs.
- **client_roles** — the token claim name OpenG2P modules expect for client-level role assignments, replacing Keycloak's default roles claim structure.
- **Keycloak Init Automation** — a Helm chart that automates bulk creation of all Keycloak clients for an OpenG2P deployment.

## Cross-references

- Keycloak Init Automation (referenced as the automated alternative, lives at `keycloak-init-automation.md`)
- Rancher UI (used for OpenG2P module installation after client credentials are obtained)
- OpenG2P modules generally (all modules share this Keycloak client pattern)

## Notes for synthesis

- The requirement to remove "Audience Resolve" and substitute an explicit Audience mapper, plus remove the "roles" scope, are non-obvious and error-prone manual steps that synthesis passes covering authentication should flag as a known pitfall.
- Valid redirect URIs set to `*` is a permissive default appropriate for internal cluster deployments but may need tightening for production-facing deployments; the source does not flag this.
- The source references `keycloak-init-automation.md` but does not reproduce its content; the automated path is underspecified here.
