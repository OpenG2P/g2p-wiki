---
title: Partner Signing and Authentication
type: concept
slug: concept-partner-signing
sources:
  - >-
    raw/repos/g2p-bridge/core/partner-api/src/openg2p_g2p_bridge_partner_api/controllers/__init__.py
  - >-
    raw/repos/consent-manager/backend/src/openg2p_consent_manager/controllers/verification_controller.py
  - raw/repos/farmer-registry/README.md
  - raw/repos/g2p-bridge-connectors/README.md
related:
  - concept-consent-enforcement
  - entity-g2p-bridge
  - entity-consent-manager
  - entity-farmer-registry
  - concept-openg2p-security
tags:
  - partner
  - signing
  - jws
  - jwt
  - authentication
  - pkcs12
  - rsa
  - machine-to-machine
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_urls:
  - >-
    https://github.com/OpenG2P/g2p-bridge/blob/4bcae93fcd9b7c82f280f189c8f52441ff07e36b/core/partner-api/src/openg2p_g2p_bridge_partner_api/controllers/__init__.py
  - >-
    https://github.com/OpenG2P/consent-manager/blob/954ee5f21b87245c3c5dfc2583552881f23d4f77/backend/src/openg2p_consent_manager/controllers/verification_controller.py
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/03eb3cad247750a8f7881beefb88105ebde0c9bd/README.md
  - >-
    https://github.com/OpenG2P/g2p-bridge-connectors/blob/811d31fd753afb59d7125905aac05e7b8188f3dc/README.md
---
## Definition

OpenG2P authenticates machine-to-machine partner integrations via asymmetric signing rather than shared secrets or Keycloak tokens. Partners hold an RSA keypair; they sign their requests or consent objects using their private key, and the receiving OpenG2P service verifies the signature against the partner's public key retrieved from a central Partner Management service. This eliminates shared-secret rotation risk, makes authentication stateless and offline-verifiable, and keeps the hot path (validate call, partner API request) independent of Keycloak availability. The pattern appears in G2P Bridge (inbound disbursement orders from PBMS), Consent Manager (consent object verification at the PDP), and Registry Partner APIs (DCI-envelope queries from external programs).

## Where it appears

- **[[entity-g2p-bridge]] Partner API**: All inbound requests from PBMS or programmes are validated by `JWTSignatureValidator` from `openg2p_fastapi_partner_auth`. This is a machine-to-machine signed JWT, not a standard user bearer token. Partners must be onboarded with their public key registered in the Partner Manager before they can call the Bridge. See [[source-gitbook-g2p-bridge-deployment-onboarding-partners]].
- **[[entity-g2p-bridge]] outbound to SPAR**: G2P Bridge signs its own outbound resolve requests to SPAR using a PKCS#12 (`.p12`) keystore containing an RSA-2048 / RS256 keypair. The Helm chart ships a bundled demo key that must be replaced in production. See [[source-gitbook-g2p-bridge-deployment-partner-signing-key]].
- **[[entity-consent-manager]] PDP path**: Partners sign consent objects as JWS documents. CM verifies signatures at `/validate` time by fetching the partner's public keys from Partner Management. If Partner Management is unreachable, validation fails (fail-closed). See [[concept-consent-enforcement]].
- **[[entity-farmer-registry]] Partner API**: The partner signature validation backend is operator-switchable: `partner-mgmt` (recommended), `keymanager` (legacy MOSIP Keymanager), or `local` (seeded test keys). The `local` mode is for development only.

## Variants and decisions

**Partner Management as key registry**: Partner identity, organisation lifecycle, and signing keys all live in the Partner Management service. The Consent Manager and registries do not store keys — they fetch them at verify-time. This centralises key rotation: when a partner rotates their key, they update it in Partner Management once and all services pick it up without reconfiguration.

**PKCS#12 vs. JWS**: G2P Bridge uses a `.p12` keystore for its own outbound signing (to SPAR), while inbound partner authentication uses signed JWTs. These are the same RSA/RS256 cryptographic mechanism; the difference is the key packaging format — PKCS#12 for the Bridge's own keys (managed as a Kubernetes Secret), raw JWS for partner-signed requests.

**Legacy Keymanager path**: The `keymanager` backend option in Farmer Registry exists for deployments that use the MOSIP Keymanager for cryptographic operations. This is documented as a legacy path; the recommended path is `partner-mgmt`. The G2P Bridge also had a Keymanager integration in version 1.0.0 that was subsequently removed. See [[source-gitbook-g2p-bridge-deployment-keycloak-client]].

**Fail-closed everywhere**: All signature validation defaults to fail-closed. A missing signature, unreachable Partner Management, or mismatched key causes the request to be rejected, not passed through. Disabling validation is an explicit operator act.

## Related concepts

- [[concept-consent-enforcement]]
- [[concept-openg2p-security]]
- [[entity-g2p-bridge]]
- [[entity-consent-manager]]
