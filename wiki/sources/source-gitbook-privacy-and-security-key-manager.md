---
title: Key Manager — Privacy and Security
type: source
slug: source-gitbook-privacy-and-security-key-manager
sources:
  - gitbook/privacy-and-security/key-manager.md
related: []
tags:
  - security
  - cryptography
  - key-management
  - encryption
  - mosip
  - keycloak
created: 2026-05-07T00:00:00.000Z
updated: 2026-05-07T00:00:00.000Z
confidence: medium
source_hash: e07621fafdfd431b18f9fb28e63c11a9b5f9ec0e2587cccf0af8fcd2505e0bd8
source_urls:
  - 'https://docs.openg2p.org/latest/privacy-and-security/key-manager'
---
## Origin

GitBook documentation page at `gitbook/privacy-and-security/key-manager.md`, covering the Key Manager component in the OpenG2P security architecture.

## Summary

The Key Manager is a centralised service in OpenG2P responsible for generating, storing, and distributing cryptographic keys used to secure registrant databases, voucher generation records, and other sensitive data. It is deployed as a Kubernetes service and integrates with Keycloak for authentication — callers obtain an access token from Keycloak and include it as an authorisation header on every API request to the Key Manager. The `g2p_encryption` Odoo module acts as the bridge between application code and the Key Manager service. Registry data is stored encrypted at rest; an admin must invoke a "decrypt fields" option in settings to access plaintext. The source references MOSIP's Kernel Key Manager as the underlying service and recommends HSM integration for enhanced hardware protection.

## Key claims

- Key Manager functions as a centralised authority for cryptographic key generation, storage, and distribution across the OpenG2P ecosystem.
- Registry data is stored fully encrypted as strings; decryption requires explicit admin action via a settings option.
- The `g2p_encryption` Odoo module encapsulates all cryptographic operations and mediates calls to the Key Manager API.
- Keycloak issues access tokens that serve as the authorisation header for all Key Manager API requests.
- The Key Manager is deployed inside the OpenG2P Kubernetes cluster and exposes endpoints for JWT signing and certificate retrieval.
- Hardware Security Module (HSM) integration is recommended (not mandated) for additional physical and logical key protection.
- Regular key rotation is listed as a security best practice to mitigate compromise risk.
- The underlying Key Manager API is MOSIP's Kernel Key Manager service (referenced docs: MOSIP 1.1.5 Kernel APIs and MOSIP 1.2.0 documentation).

## Terminology introduced

- **Key Manager** — the centralised cryptographic key service deployed in OpenG2P's Kubernetes cluster; wraps MOSIP Kernel Key Manager.
- **g2p_encryption module** — Odoo module that bridges application-layer cryptographic calls to the Key Manager service.
- **HSM (Hardware Security Module)** — optional hardware device for hardened physical key storage.
- **Decrypt fields** — an admin-facing settings option in Odoo that triggers decryption of encrypted registry field values.

## Cross-references

- MOSIP Kernel Key Manager service (external; MOSIP docs referenced)
- Keycloak (identity and access management; issues tokens used by Key Manager callers)
- `openg2p-security` repository (source code reference)
- OpenG2P Kubernetes cluster (deployment target)
- Odoo (application platform hosting the `g2p_encryption` module)
- Voucher generation subsystem (one of the protected workloads)
- Registrant data / Social Registry (primary encrypted data store)

## Notes for synthesis

- The source does not specify which specific Key Manager API endpoints are used beyond "JWT signing" and "certificate retrieval" — the MOSIP documentation links are the authoritative reference.
- The relationship between this Key Manager and the IAM/security architecture described in other privacy-and-security GitBook pages (RBAC, authentication flows) is not made explicit here; synthesis should check for overlap.
- "Decrypt fields" admin option is mentioned without detail on access control or audit logging — a gap worth flagging in the research queue.
- Error handling and logging/monitoring are listed only as future considerations, implying they may not be implemented in the version documented.
- The source conflates MOSIP's Key Manager (external service) with OpenG2P's use of it; entity synthesis should clarify whether OpenG2P deploys its own instance or consumes MOSIP's hosted service.
