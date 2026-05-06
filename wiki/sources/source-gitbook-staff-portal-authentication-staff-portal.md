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
  - sso
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 58fe03795e96850e868fa46bc8470f849a9c4ded5411653d924ff66f4b5f6783
source_urls:
  - 'https://docs.openg2p.org/latest/staff-portal/authentication-staff-portal'
---
## Origin

GitBook page at `gitbook/staff-portal/authentication-staff-portal.md`, documenting the authentication flow for the OpenG2P Staff Portal.

## Summary

The Staff Portal delegates all authentication to a centralised IAM service rather than interacting directly with Keycloak or handling OAuth flows itself. When a user accesses the portal, it calls an IAM endpoint to initiate an authentication transaction, receiving a redirect URL pointing to Keycloak. The full OAuth 2.0 PKCE flow (including token exchange) is handled inside IAM, which then establishes a session and redirects the authenticated user back to the Staff Portal. Post-login, users are presented with application cards for the modules their roles permit.

## Key claims

- The Staff Portal calls `POST {IAM_URL}/auth/start_authentication_transaction` to initiate login, passing a login-provider ID (e.g., Keycloak) and a `redirect_uri`.
- IAM responds with a `redirectUrl` pointing to Keycloak's OpenID Connect authorization endpoint, using PKCE (`code_challenge`/`code_challenge_method=S256`).
- The portal itself never directly exchanges OAuth authorization codes — IAM handles the code-for-token exchange, obtaining both an Access Token and an ID Token.
- IAM establishes the session/cookies and redirects the user back to `http://staff-portal.openg2p.my` after successful authentication.
- After login, the portal presents module cards; accessible modules depend on the user's roles and include: Registry, PBMS, G2PBridge, SPAR, Rancher, Superset Dashboard, Keycloak Admin Console, MinIO, and ODK.
- The portal's own login API endpoint is `GET /api/auth/login?redirect_uri=<target>`.

## Terminology introduced

- **IAM** — Identity and Access Management service; the centralised authentication broker that sits between the Staff Portal and Keycloak.
- **Start authentication transaction** — the IAM API operation (`POST {IAM_URL}/auth/start_authentication_transaction`) that begins the login flow.
- **Staff Portal** — the unified web front-end through which staff access all OpenG2P modules.

## Cross-references

- IAM service (OpenG2P Identity and Access Management)
- Keycloak (identity provider, realm `master`)
- Registry module
- PBMS (Payments and Beneficiary Management System)
- G2PBridge
- SPAR
- Rancher
- Superset Dashboard
- MinIO
- ODK

## Notes for synthesis

- The source uses `keycloak2.openg2p.org` in the example redirect URL — the "2" suffix may indicate a staging or secondary Keycloak instance; worth verifying against deployment docs.
- The IAM callback URL shown is `http://iam.openg2p.my/auth/callback`; the Staff Portal URL is `http://staff-portal.openg2p.my` — both are HTTP (not HTTPS), which may be domain examples rather than production URLs.
- No information is provided about token storage, session timeout, or logout flow; synthesis passes covering IAM or session management should flag these gaps.
