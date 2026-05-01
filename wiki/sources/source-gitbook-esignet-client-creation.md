---
title: "eSignet Client Creation User Guide"
type: source
slug: source-gitbook-esignet-client-creation
sources: [gitbook/products/registry/registry/social-registry/features/id-integration/id-authentication/user-guides/esignet-client-creation.md]
related: []
tags: [esignet, oidc, authentication, id-integration, social-registry, keycloak, mosip]
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook user guide at `gitbook/products/registry/registry/social-registry/features/id-integration/id-authentication/user-guides/esignet-client-creation.md`, covering how to register an OIDC client with eSignet for use within the Social Registry id-authentication feature.

## Summary

This guide describes the two-step procedure for creating an eSignet OIDC client for OpenG2P. The prerequisite is a Keycloak client with the `esignet_admin_access` scope already configured. The operator first generates a JWK key pair (a public/private key pair in JSON Web Key format), then calls the eSignet client-management REST API (`POST /v1/esignet/client-mgmt/oauth-client`) with a Keycloak bearer token. The API payload specifies the client's ID, name, public key, relying party ID, allowed user claims, authentication context references, redirect URIs, and client authentication method. For all OpenG2P-related clients, the `relyingPartyId` must be set to the fixed value `openg2p-auth-partner`.

## Key claims

- A Keycloak client with the `esignet_admin_access` client scope assigned as a default scope is required before creating the eSignet OIDC client.
- A JWK key pair must be generated first; `https://mkjwk.org` is listed as a suitable tool.
- The eSignet OIDC client is registered via `POST /v1/esignet/client-mgmt/oauth-client` on the eSignet host.
- API authentication uses a Keycloak bearer token obtained through the `client_credentials` grant type.
- For OpenG2P-related clients, `relyingPartyId` must be `openg2p-auth-partner`.
- The supported `userClaims` set is: `birthdate`, `address`, `gender`, `name`, `phone_number`, `picture`, `email`, `individual_id`.
- The supported `authContextRefs` are: `mosip:idp:acr:biometrics`, `mosip:idp:acr:generated-code`, `mosip:idp:acr:linked-wallet`.
- `clientAuthMethods` is fixed to `private_key_jwt`; `grantTypes` is fixed to `authorization_code`.
- A `clientNameLangMap` field is required; the example shows an `eng` (English) entry.

## Terminology introduced

- **eSignet** — The OpenID Connect identity provider used by OpenG2P for citizen-facing authentication.
- **OIDC client** — An OAuth 2.0 / OpenID Connect client registered with eSignet to initiate authentication flows.
- **relyingPartyId** — The identifier of the relying party in the eSignet trust model; the fixed value `openg2p-auth-partner` is used for all OpenG2P integrations.
- **authContextRefs (ACR)** — Authentication context references that declare which authentication methods the client accepts; values are namespaced under `mosip:idp:acr:`.
- **private_key_jwt** — The client authentication method where the client proves its identity by presenting a JWT signed with its registered private key.
- **JWK (JSON Web Key)** — Cryptographic key representation format used to supply the client's public key to eSignet.

## Cross-references

- eSignet (identity provider service)
- Keycloak (identity and access management, prerequisite configuration)
- MOSIP (implied by the `mosip:idp:acr:*` ACR namespace)
- OpenG2P Deployment (`openg2p-deployment` repository, post-installation steps for eSignet Keycloak client setup)
- Social Registry id-authentication feature (parent feature this guide belongs to)

## Notes for synthesis

- The document is purely operational (how-to), containing no architectural explanation of why these fields exist or how eSignet integrates with the broader Social Registry flow.
- The ACR values (`mosip:idp:acr:biometrics`, etc.) reveal hard coupling to the MOSIP IDP namespace; synthesis of the id-integration concept page should note this dependency.
- The `relyingPartyId = openg2p-auth-partner` convention is stated as a rule for all OpenG2P clients but is not explained further; its significance in MOSIP's trust hierarchy is not covered here.
- The guide references a post-installation guide at `openg2p-deployment/kubernetes/esignet` for the Keycloak prerequisite, but that document is not included in this source.
