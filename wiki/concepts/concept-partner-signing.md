---
title: Partner Signing and Signature Verification
type: concept
slug: concept-partner-signing
sources:
  - >-
    raw/repos/consent-manager/backend/src/openg2p_consent_manager/controllers/verification_controller.py
  - raw/repos/consent-manager/README.md
  - raw/repos/g2p-bridge-connectors/README.md
  - raw/repos/farmer-registry/README.md
related:
  - entity-consent-manager
  - entity-g2p-bridge
  - entity-g2p-bridge-connectors
  - entity-farmer-registry
  - entity-national-social-registry
  - concept-consent-management
  - concept-openg2p-security
  - source-gitbook-g2p-bridge-deployment-partner-signing-key
  - source-gitbook-g2p-bridge-deployment-onboarding-partners
  - source-gitbook-consent-management-design-partner-management-integration
  - source-gitbook-consent-management-design-security-and-trust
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
updated: 2026-12-25T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/consent-manager/blob/727bbbc29f6a561da26576fb45db5dd6db24a6cb/backend/src/openg2p_consent_manager/controllers/verification_controller.py
  - >-
    https://github.com/OpenG2P/consent-manager/blob/727bbbc29f6a561da26576fb45db5dd6db24a6cb/README.md
  - >-
    https://github.com/OpenG2P/g2p-bridge-connectors/blob/2ff7e8ba2f3d1f7e15ca37c482383ba2e256d64b/README.md
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/e5cb02d149b674c073fe4181af9c7ef0a3efcbaa/README.md
cross_input_hash: 50a627e5768c3bf765c91e3a5b2cd14dfe9fe376335089225833998ecd24a6eb
---
## Definition

OpenG2P uses asymmetric signing for all machine-to-machine Partner API calls. Partners sign their outbound requests using RSA-2048 keypairs (RS256 algorithm) carried in PKCS#12 (`.p12`) keystores; the OpenG2P service on the receiving end verifies the detached JWS signature against the partner's public key fetched from a central Partner Management service at verify-time. This model binds partner identity cryptographically to request content — a stolen or replayed bearer token cannot forge a valid signature — while keeping partner key management out of individual services. The same pattern applies in reverse: G2P Bridge signs its own outbound resolve requests to SPAR, establishing bidirectional machine-level trust. Partner Management is the single authoritative key store; neither the Bridge, the registries, nor the Consent Manager store partner public keys locally.

## Where it appears

- [[entity-consent-manager]] — validates partner-signed JWS consent objects at `POST /consent/v1/validate`; public keys fetched from Partner Management at verify-time; no Keycloak dependency on this verification path. The CM also has its own `.p12` PKCS#12 keystore for signing consent receipts and Exchange consent tokens, so CM-issued artefacts can be verified by any party via the public `/.well-known/jwks.json` endpoint ([[source-gitbook-consent-management-design-security-and-trust]]).

- [[entity-g2p-bridge]] — the Partner API is gated by `JWTSignatureValidator` from `openg2p_fastapi_partner_auth`; `POST /upload_mt940` is additionally file-upload authenticated. Bridge signs its own outbound SPAR resolve requests using a `.p12` keypair ([[source-gitbook-g2p-bridge-deployment-partner-signing-key]]).

- [[entity-g2p-bridge-connectors]] — the `SPARMapper` connector carries the Bridge's `.p12` signing keypair and uses it to authenticate every outbound SPAR address-resolution call.

- [[entity-farmer-registry]] — three configurable verification backends: `partner-mgmt` (recommended live integration against Partner Management), `keymanager` (MOSIP Keymanager compatibility), `local` (keys seeded directly into the registry database for testing); controlled by `global.partnerSignatureValidationEnabled`.

- [[entity-national-social-registry]] — the same three-backend pattern and the same fail-closed default apply (entity page not re-ingested in this batch, claim carried forward from prior synthesis).

- [[source-gitbook-g2p-bridge-deployment-onboarding-partners]] — keys are held exclusively in Partner Manager; neither Bridge nor SPAR store partner public keys directly. The on-boarding procedure adds the partner's public key to PM and returns the partner ID used in subsequent JWS headers.

- [[source-gitbook-consent-management-design-partner-management-integration]] — Partner Management is the authoritative key store; the CM stores only a partner reference and fetches the public key at `/validate` time.

## Variants and decisions

**Three verification backends:** Registry deployments switch between `partner-mgmt` (the recommended Partner Management integration), `keymanager` (for existing MOSIP deployments that use MOSIP Keymanager), or `local` (keys seeded directly into the registry database, for testing only). The choice is per-deployment configuration, not per-call.

**Fail-closed default:** All registries and G2P Bridge ship with partner signature validation enabled (`global.partnerSignatureValidationEnabled: true`). Disabling it requires an explicit operator override — a deliberate act, not an accidental omission.

**Demo keypair risk:** The G2P Bridge Helm chart bundles a demo `.p12` keypair for testing. This keypair is public knowledge (committed to the repository). The deployment documentation explicitly flags it as must-never-be-used in production; operators must generate and substitute a purpose-built keypair before go-live ([[source-gitbook-g2p-bridge-deployment-partner-signing-key]]).

**Bidirectional signing:** Bridge → SPAR requests are signed with the Bridge's own keypair (carried by the `SPARMapper` connector); PBMS → Bridge requests are signed with the PBMS programme's keypair. The trust chain is: Partner Management holds all public keys; each service fetches the relevant key at verify-time. Neither party stores the other's key locally.

**Double-signing in the consent flow:** In the Registry + Consent Manager data-sharing flow, a request carries two distinct signatures. The partner signs the inbound data request (or the consent JWS presented with it) with their RSA-2048 key; the registry (acting as PEP) passes this to the CM's `/validate` endpoint. If the CM issues a consent token or receipt in response, it signs that artefact with its own `.p12`-managed key. Downstream consumers — including department registries in the OpenAgriStack Exchange — can verify CM-issued artefacts independently via the CM's public JWKS endpoint without calling the CM again. This two-layer signing (partner signs the request; CM signs the validation artefact) prevents either party's signature from being sufficient alone.

**Key rotation:** Partner Management is the single change point for partner key rotation. Because individual services fetch the key at verify-time rather than caching it, rotating a partner's key in PM takes effect on the next request with no service restart required. The CM's own `.p12` keystore rotation requires a pod restart to pick up the new keystore.

## Related concepts

- [[concept-consent-management]] — the broader data-sharing consent lifecycle that this signing pattern enforces
- [[concept-openg2p-security]] — platform-wide security posture, RBAC, audit trail, and third-party pentest results
