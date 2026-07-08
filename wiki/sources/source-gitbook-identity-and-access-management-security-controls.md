---
title: 'Security Controls: Token Handling, Headers, CORS & CSRF Protection'
type: source
slug: source-gitbook-identity-and-access-management-security-controls
sources:
  - gitbook/identity-and-access-management/security-controls.md
related:
  - entity-pbms
tags:
  - iam
  - security
  - tokens
  - csrf
  - cors
  - keycloak
  - oidc
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 1671c8236e8d1926f9ba9717366864bb7a89881a9ed587661ee2b74c89c1d20c
source_urls:
  - >-
    https://docs.openg2p.org/latest/identity-and-access-management/security-controls
---
## Origin

GitBook page at `gitbook/identity-and-access-management/security-controls.md`, part of the OpenG2P Identity and Access Management documentation section.

## Summary

This document specifies the security controls applied across the OpenG2P IAM layer, covering token strategy, cookie configuration, HTTP security headers, CORS policy, and CSRF protection. OpenG2P uses OIDC-compliant tokens from Keycloak, with a strict separation between the ID Token (identity context only) and the Access Token (API authorization). The Access Token is stored in an HttpOnly, Secure, SameSite=Lax cookie scoped to `/api`, with a 15-minute lifetime. CSRF protection follows the Double Submit Cookie Pattern: a separate `csrf_token` cookie (not HttpOnly) is read by the frontend and submitted as a header, validated server-side in all APIs. CORS is restricted to a whitelist of known staff portal origins with `allow_credentials=True`. Content Security Policy implementation is delegated to the Next.js UI layer, with one open question noted about `style-src 'unsafe-inline'`.

## Key claims

- OpenG2P uses Keycloak as the Identity Provider issuing OIDC-compliant ID and Access Tokens.
- The ID Token is used only during the authentication phase for user context; it must NOT be used for API authorization.
- The Access Token is the sole authoritative token for API authentication, role extraction, and RBAC enforcement.
- Access Token is stored in an HttpOnly cookie (`access_token`) with attributes: `Secure`, `SameSite=Lax`, `Path=/api`, `Max-Age=900` (15 minutes), `Domain=.dev.openg2p.org`.
- The `Domain=.dev.openg2p.org` pattern enables subdomain sharing within a single environment; format is `<env>.<domain>`.
- IAM APIs enforce three security headers: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `X-XSS-Protection: 1; mode=block`.
- CORS `allow_origins` is restricted to specific staff portal domains: `staff-portal.openg2p.org`, `registry-staff-portal.openg2p.org`, `pbms-staff-portal.openg2p.org`.
- CORS `allow_credentials=True` requires strict origin whitelisting and enables automatic cookie transmission.
- CSRF protection uses the Double Submit Cookie Pattern: a `csrf_token` UUID cookie (not HttpOnly, so JS-readable) paired with an `X-CSRF-Token` request header.
- Backend CSRF validation checks that the `X-CSRF-Token` header matches the `csrf_token` cookie on every state-changing request.
- The full authentication flow: IdP issues tokens → IAM API sets HttpOnly `access_token` cookie and `csrf_token` cookie → frontend reads csrf_token and adds it as a header on each request → backend validates both.
- Content Security Policy is the responsibility of the Next.js UI layer; the policy draft includes `connect-src 'self' https://*.openg2p.org`.
- Cookie-based token storage was chosen specifically to protect against XSS (tokens inaccessible to JavaScript).

## Terminology introduced

- **Double Submit Cookie Pattern** — CSRF mitigation where the same token value is sent both as a cookie and as a request header; the server validates they match.
- **HttpOnly cookie** — browser cookie flag that prevents JavaScript access, used to protect the access token against XSS theft.
- **SameSite=Lax** — cookie attribute that blocks cross-site POST requests while allowing same-site and top-level navigation, providing CSRF resistance.
- **ID Token** — OIDC token representing authenticated user identity; used for session/user context only, not for API authorization decisions.
- **Access Token** — OIDC token granting API access; the primary security token used for RBAC enforcement in OpenG2P backends.

## Cross-references

- Keycloak (Identity Provider issuing OIDC tokens)
- OpenG2P IAM API (sets and validates cookies, enforces CSRF and security headers)
- Staff Portal, Registry Staff Portal, PBMS Staff Portal (whitelisted CORS origins)
- Next.js UI layer (responsible for Content Security Policy implementation)
- OpenG2P RBAC / IAM system (consumes Access Token for role extraction)

## Notes for synthesis

- The document has an open, unresolved question inline: `style-src 'unsafe-inline'` in the CSP draft is marked with a question about whether the UI requires it. This is a gap that should be flagged when synthesising the IAM security concept or any entity page covering the UI layer.
- The `Max-Age=900` (15 minutes) applies to both the `access_token` and `csrf_token` cookies; the document does not describe token refresh or session extension behaviour.
- The CORS whitelist is environment-agnostic in the example (uses production domains); the cookie `Domain` attribute uses `dev` subdomain in examples — the relationship between environments and CORS config is not explained.
- Section numbering in the source skips from 1.5 to 1.7 (no 1.6); no content appears to be missing, but the gap is worth noting.
