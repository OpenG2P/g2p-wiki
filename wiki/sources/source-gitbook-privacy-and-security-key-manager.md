---
title: Key Manager — GitBook Source Summary
type: source
slug: source-gitbook-privacy-and-security-key-manager
sources:
  - gitbook/privacy-and-security/key-manager.md
related: []
tags:
  - security
  - encryption
  - key-management
  - cryptography
  - keycloak
  - mosip
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: medium
source_hash: e07621fafdfd431b18f9fb28e63c11a9b5f9ec0e2587cccf0af8fcd2505e0bd8
source_urls:
  - 'https://docs.openg2p.org/latest/privacy-and-security/key-manager'
---
## Origin

GitBook page at `gitbook/privacy-and-security/key-manager.md` in the OpenG2P documentation mirror.

## Summary

The Key Manager is a centralized cryptographic service deployed in OpenG2P's Kubernetes cluster, responsible for generating, storing, and distributing cryptographic keys used to protect registrant databases and voucher generation records. Integration is mediated by the `g2p_encryption` Odoo module, which obtains a Keycloak access token and uses it to authenticate API calls to the KeyManager service. Registry data is stored encrypted, and admins must invoke a "decrypt fields" option in settings to access plaintext. The source references MOSIP's Kernel KeyManager as the upstream service and recommends Hardware Security Module (HSM) integration and regular key rotation as hardening measures.

## Key claims

- The Key Manager is deployed as a Kubernetes service within the OpenG2P cluster and is not a custom-built component — it is the MOSIP Kernel KeyManager service.
- All registry data is stored in encrypted form; decryption requires an admin-initiated "decrypt fields" action in settings.
- Keycloak provides the access token used as an authorization header for every API request to KeyManager.
- The `g2p_encryption` Odoo module is the integration layer between OpenG2P (Odoo) and the KeyManager service; it centralises all cryptographic operations.
- Key Manager capabilities include JWT signing and certificate retrieval (specific API endpoints are documented externally in MOSIP docs).
- HSM integration is recommended but described as optional ("consider integrating").
- Key rotation is cited as a security best practice to mitigate compromise risk.
- Source code lives in the `openg2p-security` repository.

## Terminology introduced

- **Key Manager** — the centralized MOSIP Kernel KeyManager service managing cryptographic key lifecycle within OpenG2P.
- **g2p_encryption module** — the Odoo module that acts as the bridge between OpenG2P business logic and the KeyManager API.
- **Decrypt fields** — the admin UI action in Odoo settings that triggers decryption of registry data using the key manager.
- **HSM (Hardware Security Module)** — optional hardware-backed key storage recommended for enhanced physical and logical protection.

## Cross-references

- MOSIP Kernel KeyManager service (external dependency; MOSIP documentation referenced)
- Keycloak (used for access token issuance)
- Odoo (OpenG2P application layer; `g2p_encryption` module lives here)
- `openg2p-security` repository (source code for the integration)
- Voucher generation subsystem (keys protect this operation)
- Registrant data databases (primary protected asset)

## Notes for synthesis

- The source conflates the Key Manager *service* (MOSIP Kernel) with the *integration* (`g2p_encryption` module) — entity synthesis should distinguish these two layers clearly.
- No specific API endpoint paths are listed in this source; the external MOSIP documentation is the authoritative reference for the API surface.
- "Decrypt fields" admin action is mentioned without detail on access control — unclear whether it is role-gated or available to all admins.
- The source does not clarify whether HSM integration has been implemented in any known deployment or remains aspirational.
- The relationship between Key Manager and voucher generation is asserted but not elaborated; synthesis should flag this as a gap if no other source provides detail.
