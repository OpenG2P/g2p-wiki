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
  - vc-issuance
  - iam
  - keycloak
  - bff
created: 2026-09-13T00:00:00.000Z
updated: 2026-09-13T00:00:00.000Z
confidence: high
source_hash: f80dfbb2fac6758a897e81c05384bff2e3e159ccbb635059c46a3b019a8d7d95
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/features/agent-portal
---
## Origin

GitBook page at `products/registry/registry/features/agent-portal.md` in the OpenG2P documentation repository.

## Summary

The Agent Portal is a second staffed surface on the Registry Platform, distinct from the Staff Portal, designed for field agents who serve citizens at a counter. It authenticates against a separate Keycloak `agent` realm, keeping agent and staff accounts completely isolated. The portal is off by default (`agentPortalApi.enabled` / `agentPortalUi.enabled`) and ships two initial capabilities: Verifiable Credential issuance (a three-step flow: beneficiary ID look-up, beneficiary eSignet authentication, and credential issue via Inji Certify) and VC verification (client-side QR decoding, server-side signature check, verdict display). Its landing page is a task-card list so new capabilities can be added without restructuring the application. Authentication follows the same Backend-For-Frontend pattern as the Staff Portal, with httpOnly cookies prefixed (`agent-X-*`) to avoid collision with staff cookies on the shared parent domain.

## Key claims

- The Agent Portal is off by default; both API and UI are gated by `agentPortalApi.enabled` and `agentPortalUi.enabled` helm values.
- Agents authenticate against Keycloak realm `agent`, using confidential client `agent-portal`; staff use realm `staff` and client `staff-portal`. Neither account grants access to the other portal.
- The `agent` realm and its confidential client are created by `commons-services`' `keycloak-init`; `keycloak-init` does not reset passwords or reconcile roles onto existing clients — roles added after realm creation must be added directly in Keycloak.
- The portal uses a Next.js BFF: the browser holds no token; httpOnly cookies are set by `iam-agent-portal-api` after completing the PKCE code exchange with Keycloak.
- Agent portal cookies are prefixed `agent-X-*` (controlled by `IAM_AGENT_AUTH_COOKIE_PREFIX`) to prevent silent token overwrite when both portals share a parent cookie domain; both IAM and Agent Portal API must use the same prefix.
- Sign-out is RP-initiated OIDC logout; if `global.agentPortalHostname` does not match the registry's actual agent UI host, logout breaks silently (login still works because it routes through the IAM callback).
- Permissions are resolved by the staff IAM API's `/user-access/*` endpoint, not a separate agent-specific service; two things must align: `resource_access['agent-portal']` roles in the token and an IAM application registered with mnemonic `agent-portal`.
- The two credential-related permissions are deliberately separate: `register:issue_credential` and `register:verify_credential` represent different risk levels.
- VC issuance is a three-step atomic screen: beneficiary ID look-up, beneficiary eSignet authentication (the subject returned is checked against `foundational_id`), and claim push to Inji Certify + PDF render.
- A registry can define multiple credential types via `vcDefinitions`; the agent picks the type before the look-up because the definition names the view used to resolve the beneficiary.
- VC verification decodes the QR entirely in the browser (pdf.js + JS QR reader + PixelPass: Base45 → zlib → hex CWT); only the signed hex payload is sent to the server — the image is never uploaded.
- Verification results are audited with their verdict (SUCCESS vs. forged/invalid).
- The portal has three components: `agent-portal-ui` (Next.js + BFF), `agent-portal-api` (registry-domain service), and `iam-agent-portal-api` (IAM OIDC client for the agent realm). Variant registries rebuild `agent-portal-api` from the platform image with their own extension.
- Adding a new agent capability requires: a permission on the `agent-portal` Keycloak client, API routes guarded by that permission, corresponding BFF proxy routes in the UI, and a landing-page card enabled by that permission — no change to the authentication model.

## Terminology introduced

- **Agent Portal** — the field-agent-facing Registry Platform surface, distinct from the Staff Portal
- **`agent` realm** — Keycloak realm exclusively for field agent accounts; separate from the `staff` realm
- **`agent-portal` (Keycloak client)** — confidential OIDC client in the `agent` realm, owned by `iam-agent-portal-api`
- **`iam-agent-portal-api`** — the IAM service component that acts as the OIDC confidential client for agent authentication
- **`agentPortalApi.enabled` / `agentPortalUi.enabled`** — helm feature flags controlling whether the agent surface is deployed
- **`IAM_AGENT_AUTH_COOKIE_PREFIX`** — configuration value that prefixes agent cookies (`agent-X-*`) to avoid collision with staff portal cookies
- **`global.agentPortalHostname`** — helm value that must match the registry's real agent UI hostname; controls OIDC redirect URIs, CORS, and logout redirect
- **`register:issue_credential` / `register:verify_credential`** — the two permissions for the portal's current capabilities, intentionally separate
- **`vcDefinitions`** — list of credential type definitions (view, claim columns, Certify config, card SVG, QR label) that drive the VC issuance selector
- **PixelPass** — client-side library used for Base45 → zlib → hex CWT decoding of VC QR codes during verification
- **`iam-register` Job** — registry helm job that registers the `agent-portal` IAM application and declares its permissions

## Cross-references

- Registry Platform (product housing both Staff Portal and Agent Portal)
- Staff Portal (the parallel back-office surface, same authentication design)
- Keycloak (identity provider managing the `agent` realm)
- commons-services / `keycloak-init` (creates the `agent` realm and client)
- IAM module (provides `/user-access/*` permission resolution and `iam-agent-portal-api`)
- Inji Certify (signs and builds the Verifiable Credential in the issuance flow)
- eSignet (authenticates the beneficiary in step 2 of the VC issuance flow)
- Verifiable Credential Issuance platform service (full design referenced)
- VC Verification service (`verify-service`, resolves JWKS and checks COSE signature)

## Notes for synthesis

- The `global.agentPortalHostname` misconfiguration footgun is worth surfacing in an operator-facing entity page or playbook: login succeeds but logout silently breaks, which will appear as a session management bug rather than a config error.
- `keycloak-init` idempotency behaviour (no role reconciliation on existing clients, no password reset for existing users) is a recurring operational trap across multiple registry features — worth tracking as a cross-cutting pattern.
- The claim that permissions are resolved via the staff IAM API (`/user-access/*` exists only there) is architecturally non-obvious and should be noted in any entity page for the IAM module or the Agent Portal API.
- The VC type selector ordering constraint (type must be chosen before look-up, because the definition determines which view is queried) is a domain invariant worth preserving in any entity or flow page about VC issuance.
- The image-never-uploaded invariant in VC verification is both a privacy guarantee and an audit trail property — worth noting in any security or privacy section of entity pages.
