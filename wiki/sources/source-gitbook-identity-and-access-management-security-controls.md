---
title: 'Security Controls: Token Handling, Headers, CORS & CSRF Protection'
type: source
slug: source-gitbook-identity-and-access-management-security-controls
sources:
  - gitbook/identity-and-access-management/security-controls.md
related: []
tags:
  - iam
  - security
  - token-handling
  - cors
  - csrf
  - keycloak
  - oidc
created: 2026-05-07T00:00:00.000Z
updated: 2026-05-07T00:00:00.000Z
confidence: high
source_hash: 1671c8236e8d1926f9ba9717366864bb7a89881a9ed587661ee2b74c89c1d20c
source_urls:
  - >-
    https://docs.openg2p.org/latest/identity-and-access-management/security-controls
---
## Origin

GitBook page at `gitbook/identity-and-access-management/security-controls.md`, part of the OpenG2P Identity and Access Management documentation section.

## Summary

This source documents the security controls applied across OpenG2P's IAM layer, covering token strategy, HTTP security headers, CORS configuration, and CSRF protection. Access Tokens (issued by Keycloak as OIDC-compliant tokens) are stored in HttpOnly, Secure, SameSite=Lax cookies scoped to `/api` with a 15-minute lifetime; ID Tokens are used only for identity context and must not be used for API authorization. CSRF protection follows the Double Submit Cookie Pattern: a readable `csrf_token` cookie is issued alongside the HttpOnly `access_token`, and backends validate that the `X-CSRF-Token` request header matches the cookie value. Security headers (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `X-XSS-Protection`) are enforced by IAM APIs, while Content Security Policy is delegated to the Next.js UI layer with an open question about whether `unsafe-inline` is required for styles.

## Key claims

- OpenG2P uses OIDC-compliant tokens issued by Keycloak; ID Token is for identity context only, Access Token is the authoritative token for API authentication and RBAC.
- Access Token is stored in an HttpOnly cookie (`HttpOnly; Secure; SameSite=Lax; Path=/api; Max-Age=900`); this prevents JavaScript access and mitigates XSS token theft.
- The cookie `Domain` attribute is set to `.dev.openg2p.org` (pattern: `.<env>.<domain>`), enabling sharing across subdomains within the same environment.
- CSRF protection uses the Double Submit Cookie Pattern: `csrf_token` is a non-HttpOnly cookie readable by the frontend; backends reject requests where `X-CSRF-Token` header does not match the `csrf_token` cookie.
- CORS `allow_credentials = True` is set, requiring strict origin whitelisting; allowed origins include `staff-portal.openg2p.org`, `registry-staff-portal.openg2p.org`, and `pbms-staff-portal.openg2p.org`.
- Security headers enforced by IAM APIs: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `X-XSS-Protection: 1; mode=block`.
- Content Security Policy is implemented by the Next.js UI layer, not by IAM APIs; the policy includes `connect-src 'self' https://*.openg2p.org` and blocks frames with `frame-ancestors 'none'`.
- The source explicitly flags `style-src 'unsafe-inline'` as an open question — it is present in the documented CSP but marked uncertain.

## Terminology introduced

- **Double Submit Cookie Pattern** — CSRF mitigation where a readable cookie value must be echoed as a request header; the server validates both match.
- **HttpOnly cookie** — browser cookie attribute preventing JavaScript read access, used here to protect the Access Token.
- **SameSite=Lax** — cookie attribute limiting cross-site sending, providing baseline CSRF protection.
- **ID Token** — OIDC token representing authenticated user identity; OpenG2P restricts its use to session/user context, not API authorization.
- **Access Token** — OIDC token used for API authentication and RBAC; the primary security token in OpenG2P's IAM design.

## Cross-references

- Keycloak (Identity Provider issuing OIDC tokens)
- OpenG2P IAM API (enforces headers, issues cookies, validates CSRF)
- Staff Portal, Registry Staff Portal, PBMS Staff Portal (listed as CORS allowed origins)
- Next.js UI layer (responsible for implementing Content Security Policy)

## Notes for synthesis

- The `style-src 'unsafe-inline'` directive in the CSP is explicitly flagged as uncertain in the source (highlighted with a question "Do we need this?? Can our UI work without this?") — entity or concept pages on IAM security should note this as unresolved.
- The source documents section 6 twice (both "End-to-End Flow" and "Security Guarantees" are labelled `## 6`), indicating a minor authoring error in the source; content is not duplicated.
- The token lifetime (Max-Age=900, 15 minutes) applies to both `access_token` and `csrf_token` cookies per the documented configuration.
- No mention of refresh token handling or token rotation in this source — a potential gap for the IAM entity page.
