---
title: "Configure eSignet Auth Provider for ID Authentication"
type: source
slug: source-gitbook-configure-esignet-auth-provider-for-id-authentication
sources:
  - gitbook/products/registry/registry/social-registry/features/id-integration/id-authentication/user-guides/configure-esignet-auth-provider-for-id-authentication.md
related: []
tags:
  - esignet
  - id-authentication
  - oidc
  - social-registry
  - pbms
  - oauth
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook user guide at `gitbook/products/registry/registry/social-registry/features/id-integration/id-authentication/user-guides/configure-esignet-auth-provider-for-id-authentication.md`, part of the Social Registry / ID Integration section.

## Summary

This guide describes step-by-step how to configure eSignet as an OAUTH/OIDC authentication provider inside PBMS (the Odoo-based Program and Beneficiary Management System) so that end-users can log in via eSignet. The setup requires an eSignet client with a public/private JWKS key pair, two pre-created ID types (NATIONAL ID and NATIONAL ID TOKEN), and two Odoo modules — OpenID Connect Authentication and G2P Auth: OIDC - Reg ID. Configuration is done through the PBMS Settings UI under Users & Companies → OAUTH Providers, where a new provider record is created with specific values for the auth flow, token map, client credentials, and G2P-specific registrant ID type field.

## Key claims

- The allowed redirect URI for the eSignet client must be `https://socialregistry.your.org/auth_oauth/g2p_registry_id/authenticate`.
- The OIDC Token Map default must be modified: `sub: user_id` must be replaced with `individual_id: user_id`, mapping eSignet's `individual_id` claim to the PBMS user identity.
- Client Authentication Method must be set to **Private Key JWT** (not client secret).
- Auth Flow must be **OpenID Connect Authorization Code Flow**.
- The "Allowed", "Allowed in Self Service Portal", and "Allowed in Service Provider Portal" checkboxes must all be unchecked for this provider.
- Allow Signup must be set to "Denies user signup (invitation only)".
- Sync User Groups must be set to "Never".
- The G2P Registrant ID Type field must reference a pre-existing ID type (e.g., NATIONAL ID) configured in the Registry.
- Authorization URL, Userinfo URL, Token Endpoint, and JWKS URL are sourced from eSignet's well-known OIDC discovery configuration.
- Two Odoo modules must be installed before configuration: OpenID Connect Authentication and G2P Auth: OIDC - Reg ID.

## Terminology introduced

- **eSignet Authentication Provider** — an OAUTH/OIDC provider record in PBMS that delegates authentication to eSignet.
- **JWKS** — JSON Web Key Set; a public/private key pair used for client authentication via Private Key JWT.
- **Private Key JWT** — OIDC client authentication method where the client signs assertions with its private key rather than using a shared secret.
- **G2P Auth: OIDC - Reg ID** — an Odoo module that extends standard OIDC login to link authenticated identities to Registry registrant ID records.
- **G2P Registrant ID Type** — a provider-level configuration field (introduced by the G2P Auth: OIDC - Reg ID module) that maps the OIDC-authenticated identity to a specific ID type in the Registry.
- **Token Map** — an OIDC provider field in Odoo mapping OIDC claims to Odoo user fields; G2P overrides the default `sub` claim with `individual_id`.

## Cross-references

- eSignet (external identity and authentication platform; client must be pre-created there)
- PBMS (Program and Beneficiary Management System; hosts the OAUTH Providers configuration UI)
- Social Registry (the deployment context for this auth provider)
- OpenID Connect Authentication (Odoo module; prerequisite)
- G2P Auth: OIDC - Reg ID (Odoo module; prerequisite; introduces G2P REG ID SETTINGS section)
- ID Types configuration (Registry configuration; NATIONAL ID and NATIONAL ID TOKEN must exist before provider setup)
- ID Authentication Process (follow-on guide for authenticating an individual after provider is configured)

## Notes for synthesis

- The redirect URI path `/auth_oauth/g2p_registry_id/authenticate` is non-standard; it is specific to the G2P Auth: OIDC - Reg ID Odoo module. Entity pages for that module should document this path as a required URL surface.
- The `individual_id: user_id` token map override is a critical divergence from vanilla Odoo OIDC behavior and implies eSignet issues an `individual_id` claim rather than a standard `sub` claim for G2P-enrolled individuals. Concept pages on identity resolution should note this.
- All three "Allowed" portal checkboxes being unchecked is not explained; synthesis should flag whether this means the provider is restricted to a specific portal not covered by those flags, or whether it is intentionally login-only with no self-service exposure.
- The guide does not explain why Allow Signup is set to "Denies" — likely because registrants must already exist in the Registry before they can authenticate, but this is inferred, not stated.
