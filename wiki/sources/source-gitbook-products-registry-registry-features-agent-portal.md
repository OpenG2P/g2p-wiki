---
title: Agent Portal — Registry Feature
type: source
slug: source-gitbook-products-registry-registry-features-agent-portal
sources:
  - gitbook/products/registry/registry/features/agent-portal.md
related: []
tags:
  - registry
  - agent-portal
  - verifiable-credentials
  - keycloak
  - iam
  - oidc
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 76f11aa7db4ec4c8245e59ce895738185309d840208a8bcad3426165126970b7
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/features/agent-portal
---
## Origin

GitBook page at `gitbook/products/registry/registry/features/agent-portal.md`, part of the OpenG2P Registry product documentation.

## Summary

The Agent Portal is a second staffed surface on the Registry Platform, distinct from the Staff Portal, designed for field agents working face-to-face with citizens. It authenticates against a dedicated Keycloak `agent` realm (separate from `staff`) to enforce strict permission boundaries between the two populations. The portal is disabled by default and must be explicitly enabled per deployment. Its architecture mirrors the Staff Portal's Backend-For-Frontend (BFF) pattern — a Next.js app whose `/api/*` routes proxy to backend APIs while keeping tokens out of the browser via httpOnly cookies. The portal currently carries two capabilities — Verifiable Credential issuance (a three-step flow: identity lookup, beneficiary authentication via eSignet, and credential push to Inji Certify) and Verifiable Credential verification (client-side QR decode, server-side COSE signature check). The landing page is a task-card list deliberately architected for extensibility, so new agent capabilities slot in without restructuring the app.

## Key claims

- The Agent Portal is **off by default**; `agentPortalApi.enabled` and `agentPortalUi.enabled` must be set to activate it.
- Agents authenticate against a Keycloak realm named `agent`; staff use the `staff` realm. An agent account grants nothing in the staff portal and vice versa.
- The realm and its confidential client (`agent-portal`) are created by `commons-services` `keycloak-init`, not the registry chart. The registry chart adds only the demo `agent` user.
- `keycloak-init` does not reset existing users' passwords, and the realm persists in the Keycloak database across registry reinstalls. Changing `global.agentUserPassword` only takes effect on a realm that does not yet have the user.
- Authentication uses a BFF pattern: the browser holds only httpOnly cookies it cannot read; `iam-agent-portal-api` owns the OIDC code exchange and session.
- Agent portal cookies are prefixed (`agent-X-Access-Token`, `agent-X-ID-Token`, etc.) via `IAM_AGENT_AUTH_COOKIE_PREFIX` to prevent cross-contamination with unprefixed staff portal cookies on a shared parent cookie domain.
- Sign-out is RP-initiated OIDC logout. If `global.agentPortalHostname` does not match the actual registry agent UI host, login still works but sign-out breaks (the logout redirect targets a non-serving host).
- `global.agentPortalHostname` drives three values simultaneously: `login_providers.default_redirect_uri`, Keycloak client `redirectUris`/`post.logout.redirect.uris`, and `IAM_AGENT_CORS_ALLOW_ORIGINS`.
- Permissions (`register:issue_credential`, `register:verify_credential`) are declared by the registry's `iam-register` Job and resolved by the **staff** IAM API's `/user-access/*` endpoint. An unregistered application or missing token claim silently returns an empty permission list (HTTP 200).
- `keycloak-init` does not reconcile roles onto an existing Keycloak client. Adding a role to an existing deployment requires adding it to the Keycloak client directly.
- VC issuance is a three-step sequential flow: (1) look up the beneficiary's national ID to confirm an ACTIVE, eligible record; (2) beneficiary authenticates via eSignet and the authenticated subject is checked against `foundational_id`; (3) claims are pushed to Inji Certify, which builds and signs the credential; the portal renders a printable PDF with signed QR.
- The beneficiary's eSignet authentication is re-checked at the moment of issue, not trusted from an earlier screen, in case the session window expired.
- VC verification is deliberately client-side for QR decoding (pdf.js → JS QR reader → PixelPass Base45 → zlib → hex CWT). The image never leaves the agent's device; only the hex payload is transmitted to the server.
- Server-side verification calls an in-cluster `verify-service`, which resolves the issuer's ES256 key from Certify's published JWKS and checks the COSE signature.
- Every verification is audited with its verdict.
- A variant registry rebuilds `agent-portal-api` from the platform image with its own extension, same pattern as `staff-api`, because registry-specific domain models must be mapped.
- Extending the portal requires: a new permission declared in `iam-register`, API routes guarded by that permission, BFF proxy routes in the UI, and a landing-page card enabled by that permission.

## Terminology introduced

- **Agent Portal** — the field-agent-facing staffed surface of the Registry Platform, distinct from the Staff Portal.
- **`agent` realm** — Keycloak realm dedicated to field agents, separate from the `staff` realm.
- **BFF (Backend-For-Frontend)** — the `/api/*` routes on the Next.js UI that act as a server-side proxy, keeping tokens in httpOnly cookies and out of the browser.
- **`iam-agent-portal-api`** — the IAM service acting as OIDC confidential client for the `agent` realm.
- **`IAM_AGENT_AUTH_COOKIE_PREFIX`** — configuration value that namespaces agent portal cookies to prevent cross-contamination with staff portal cookies.
- **`register:issue_credential`** — the permission required to perform VC issuance.
- **`register:verify_credential`** — the permission required to perform VC verification.
- **PixelPass** — library used client-side to unwrap Base45 → zlib → hex CWT from a QR code payload.
- **`iam-register` Job** — the Kubernetes Job in the registry chart that registers the `agent-portal` application and its permissions with IAM.
- **`global.agentPortalHostname`** — helm value that must be set to the real agent UI hostname; drives logout redirect URI, Keycloak client redirect URIs, and CORS allow-origins simultaneously.

## Cross-references

- Registry Platform (Staff Portal, agent-portal-ui, agent-portal-api)
- IAM (iam-agent-portal-api, keycloak-init, iam-register, commons-services)
- Keycloak (`agent` realm, `staff` realm, confidential client)
- eSignet (beneficiary authentication in the issuance flow)
- Inji Certify (credential building, COSE signing, JWKS publication)
- Verifiable Credential Issuance platform service
- Verification platform service (verify-service, ES256/COSE signature check)

## Notes for synthesis

- The sign-out misconfiguration hazard (`global.agentPortalHostname` mismatch) is a notable operator footgun: login succeeds, only logout breaks, and the root cause is that `commons-services` must be told a hostname the registry chart owns. Worth surfacing in any deployment playbook or entity page for the registry chart.
- The claim that permissions are resolved by the **staff** IAM `/user-access/*` endpoint (not a separate agent IAM endpoint) is architecturally significant — it means the staff IAM service is a dependency of the agent portal's permission resolution path, not just of the staff portal.
- The silent-empty-list behaviour (HTTP 200 with no permissions when the application is unregistered or roles are missing from the token) is a known sharp edge that could cause confusing "no capabilities shown" scenarios during first-time setup or after reinstalls.
- The client-side QR decode / no-image-upload design is a deliberate privacy choice, worth capturing in a concept page on VC verification privacy.
