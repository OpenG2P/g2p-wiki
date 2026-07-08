---
title: Authentication - Staff Portal
type: source
slug: source-gitbook-staff-portal-authentication-staff-portal
sources:
  - gitbook/staff-portal/authentication-staff-portal.md
related:
  - entity-iam-service
  - entity-openg2p-iam-service
  - entity-pbms
  - entity-spar
tags:
  - authentication
  - staff-portal
  - iam
  - keycloak
  - oauth
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 58fe03795e96850e868fa46bc8470f849a9c4ded5411653d924ff66f4b5f6783
source_urls:
  - 'https://docs.openg2p.org/latest/staff-portal/authentication-staff-portal'
---
## Origin

GitBook documentation page at `gitbook/staff-portal/authentication-staff-portal.md` describing the Staff Portal authentication flow.

## Summary

The Staff Portal delegates all authentication to a centralized IAM service rather than handling OAuth flows directly. When a user accesses the portal, it calls an IAM endpoint to initiate an authentication transaction, receives a Keycloak redirect URL from IAM, and sends the user there. Keycloak handles the credential exchange and returns an authorization code to IAM, which completes the token exchange and establishes a session before redirecting the user back to the portal. This design centralizes token exchange, session handling, and login-provider configuration inside IAM, keeping the Staff Portal itself stateless with respect to authentication.

## Key claims

- The Staff Portal calls `POST {IAM_URL}/auth/start_authentication_transaction` (via its own `GET /api/auth/login?redirect_uri=<target>`) to begin the login flow, passing a login provider ID and redirect URI.
- IAM returns a `redirectUrl` (a full Keycloak OIDC authorization URL with PKCE parameters) and a `state` value; the portal redirects the user to that URL.
- The full OAuth/OIDC code exchange happens inside IAM, not the Staff Portal — Keycloak returns the authorization code to IAM, and IAM exchanges it for access and ID tokens.
- IAM establishes the session/cookies and redirects the user back to the Staff Portal; the portal detects a valid session and renders the application card grid.
- After login, users see modules based on their roles: Registry, PBMS, G2PBridge, SPAR, Rancher, Superset Dashboard, Keycloak Admin Console, MinIO, and ODK.

## Terminology introduced

- **IAM** — the centralized identity and access management service that owns authentication transactions and token exchange on behalf of the Staff Portal.
- **Login provider ID** — an identifier passed to IAM that selects which upstream IdP (e.g., Keycloak) handles the actual credential check.
- **start_authentication_transaction** — the IAM endpoint that initiates an OAuth flow and returns a redirect URL to the caller.

## Cross-references

- Staff Portal — the web application whose authentication this document describes.
- IAM service — the intermediary that brokers authentication between the Staff Portal and Keycloak.
- Keycloak — the upstream identity provider; the source uses `keycloak2.openg2p.org` and the `master` realm as a concrete example.
- Registry, PBMS, G2PBridge, SPAR — OpenG2P modules accessible via the Staff Portal after authentication.
- Superset Dashboard, MinIO, ODK, Rancher — supporting tools accessible via the portal.

## Notes for synthesis

- The PKCE parameters (`code_challenge`, `code_challenge_method=S256`) visible in the example `redirectUrl` confirm the flow uses OAuth 2.0 PKCE, but the source does not explicitly call this out — synthesis should note it as an inference.
- The source does not describe token storage, refresh-token handling, or session expiry behaviour; these are gaps for future ingestion.
- The `client_id=staff-portal` in the example Keycloak URL implies a dedicated Keycloak client for the portal, but this is not stated explicitly.
