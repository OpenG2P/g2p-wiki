---
title: Keycloak Client Creation
type: source
slug: source-gitbook-deployment-deployment-guide-keycloak-keycloak-client-creation
sources:
  - gitbook/deployment/deployment-guide/keycloak/keycloak-client-creation.md
related:
  - concept-openg2p-security
tags:
  - keycloak
  - oidc
  - authentication
  - deployment
  - client-configuration
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 86a99156add21892f0995a7d67afd8ea796706362a48e1c658882cbf3ca1113d
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/keycloak/keycloak-client-creation
---
## Origin

GitBook page at `gitbook/deployment/deployment-guide/keycloak/keycloak-client-creation.md`, part of the OpenG2P deployment guide series.

## Summary

OpenG2P uses Keycloak as its OIDC authentication provider for all module logins and service connections. This guide describes how to create a Keycloak OIDC client with the settings required by OpenG2P modules, covering both a manual step-by-step procedure via the Keycloak Admin UI and a reference to an automated Helm-chart-based approach. The manual procedure spans client creation, credential retrieval, scope mapping (predefined mappers plus a custom Audience mapper), and removal of the default "roles" scope. The client ID and secret obtained must be supplied during OpenG2P module installation via the Rancher UI.

## Key claims

- Keycloak is the OIDC auth provider for all OpenG2P module logins; all users are configured there.
- Clients must be created in Keycloak so that applications can connect to it.
- Required client settings: type `OpenID Connect`, authentication `On`, flows `Standard flow` + `Service accounts roles`, valid redirect URIs `*`.
- After client creation, the client ID and secret (from the Credentials tab) must be recorded for use during module installation.
- Predefined mappers should be added from the Client Scopes tab; the "Audience Resolve" mapper must then be removed and replaced with a manually configured Audience mapper that adds to both Access Token and ID token.
- The `Client Roles` mapper must be updated to set Token Claim Name to `client_roles` and enable "Add to ID token" and "Add to userinfo".
- The default "roles" scope must be removed from the client after mapper configuration.
- An automated alternative exists via the Keycloak Init Automation Helm chart (referenced as `keycloak-init-automation.md`).

## Terminology introduced

- **Keycloak client** — a configuration entry in Keycloak representing an application that is permitted to use Keycloak for authentication.
- **Client Scopes** — Keycloak mechanism for bundling claims/mappers that are attached to a client's tokens.
- **Predefined Mappers** — a set of standard claim mappers available in Keycloak that can be added to a client scope in bulk.
- **Audience mapper** — a Keycloak mapper that adds the client ID to the `aud` claim of access and ID tokens.
- **Client Roles mapper** — a Keycloak mapper that exposes the client's roles as a token claim (`client_roles` in this config).

## Cross-references

- Keycloak Init Automation (Helm chart for automated client creation) — referenced as a companion guide (`keycloak-init-automation.md`)
- OpenG2P module installation via Rancher UI — the downstream consumer of the client ID and secret
- OpenG2P cluster — the environment where Keycloak is deployed

## Notes for synthesis

- The guide is purely procedural; it does not specify which OpenG2P modules require which specific client configurations, so entity pages for individual modules may need their own client-specific notes.
- The wildcard `*` for valid redirect URIs is noted without a security caveat — synthesis passes covering security posture should flag this.
- The automated path is only referenced, not described here; the companion page `keycloak-init-automation.md` is the authoritative source for that flow.
