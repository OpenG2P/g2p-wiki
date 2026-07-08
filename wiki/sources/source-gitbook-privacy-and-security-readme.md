---
title: Privacy and Security — OpenG2P Overview
type: source
slug: source-gitbook-privacy-and-security-readme
sources:
  - gitbook/privacy-and-security/README.md
related:
  - entity-openg2p-deployment
tags:
  - security
  - privacy
  - authentication
  - encryption
  - deployment
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: cb3bcc9e6aed790b98a9bf5d6cd4050736b7555a514ed3a09fc4e353932a295c
source_urls:
  - 'https://docs.openg2p.org/latest/privacy-and-security'
---
## Origin

GitBook page at `gitbook/privacy-and-security/README.md` in the OpenG2P documentation repository.

## Summary

This page documents the security and privacy features built into the OpenG2P platform, which is constructed on the Odoo framework. It covers four main areas: user authentication and access control (MFA, RBAC, OAuth/OIDC with MOSIP), encryption and data protection (in-transit, at-rest database encryption, PII encryption via a dedicated privacy module, and document encryption with key management), secure input handling (input validation, Python/Pydantic type safety, ORM-based SQL injection prevention), and secure deployment (Kubernetes-based production infrastructure using Wireguard and Istio). The platform emphasises that security is layered across product features, deployment infrastructure, and operational policies.

## Key claims

- OpenG2P supports Multi-Factor Authentication (MFA) including Two-Factor Authentication (2FA) via time-based codes from authenticator apps.
- Role-Based Access Control (RBAC) is implemented using Odoo's user groups and access rules to provide granular control over beneficiary and PII data.
- OAuth and OpenID Connect integration enables authentication against external identity platforms, specifically MOSIP, including biometric and Verifiable Credentials (VC) based authentication.
- A dedicated PII encryption module (`openg2p-security` on GitHub) encrypts all PII stored in the registry database.
- A Document Encryption module encrypts all documents uploaded to the registry (database or S3) end-to-end, with conditional encryption based on registry settings.
- Encryption key management is handled by a production-grade Key Manager module that supports key rotation and secure access.
- Sensitive file attachments are stored in an S3 bucket, accessible only to authorised users.
- Input security relies on input validation, Python's memory safety, Pydantic type safety, and ORM use to prevent SQL injection.
- Production deployment is Kubernetes-based, incorporating Wireguard (network-level VPN), Istio (service mesh with traffic/access control), and additional access and traffic controls.
- OpenG2P's underlying Odoo ERP was cited as the best secure open-source ERP by OWASP in 2021.
- OpenG2P uses GitHub's dependency security scanning for ongoing vulnerability detection.

## Terminology introduced

- **PII (Personally Identifiable Information)** — sensitive beneficiary data that OpenG2P must protect; subject to dedicated encryption.
- **RBAC (Role-Based Access Control)** — the permission model used to restrict access to functionality and data by role.
- **MFA / 2FA** — multi-factor / two-factor authentication mechanisms supported by OpenG2P.
- **Key Manager** — production-grade module responsible for generating, storing, rotating, and securing encryption keys.
- **Document Encryption module** — OpenG2P component that automatically encrypts uploaded documents before storage.
- **Privacy module** (`openg2p-security`) — OpenG2P module specifically responsible for PII encryption in the registry.
- **VC (Verifiable Credentials)** — credential format supported for biometric and identity authentication via MOSIP integration.
- **Wireguard** — VPN technology used in the secure Kubernetes deployment reference architecture.
- **Istio** — service mesh providing traffic control and access control in the production deployment.

## Cross-references

- MOSIP (Modular Open Source Identity Platform) — external identity system integrated via OAuth/OpenID Connect for beneficiary and user authentication.
- Odoo ERP — underlying framework providing baseline MFA, RBAC, user groups, access rules, and data encryption capabilities.
- OpenG2P registry — the component whose PII fields are encrypted by the privacy module.
- S3 bucket — external object storage used for encrypted attachment storage.
- Kubernetes — container orchestration platform used for production-grade secure deployment.
- OpenG2P deployment reference architecture — referenced for Wireguard/Istio-based secure infrastructure details.

## Notes for synthesis

- The page contains a broken link (`/broken/pages/tDNeRfLR3IBWdGnZI5X1`) for the secure deployment "Learn more" reference; the deployment details are not directly available from this source.
- The Key Manager "Learn more >>" link has no target in this source; details of the Key Manager module are not elaborated here.
- The claim that OWASP elected Odoo as "best secure open-source ERP" in 2021 is presented without a citation; confidence in this specific claim is medium.
- The source treats security as layered across three independent concerns (product, deployment, policy) — this framing is worth preserving in any concept page on OpenG2P security.
- No version numbers or module dependency constraints are mentioned; the document reads as evergreen platform-level documentation rather than release-specific.
