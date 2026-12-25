---
title: Agent Portal (Registry Feature)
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
  - bff
  - oidc
created: 2026-12-25T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: high
source_hash: 77f1076cf0f08fae381515d3512a67a62db4d59053ff234651fd156a23d54cf8
source_urls:
  - 'https://docs.openg2p.org/products/registry/registry/features/agent-portal'
---
## Origin

GitBook documentation page at `gitbook/products/registry/registry/features/agent-portal.md`, part of the OpenG2P Registry Platform product documentation.

## Summary

The Agent Portal is a second staffed surface on the Registry Platform, distinct from the Staff Portal, designed for field agents conducting counter-based citizen interactions rather than back-office users. It authenticates against its own dedicated Keycloak `agent` realm (separate from the `staff` realm) to enforce strict role isolation between the two populations. The portal ships with every registry manifestation but is disabled by default in the platform helm chart (`agentPortalApi.enabled` / `agentPortalUi.enabled`), requiring explicit enablement per deployment. Currently the portal carries three capabilities — issuing Verifiable Credentials as printed PDFs, issuing to mobile wallets, and verifying VCs — implemented through a Next.js BFF architecture where the browser never holds authentication tokens. The source emphasises that these VC capabilities are the first tasks, not the portal's definition: the landing page is an extensible task-card list, and new capabilities can be added without restructuring the application.

## Key claims

- The Agent Portal is a generic, extensible task-list portal; Verifiable Credential operations are its current capabilities, not its purpose.
- It is disabled by default in the platform helm chart; the Farmer Registry chart turns it on.
- Agents authenticate against the Keycloak `agent` realm; staff authenticate against the `staff` realm. An agent account grants nothing in the staff portal and vice versa.
- The realm, its confidential client (`agent-portal`), and the client secret are created by `commons-services`' `keycloak-init`; the registry chart only adds the demo `agent` user.
- `keycloak-init` does not reset existing users' passwords; changing `global.agentUserPassword` only takes effect when the user does not yet exist.
- Authentication uses a Next.js BFF pattern identical to the Staff Portal: the browser holds only httpOnly cookies, never tokens. IAM performs the OIDC code exchange and owns the session.
- Cookie names are prefixed (`agent-X-Access-Token`, etc.) via `IAM_AGENT_AUTH_COOKIE_PREFIX` to prevent cross-portal cookie collisions when both portals share a parent domain. Both the IAM service that sets cookies and the Agent Portal API that reads them must be configured with the same prefix.
- Sign-out is RP-initiated OIDC logout; `global.agentPortalHostname` must match the registry's real agent UI host in commons-services or logout breaks silently (login continues to work).
- Permissions `register:issue_credential` and `register:verify_credential` are declared separately and intentionally: creating a credential and verifying one carry different risk profiles.
- Role reconciliation onto existing Keycloak clients does not happen on reinstall; adding a role to an existing deployment requires direct Keycloak client modification.
- VC issuance is a three-step flow: (1) national ID look-up against the registry to confirm an ACTIVE, eligible record; (2) beneficiary authenticates via eSignet (OTP or biometric), with the returned subject checked against the record's `foundational_id`; (3) claims are pushed to Inji Certify, which signs the credential, and the portal renders a printable PDF with signed QR.
- The VC type must be chosen before the look-up in step 1 because the definition names the registry view used for resolution; choosing later would create a view/issuance mismatch.
- Multiple credential types are supported via a `vcDefinitions` list; no code changes are required to add a type.
- VC verification is entirely client-side for the image: pdf.js rasterises the PDF, a JS QR reader decodes it, PixelPass unwraps Base45 → zlib → hex CWT. The image is never uploaded; only the hex payload is sent to the server.
- Server-side verification calls `verify-service` in-cluster, which resolves the issuer's ES256 key from Certify's published JWKS and checks the COSE signature.
- Verification results display both verdict and signed content fields; showing content is required to catch a real credential presented by the wrong person.
- Every verification is audited with its verdict.
- A variant registry rebuilds `agent-portal-api` from the platform image with its own extension installed; using the platform's default model against a variant's database causes a schema mismatch.
- New agent capabilities require: a permission declared in `iam-register`, API routes on Agent Portal API (kebab-case resource group + snake_case verb-object, all POST), BFF proxy routes in the UI, and a landing-page card.

## Terminology introduced

- **Agent Portal** — the counter-facing portal for field agents in the Registry Platform, distinct from the Staff Portal.
- **BFF (Backend-For-Frontend)** — the Next.js `/api/*` routes that proxy requests to the Agent Portal API, ensuring the browser never holds authentication tokens.
- **`agent` realm** — the dedicated Keycloak realm for field agent authentication, separate from the `staff` realm.
- **`agent-portal` Keycloak client** — the confidential OIDC client registered in the `agent` realm, consumed only by `iam-agent-portal-api`.
- **`IAM_AGENT_AUTH_COOKIE_PREFIX`** — configuration value that prefixes all agent session cookies to prevent collision with staff portal cookies on shared parent domains.
- **`global.agentPortalHostname`** — helm value in commons-services that must match the registry's actual agent UI hostname; mismatches break logout but not login.
- **`vcDefinitions`** — registry configuration list defining available VC types, each with its own view, claim columns, Certify config, card SVG, and QR data label.
- **`iam-register` Job** — registry job that registers the `agent-portal` application in IAM and declares its permissions and roles.
- **`keycloak-init`** — commons-services component that creates Keycloak realms and clients on first install; does not reconcile existing clients or reset existing users.
- **`register:issue_credential`** — permission required to issue VCs (both print and mobile wallet).
- **`register:verify_credential`** — permission required to verify VCs.
- **PixelPass** — client-side library used to unwrap Base45-encoded QR payload (Base45 → zlib → hex CWT) during verification.

## Cross-references

- Registry Platform (the parent product this portal ships with)
- Staff Portal (the sibling portal for back-office users)
- Keycloak (IAM provider; `agent` and `staff` realms)
- commons-services / `keycloak-init` (creates the agent realm, client, and secret)
- IAM module / `iam-agent-portal-api` (OIDC confidential client for the agent realm)
- eSignet (beneficiary authentication provider used in VC issuance step 2)
- Inji Certify (VC signing service that receives claims and returns signed credentials)
- verify-service (in-cluster service that checks COSE signatures during VC verification)
- Farmer Registry (a concrete registry manifestation that enables the Agent Portal)
- National Social Registry (another registry manifestation that inherits the portal)
- Agent Portal API reference (`developer-zone/api-documentation/agent-portal-api.md`)
- VC Issuance platform service (`platform/platform-services/vc-issuance/`)
- Phase 1 — Paper Credential (`platform/platform-services/vc-issuance/phase-1-paper-credential.md`)
- Verification service documentation (`platform/platform-services/vc-issuance/verification.md`)

## Notes for synthesis

- The source contains an important operational gotcha: `global.agentPortalHostname` misconfiguration breaks sign-out silently while login continues working, making it a hard-to-diagnose deployment error. This should surface in any entity or playbook page covering Agent Portal deployment.
- The `keycloak-init` idempotency constraint (creates but does not reconcile; never resets existing passwords) is a recurring operational concern that also applies to the staff realm. This shared behaviour pattern is worth noting in an entity page for commons-services or IAM.
- The source explicitly frames the portal as generic/extensible with VC operations being the first capability — synthesis passes should not classify this as a "VC issuance tool" but as a general agent task portal.
- The cookie prefix mechanism (`IAM_AGENT_AUTH_COOKIE_PREFIX`) solves a subtle multi-portal authentication problem. This cross-cutting concern (shared cookie domain, portal isolation) may be relevant to entity pages covering IAM and authentication architecture.
- The VC issuance flow has a binding ordering constraint: VC type selection before record look-up. This is non-obvious and should be noted in any flow or concept page about VC issuance.
- The client-side-only image handling in verification (image never uploaded) is a deliberate privacy decision worth capturing in a concept or entity page about VC verification.

## Links in the source

- [apis/scripts/generate_openapi.py](https://github.com/OpenG2P/registry-platform/blob/develop/apis/scripts/generate_openapi.py)
