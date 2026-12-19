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
  - iam
  - keycloak
  - vc-issuance
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 9e9a8097978aff82aa940418b804357d03c4ab6fac3415bc43bc36b4b325579f
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/features/agent-portal
---
## Origin

GitBook page at `gitbook/products/registry/registry/features/agent-portal.md` in the OpenG2P documentation repo, describing the Agent Portal as a Registry Platform feature for field agents.

## Summary

The Agent Portal is a second staffed surface on the Registry Platform, distinct from the Staff Portal, designed for field agents issuing or verifying Verifiable Credentials to citizens at a counter. It is disabled by default in the platform helm chart (`agentPortalApi.enabled`, `agentPortalUi.enabled`) and must be explicitly enabled per deployment. Agents authenticate against a dedicated Keycloak `agent` realm, isolated from the `staff` realm to enforce a strict permission boundary. Authentication follows the same Backend-For-Frontend (BFF) pattern as the Staff Portal, with the browser holding only httpOnly cookies and an IAM service (`iam-agent-portal-api`) owning the OIDC client and token lifecycle. The portal currently ships three capabilities — Issue Verifiable Credentials (printed), Issue to a Mobile Wallet, and Verify Verifiable Credentials — but is designed as a generic task-card launcher so new capabilities can be added without restructuring the application.

## Key claims

- The Agent Portal ships with the Registry Platform and is inherited by all registry variants (Farmer Registry, National Social Registry, etc.); the Farmer Registry chart enables it.
- It is disabled by default: `agentPortalApi.enabled` and `agentPortalUi.enabled` both default to false in the platform chart.
- Agents authenticate in a Keycloak realm named `agent`, separate from the `staff` realm; an agent account grants nothing in the staff portal and vice versa.
- The IAM confidential client for the agent portal is `agent-portal`, created by `commons-services` keycloak-init alongside the `staff` client; the registry chart adds only the demo agent user.
- Cookie names are prefixed (`agent-X-Access-Token`, etc.) via `IAM_AGENT_AUTH_COOKIE_PREFIX` to prevent collision with the staff portal's cookies on the shared parent domain.
- `global.agentPortalHostname` on the commons-services install must match the actual agent UI hostname in the registry chart (e.g. `fr-agent.<baseDomain>`); a mismatch does not break login but silently breaks sign-out only.
- Verifiable Credential issuance is a three-step flow: (1) ID look-up to confirm an ACTIVE, eligible record; (2) beneficiary authentication via eSignet with the authenticated subject checked against the record's `foundational_id`; (3) claims push to Inji Certify, which builds and signs the credential and returns a printable PDF with a signed QR.
- Multiple credential types (`vcDefinitions` list) are supported without code changes; the agent selects the type before look-up because the definition names the registry view used for resolution.
- VC verification is performed client-side for QR decoding (pdf.js → JS QR reader → PixelPass Base45/zlib/hex CWT); only the signed hex payload is sent to the server — the image is never uploaded.
- The Agent Portal API calls `verify-service` in-cluster to check the COSE signature against the issuer's ES256 key from Certify's JWKS endpoint.
- Every verification is audited with its verdict.
- Roles on the `agent-portal` Keycloak client are resolved into permissions by the staff IAM API's `/user-access/*` endpoint, requiring both the role in the token and an IAM application registered with mnemonic `agent-portal`.
- `keycloak-init` does not reconcile roles onto an existing Keycloak client; a role added after initial setup must be added directly to the client in Keycloak.
- Extending the portal requires: a new permission declared in `iam-register`, API routes on `agent-portal-api`, BFF proxy routes in the UI, and a landing-page card — no changes to the authentication model.

## Terminology introduced

- **Agent Portal** — the second staffed surface of the Registry Platform, for field agents performing counter-based tasks on behalf of citizens.
- **BFF (Backend-For-Frontend)** — Next.js `/api/*` routes that proxy authenticated requests so the browser never holds a bearer token.
- **`agent` realm** — the dedicated Keycloak realm for agent identities, separate from the `staff` realm.
- **`iam-agent-portal-api`** — the IAM service that acts as OIDC confidential client for the `agent` realm.
- **`agent-portal` client** — the Keycloak confidential client within the `agent` realm; also the mnemonic used when registering the IAM application.
- **`IAM_AGENT_AUTH_COOKIE_PREFIX`** — environment variable that prefixes agent portal cookies to prevent collision with staff portal cookies on a shared domain.
- **`vcDefinitions`** — the helm/config list of credential type definitions; each entry carries its own registry view, claim columns, Certify config, card SVG, and QR data label.
- **`register:issue_credential`** — permission required to issue a Verifiable Credential (printed or wallet).
- **`register:verify_credential`** — permission required to verify a presented Verifiable Credential.
- **PixelPass** — client-side library that unwraps a QR's Base45-encoded, zlib-compressed, hex-encoded CWT payload during VC verification.
- **`global.agentPortalHostname`** — commons-services helm value that must match the registry chart's actual agent portal hostname to ensure sign-out functions correctly.

## Cross-references

- Registry Platform (the monorepo containing `agent-portal-ui`, `agent-portal-api`)
- Staff Portal (the parallel staffed surface; same BFF authentication pattern)
- IAM service (`iam-agent-portal-api`; also the staff IAM API whose `/user-access/*` resolves agent permissions)
- Keycloak (`agent` realm, `staff` realm, `keycloak-init`)
- commons-services (`keycloak-init` creates the realm and client)
- Inji Certify (signs and builds Verifiable Credentials)
- eSignet (beneficiary authentication in the VC issuance flow)
- verify-service (in-cluster service that validates COSE signatures against Certify's JWKS)
- Farmer Registry (the variant that enables the Agent Portal in its chart)
- National Social Registry (another variant that inherits the Agent Portal)
- VC Issuance platform service (linked design documentation)
- Agent Portal API reference (linked developer-zone docs)

## Notes for synthesis

- The sign-out misconfiguration hazard (`global.agentPortalHostname` mismatch) is non-obvious and high-impact — it fails silently at login time and only surfaces on logout. Entity synthesis for the Agent Portal or the commons-services chart should call this out explicitly.
- The source states that `/user-access/*` exists only on the **staff** IAM API, not on `iam-agent-portal-api`. This cross-service dependency (agent portal using staff IAM's permission resolution) is architecturally notable and may not be obvious from component boundaries alone.
- `keycloak-init` idempotency caveats (no password reset on existing users, no role reconciliation on existing clients) affect Day-2 operations and should surface in deployment/operations entity pages.
- The ordering constraint in multi-VC-type issuance (type selected before look-up, not after) encodes a business rule that belongs in the VC Issuance concept or flow page, not just here.
- The source cross-links to `platform/platform-services/vc-issuance/` pages for the full design; synthesis of a VC Issuance concept or flow page should draw from those sources as well.
