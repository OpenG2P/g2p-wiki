---
title: Authentication - Staff Portal
type: source
slug: source-gitbook-staff-portal-authentication-staff-portal
sources:
  - gitbook/staff-portal/authentication-staff-portal.md
related: []
tags:
  - staff-portal
  - authentication
  - iam
  - keycloak
  - oauth
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: caa111de5feb5f29ce92238c1df3e039f7d7d23cb7202624f129707106c429c0
source_urls:
  - https://docs.openg2p.org/platform/portals-and-apps/staff-portal/authentication-staff-portal
---
## Origin

GitBook page at `gitbook/staff-portal/authentication-staff-portal.md`, part of the Staff Portal section of the OpenG2P documentation.

## Summary

The Staff Portal does not handle authentication directly; it delegates entirely to the IAM service. When a user visits the portal, the portal calls an IAM endpoint (`POST {IAM_URL}/auth/start_authentication_transaction`) which returns a Keycloak redirect URL. The user is sent to Keycloak to authenticate, after which Keycloak returns an authorization code to IAM. IAM completes the OAuth token exchange (access token and ID token) and redirects the user back to the Staff Portal with a valid session. This design centralises all authentication logic, token exchange, and session handling in IAM rather than duplicating it in the portal.

## Key claims

- The Staff Portal calls `GET /api/auth/login?redirect_uri=<target>` on itself to initiate login, which in turn calls `POST {IAM_URL}/auth/start_authentication_transaction`.
- IAM responds with a `redirectUrl` pointing to Keycloak's OpenID Connect authorization endpoint, including PKCE parameters (`code_challenge`, `code_challenge_method=S256`).
- The full OAuth authorization-code-with-PKCE flow is handled inside IAM, not the Staff Portal.
- After authentication, IAM redirects the user back to `http://staff-portal.openg2p.my` with session/cookies already established.
- Post-login, users may access Registry, PBMS, G2PBridge, SPAR, Rancher, Superset Dashboard, Keycloak Admin Console, S3 object store, and ODK — subject to their roles.

## Terminology introduced

- **IAM** — Identity and Access Management service; the centralised authentication broker between the Staff Portal and Keycloak.
- **Login provider ID** — An identifier (e.g., `Keycloak`) passed to IAM to select which identity provider to use.
- **start_authentication_transaction** — The IAM endpoint that initiates an authentication flow and returns a redirect URL.

## Cross-references

- Staff Portal (the authenticated application)
- IAM service (the authentication broker)
- Keycloak (the underlying identity provider, hosted at `keycloak2.openg2p.org`)
- Registry, PBMS, G2PBridge, SPAR (modules accessible post-login)
- Rancher, Superset Dashboard, Keycloak Admin Console, S3, ODK (infrastructure/tooling accessible post-login)

## Notes for synthesis

- The source confirms the Staff Portal's authentication is fully delegated to IAM — this is a meaningful architectural constraint worth capturing in the IAM and Staff Portal entity pages.
- The PKCE flow parameters in the example redirect URL confirm the IAM→Keycloak leg uses PKCE (`S256`), which is security-relevant.
- The list of post-login accessible modules (Registry, PBMS, G2PBridge, SPAR, etc.) implies IAM enforces role-based access to determine which cards appear — the source does not detail how this role mapping works, leaving a gap for the IAM entity page.
- No information is given about session expiry, token refresh, or logout flows.
