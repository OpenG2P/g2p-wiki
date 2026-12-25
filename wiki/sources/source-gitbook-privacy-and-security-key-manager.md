---
title: Key Manager
type: source
slug: source-gitbook-privacy-and-security-key-manager
sources:
  - gitbook/privacy-and-security/key-manager.md
related:
  - entity-openg2p-deployment
  - entity-pbms
tags:
  - security
  - encryption
  - cryptography
  - key-management
  - keycloak
  - mosip
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: medium
source_hash: d80f8eb455ad400da8558db58407c81f879aba340d47a5db06ed081c17efcc8b
source_urls:
  - https://docs.openg2p.org/platform/platform-services/privacy-and-security/key-manager
---
## Origin

GitBook documentation page at `gitbook/privacy-and-security/key-manager.md`, part of the OpenG2P privacy and security section.

## Summary

OpenG2P integrates a Key Manager service as a centralized component for cryptographic key generation, storage, and distribution, deployed within the OpenG2P Kubernetes cluster. It secures sensitive databases (registrant data and voucher records) through encryption, manages private/public key pairs, and is accessed via Keycloak-issued access tokens. The `g2p_encryption` Odoo module acts as the bridge between the OpenG2P application layer and the KeyManager service. The Key Manager API is based on MOSIP's Kernel Key Manager service. All registry data is stored encrypted, with decryption accessible only to admins via a "decrypt fields" settings option.

## Key claims

- The Key Manager is deployed as a service within the OpenG2P Kubernetes cluster and exposes API endpoints for cryptographic operations.
- Keycloak provides access tokens that serve as authorization headers for all KeyManager API requests.
- The `g2p_encryption` module is the central Odoo module that mediates all cryptographic operations between OpenG2P and the KeyManager service.
- All registry data is stored in encrypted form as strings; admins must use a "decrypt fields" option in settings to access plaintext.
- The Key Manager supports JWT signing and certificate retrieval as named endpoint operations.
- Hardware Security Modules (HSMs) are mentioned as an optional integration for enhanced physical/logical key protection.
- Key rotation is recommended as a security best practice to mitigate compromise risk.
- The underlying API specification is MOSIP's Kernel Key Manager service (documented at MOSIP 1.1.5 / 1.2.0 Kernel APIs).

## Terminology introduced

- **Key Manager** — the centralized OpenG2P service responsible for cryptographic key generation, storage, and distribution.
- **g2p_encryption module** — the Odoo module that interfaces between OpenG2P application logic and the Key Manager service.
- **decrypt fields** — an admin-facing settings option to decrypt encrypted registry fields on demand.
- **HSM (Hardware Security Module)** — optional hardware component for physical/logical key protection, mentioned as a future integration candidate.

## Cross-references

- Keycloak — used as the identity/authentication provider supplying access tokens for KeyManager API calls.
- MOSIP Kernel Key Manager — the upstream API specification the OpenG2P Key Manager service is based on.
- openg2p-security — the source repository referenced for Key Manager implementation code.
- Odoo — the application platform within which the `g2p_encryption` module runs.
- Kubernetes — the deployment platform for the KeyManager service.

## Notes for synthesis

- The document references the KeyManager API as based on MOSIP's Kernel Key Manager, but does not clarify whether OpenG2P deploys MOSIP's service directly or a custom implementation; this distinction matters for dependency mapping.
- The "decrypt fields" admin option is mentioned only in the "Code module" section without detail on which registry modules implement it — synthesis of entity pages for the Social Registry or PBMS should probe for this.
- The source links to an `_archive/previous-generation` path for the `openg2p-security` repository, suggesting this documentation may partially describe a legacy architecture; confidence is set to medium accordingly.
- No versioning or deprecation markers are present despite the archive reference; a cross-check against current repo structure is warranted.
