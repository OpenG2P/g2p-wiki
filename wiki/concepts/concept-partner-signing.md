---
title: Partner Signing and Signature Verification
type: concept
slug: concept-partner-signing
sources:
  - >-
    raw/repos/consent-manager/backend/src/openg2p_consent_manager/controllers/verification_controller.py
  - >-
    raw/repos/g2p-bridge/core/partner-api/src/openg2p_g2p_bridge_partner_api/controllers/__init__.py
  - raw/repos/g2p-bridge-connectors/README.md
  - raw/repos/farmer-registry/README.md
  - raw/repos/national-social-registry/README.md
related:
  - entity-consent-manager
  - entity-g2p-bridge
  - entity-g2p-bridge-connectors
  - entity-farmer-registry
  - entity-national-social-registry
  - concept-consent-management
  - concept-openg2p-security
tags:
  - security
  - signatures
  - jws
  - partner
  - authentication
  - pkcs12
  - rsa
  - fail-closed
created: 2026-09-13T00:00:00.000Z
updated: 2026-09-13T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/consent-manager/blob/954ee5f21b87245c3c5dfc2583552881f23d4f77/backend/src/openg2p_consent_manager/controllers/verification_controller.py
  - >-
    https://github.com/OpenG2P/g2p-bridge/blob/4bcae93fcd9b7c82f280f189c8f52441ff07e36b/core/partner-api/src/openg2p_g2p_bridge_partner_api/controllers/__init__.py
  - >-
    https://github.com/OpenG2P/g2p-bridge-connectors/blob/811d31fd753afb59d7125905aac05e7b8188f3dc/README.md
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/03eb3cad247750a8f7881beefb88105ebde0c9bd/README.md
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/3e44be794f1759d453862f632845e5fd378c5c0a/README.md
---
## Definition

OpenG2P uses asymmetric signing for all machine-to-machine Partner API calls. Partners sign their outbound requests using RSA-2048 keypairs (RS256 algorithm) carried in PKCS#12 (`.p12`) keystores; the OpenG2P service on the receiving end verifies the detached JWS signature against the partner's public key fetched from a central Partner Management service. This model binds partner identity cryptographically to request content — a stolen or replayed bearer token cannot forge a valid signature — while keeping partner key management out of individual services. The same pattern applies in reverse: G2P Bridge signs its own outbound resolve requests to SPAR, establishing bidirectional machine-level trust.

## Where it appears

- [[entity-consent-manager]] — validates partner-signed JWS consent objects at `POST /consent/v1/validate`; public keys fetched from Partner Management at verify-time; no Keycloak dependency on this path
- [[entity-g2p-bridge]] — Partner API gated by `JWTSignatureValidator` from `openg2p_fastapi_partner_auth`; `POST /upload_mt940` is additionally file-upload authenticated; Bridge signs its own outbound SPAR resolve requests
- [[entity-g2p-bridge-connectors]] — the `SPARMapper` connector carries the Bridge's `.p12` signing keypair to authenticate outbound SPAR calls
- [[entity-farmer-registry]] — three configurable verification backends: `partner-mgmt` (recommended live integration), `keymanager` (MOSIP Keymanager compatibility), `local` (seeded test keys); controlled by `global.partnerSignatureValidationEnabled`
- [[entity-national-social-registry]] — same three-backend pattern and same fail-closed default
- [[source-gitbook-g2p-bridge-deployment-partner-signing-key]] — PKCS#12 format, RSA-2048/RS256, demo key bundled with the chart that must never be used in production
- [[source-gitbook-g2p-bridge-deployment-onboarding-partners]] — keys held exclusively in Partner Manager; neither Bridge nor SPAR store partner public keys directly
- [[source-gitbook-consent-management-design-partner-management-integration]] — Partner Management as the authoritative key store; CM stores only a reference and fetches keys at verify-time

## Variants and decisions

- **Three verification backends**: Registry deployments can switch between `partner-mgmt` (the recommended Partner Management integration), `keymanager` (MOSIP Keymanager for existing MOSIP deployments), or `local` (keys seeded directly into the registry database for testing). The choice is per-deployment configuration, not per-call.
- **Fail-closed default**: All registries and the Bridge ship with partner signature validation enabled. Disabling requires `global.partnerSignatureValidationEnabled: false` — a deliberate operator act.
- **Demo keypair risk**: The G2P Bridge Helm chart bundles a demo `.p12` keypair for testing that is public knowledge. The deployment documentation explicitly flags it as "must never be used in production." Operators must replace it with a purpose-generated keypair before go-live.
- **Bidirectional signing**: Bridge → SPAR requests are signed with the Bridge's own keypair; PBMS → Bridge requests are signed with the PBMS programme's keypair. The trust chain is: Partner Management holds all public keys; each service fetches the relevant key at verify-time. Neither party stores the other's key locally.
- **Double-signing in the consent flow**: In the Registry + Consent Manager flow, a single inbound call carries both a partner-signed JWS consent object (verified by the CM at the PDP) and a request-level JWS signature (verified by the registry at the PEP). These are independent cryptographic checks: the CM verifies the consent object's scope and policy; the registry verifies the request's origin.

## Related concepts

- [[concept-consent-management]]
- [[concept-openg2p-security]]
- [[concept-openg2p-modules]]
