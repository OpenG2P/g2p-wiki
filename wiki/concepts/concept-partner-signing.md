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
  - entity-g2p-bridge-connectors
  - entity-farmer-registry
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
updated: 2026-12-28T00:00:00.000Z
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
cross_input_hash: bd19de396765923143f249919d25a770aaf0917da7bd76f5984934951e58cb39
---
## Definition

OpenG2P uses asymmetric signing for all machine-to-machine Partner API calls. Partners sign their outbound requests using RSA-2048 keypairs (RS256 algorithm) carried in PKCS#12 (`.p12`) keystores; the OpenG2P service on the receiving end verifies the detached JWS signature against the partner's public key fetched from a central Partner Management service at verify-time. This model binds partner identity cryptographically to request content — a stolen or replayed bearer token cannot forge a valid signature — while keeping partner key management out of individual services. The same pattern applies in reverse: G2P Bridge signs its own outbound resolve requests to SPAR, establishing bidirectional machine-level trust. Partner Management is the single authoritative key store; neither the Bridge, the registries, nor the Consent Manager store partner public keys locally.

## Where it appears

- [[entity-consent-manager]] — validates partner-signed JWS consent objects at `POST /consent/v1/validate`; public keys fetched from Partner Management at verify-time; no Keycloak dependency on this verification path. The CM also has its own `.p12` PKCS#12 keystore for signing consent receipts and Exchange consent tokens, so CM-issued artefacts can be verified by any party via the public `/.well-known/jwks.json` endpoint ([[source-gitbook-consent-management-design-security-and-trust]]).

- **G2P Bridge** (entity page not in this synthesis batch) — the Partner API is gated by `JWTSignatureValidator` from `openg2p_fastapi_partner_auth`; `POST /upload_mt940` is additionally file-upload authenticated. Bridge signs its own outbound SPAR resolve requests using a `.p12` keypair ([[source-gitbook-g2p-bridge-deployment-partner-signing-key]]).

- [[entity-g2p-bridge-connectors]] — the `SPARMapper` connector carries the Bridge's `.p12` signing keypair and uses it to authenticate every outbound SPAR address-resolution call.

- [[entity-farmer-registry]] — three configurable verification backends: `partner-mgmt` (recommended live integration against Partner Management), `keymanager` (MOSIP Keymanager compatibility), `local` (keys seeded directly into the registry database for testing); controlled by the `global.partnerSignatureValidationEnabled` Helm value.

- **Other registry variants (Agents, Crop Sown, Disability)** — the same three-backend pattern and fail-closed default apply; the Agents Registry explicitly keeps partner signature validation on even with consent enforcement disabled. See [[entity-agents-registry]], [[entity-crop-sown-registry]], [[entity-disability-registry]].

- [[source-gitbook-g2p-bridge-deployment-onboarding-partners]] — keys are held exclusively in Partner Manager; neither Bridge nor SPAR store partner public keys directly. The on-boarding procedure adds the partner's public key to PM and returns the partner ID used in subsequent JWS headers.

- [[source-gitbook-consent-management-design-partner-management-integration]] — Partner Management is the authoritative key store; the CM stores only a partner reference and fetches the public key at `/validate` time.

## Variants and decisions

**Three verification backends:** Registry deployments switch between `partner-mgmt` (the recommended Partner Management integration), `keymanager` (for existing MOSIP deployments that use MOSIP Keymanager), or `local` (keys seeded directly into the registry database, for testing only). The choice is per-deployment configuration, not per-call.

**Fail-closed default:** All registries and G2P Bridge ship with partner signature validation **enabled** by default. Disabling it (`global.partnerSignatureValidationEnabled: false`) is a testing convenience that must be explicitly set; it is never the production default.

**Bidirectional signing vs. unidirectional:** Most services only verify inbound partner JWS. G2P Bridge is an exception — it also signs its own outbound calls to SPAR, requiring a `.p12` keystore deployed as a Kubernetes Secret at install time ([[source-gitbook-g2p-bridge-deployment-partner-signing-key]]). The chart ships a public demo key for sandboxes; production deployments must replace it.

**Exchange consent tokens:** In the OpenAgriStack multi-department architecture, the Consent Manager issues short-lived Exchange Consent Tokens (JWS) instead of presenting the full partner consent JWS to each department registry. Each registry's CM validates the Exchange token against the Exchange CM's public key (fetched from `/.well-known/jwks.json`). This avoids sharing the original partner JWS with multiple departments.

**Consent enforcement vs. signature validation independence:** The Agents Registry deploys with consent enforcement **disabled** but partner signature validation **enabled**. The two controls are orthogonal: a registry can authenticate inbound data sources (signature check) without enforcing subject consent for data sharing.

**Gap note:** The National Social Registry entity page was not part of this synthesis batch. Prior synthesis noted that the same three-backend pattern applies there; this claim has not been re-verified in the current batch.

## Related concepts

- [[concept-consent-management]] — the broader consent management framework that uses partner signing as one of its trust mechanisms
- [[concept-openg2p-security]] — the overall security posture; partner signing is one of its three reinforcing layers
- [[entity-consent-manager]] — the service that validates partner JWS and issues CM-signed receipts
- [[entity-g2p-bridge-connectors]] — the connector library where outbound SPAR signing is implemented
- [[entity-farmer-registry]] — an example registry showing the three-backend verification pattern
