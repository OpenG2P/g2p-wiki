---
title: Privacy and Security — OpenG2P Overview
type: source
slug: source-gitbook-privacy-and-security-readme
sources:
  - gitbook/privacy-and-security/README.md
related: []
tags:
  - security
  - privacy
  - authentication
  - encryption
  - pii
  - rbac
  - deployment
created: 2026-05-07T00:00:00.000Z
updated: 2026-05-07T00:00:00.000Z
confidence: high
source_hash: cb3bcc9e6aed790b98a9bf5d6cd4050736b7555a514ed3a09fc4e353932a295c
source_urls:
  - 'https://docs.openg2p.org/latest/privacy-and-security'
---
## Origin

GitBook documentation page at `gitbook/privacy-and-security/README.md`, the top-level README for the Privacy and Security section of the OpenG2P documentation.

## Summary

This page describes the security architecture of the OpenG2P platform, which handles sensitive beneficiary PII and therefore treats security as a first-class concern. It covers four layers of protection: authentication and access control (MFA, RBAC, OAuth/OIDC with MOSIP integration), encryption of data in transit and at rest (including a dedicated PII encryption module and document encryption module with key management), secure input handling practices (input validation, Python/Pydantic type safety, ORM-based SQL injection prevention), and production-grade deployment security via Kubernetes with Wireguard and Istio. The platform inherits Odoo's security baseline, which was recognised by OWASP in 2021 as the best secure open-source ERP.

## Key claims

- OpenG2P supports Multi-Factor Authentication (MFA) including Two-Factor Authentication (2FA) via time-based codes from an authenticator app, built on Odoo's MFA capabilities.
- Role-Based Access Control (RBAC) and Odoo user groups/access rules provide granular control over who can access which beneficiary data.
- OAuth and OpenID Connect integration allows authentication via MOSIP credentials, including biometric and Verifiable Credential (VC) based authentication.
- Data in transit is protected by Odoo's encryption protocols; sensitive database fields are encrypted using established encryption algorithms.
- Files and attachments are stored in S3 and restricted to authorised users.
- A dedicated privacy module (`openg2p-security`) encrypts all PII information stored in the registry database.
- A Document Encryption module encrypts all documents uploaded to the registry end-to-end, before storage in DB or S3; encryption is conditional on registry settings.
- Encryption key management is handled by a Key Manager module that handles key storage, rotation, and access.
- Secure input handling relies on Python's memory safety, Pydantic type safety, input validation, and ORM usage to prevent SQL injection.
- Production deployments are Kubernetes-based and can use Wireguard and Istio for network-level security.
- OpenG2P follows GitHub security validation and is regularly scanned for dependency vulnerabilities.

## Terminology introduced

- **PII encryption** — field-level encryption of personally identifiable information in the registry database, implemented in the `openg2p-security` module.
- **Document Encryption module** — an OpenG2P module that encrypts documents before storage (DB or S3), with key management and access-controlled decryption.
- **Key Manager module** — a component responsible for securely storing, rotating, and providing access to encryption keys used across OpenG2P.
- **VC (Verifiable Credentials)** — a credential format supported for authentication via MOSIP integration.

## Cross-references

- MOSIP (Modular Open Source Identity Platform) — referenced as an external identity system integrated via OAuth/OIDC for beneficiary and user authentication.
- Odoo — the underlying ERP framework whose security features (MFA, RBAC, user groups, ORM, encryption protocols) OpenG2P builds upon.
- `openg2p-security` — the GitHub repository containing the OpenG2P privacy/PII encryption module.
- Kubernetes — referenced as the production deployment platform.
- Wireguard — referenced as a network security component in production deployments.
- Istio — referenced as a service mesh providing traffic and access control in production deployments.
- OWASP — cited as the body that recognised Odoo as best secure open-source ERP in 2021.

## Notes for synthesis

- The page references a "Key Manager module" used for production-grade encryption key management but does not name a specific repository or API — synthesis of an entity page for this module would need additional sources.
- The document encryption section states encryption is "conditional based on registry settings" but does not specify which registry config controls this — a gap for entity-level synthesis.
- The broken link (`/broken/pages/tDNeRfLR3IBWdGnZI5X1`) in the Secure Deployment section indicates the referenced detailed deployment page is not reachable in this snapshot; the deployment security claims here are therefore the only available source for this topic unless other deployment docs are ingested.
- The FAQ asserts OWASP recognition of Odoo in 2021 — this is a third-party factual claim that cannot be verified from within the OpenG2P source material.
