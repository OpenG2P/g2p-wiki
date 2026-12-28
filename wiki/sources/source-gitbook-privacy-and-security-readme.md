---
title: Privacy & Security — Overview (GitBook README)
type: source
slug: source-gitbook-privacy-and-security-readme
sources:
  - gitbook/privacy-and-security/README.md
related: []
tags:
  - privacy
  - security
  - pii
  - encryption
  - authentication
  - gdpr
  - consent
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: afc53b3b6037ab557fe2e1a97e516ddb28461120937ac055a9854bd16972af2c
source_urls:
  - 'https://docs.openg2p.org/platform/platform-services/privacy-and-security'
---
## Origin

GitBook documentation page at `gitbook/privacy-and-security/README.md` — the top-level privacy and security policy page for the OpenG2P platform.

## Summary

This page documents OpenG2P's privacy policy and security architecture for the platform's deployment in government benefits-delivery contexts. It covers the scope of data collection (demographic PII for benefits delivery), regulatory alignment with GDPR, India's DPDP Act, and SPDI Rules on a country-agnostic basis, and the security controls implemented across authentication, encryption, secure input handling, document protection, and deployment infrastructure. Consent is obtained at the social registry level or via ODK consent forms for offline collection, with PII encrypted using MOSIP's Key Manager module. The page also outlines user rights, data retention principles (data minimisation, in-country storage), and grievance redressal contacts.

## Key claims

- OpenG2P is designed as a country-agnostic platform; each deployment must be configured to satisfy local data protection law, and implementing agencies bear responsibility for that configuration.
- PII collected via the self-service portal or imported from third-party registries is encrypted using the MOSIP Key Manager module.
- OpenG2P does not share data with any third party or private entity; sharing is limited to government bodies or law enforcement under legal obligation, and requires consent.
- Authentication mechanisms include MFA/2FA (built on Odoo), RBAC with role-defined permissions, and OAuth/OpenID Connect integration with MOSIP, enabling biometric and Verifiable Credential (VC)-based authentication.
- Database encryption and a dedicated PII Encryption module (`openg2p-security` repo) encrypt all PII stored in the database.
- Files and attachments are stored in S3 buckets with access restricted to authorised users.
- Document Encryption module provides end-to-end encryption with Key Manager-based key rotation and conditional encryption based on registry settings.
- Input security relies on input validation, Python's memory safety, Pydantic type checking, and ORM-based SQL injection protection.
- Production deployment uses Kubernetes with Wireguard, Istio, access control, and traffic control.
- OpenG2P is built on Odoo ERP, cited as OWASP's best secure open-source ERP in 2021; OpenG2P adopts Odoo's security practices and uses GitHub dependency security scanning.
- Withdrawal of consent is listed as planned for future implementation, not yet available.
- Personal data is processed and stored within the deploying country's jurisdiction by default.

## Terminology introduced

- **PII (Personally Identifiable Information)** — demographic data including Name, Gender, Age, Address, Contact Number, Email ID, and household/family structure data, as used in OpenG2P contexts.
- **Key Manager** — the MOSIP Key Manager module used by OpenG2P to manage encryption keys for PII and document encryption; supports key rotation and secure access.
- **PII Encryption module** — a dedicated OpenG2P module (`openg2p-security`) that encrypts all PII stored in the registry database.
- **Document Encryption module** — an OpenG2P module providing end-to-end encryption for documents uploaded to the registry (database or S3 storage).
- **RBAC (Role-Based Access Control)** — the access control model used by administrators to define roles and permissions controlling access to beneficiary data and platform functions.
- **SPDI Rules** — Sensitive Personal Data or Information Rules under India's Information Technology Act, cited as one of the regulatory frameworks supported.
- **Verifiable Credentials (VC)** — credential type supported via MOSIP integration for authentication.

## Cross-references

- MOSIP (Modular Open Source Identity Platform) — referenced as the identity platform integrated via OAuth/OpenID Connect for beneficiary and user authentication, and as the source of the Key Manager module.
- Odoo ERP — the underlying ERP on which OpenG2P is built; its security model (MFA, user groups, access rules, data encryption) is explicitly leveraged.
- Social Registry — the component where consent is obtained at data collection; data stored there is subject to sharing controls.
- ODK (Open Data Kit) — referenced as the offline data collection tool where consent forms are used.
- Kubernetes, Wireguard, Istio — infrastructure components for secure production deployment.
- `openg2p-security` GitHub repository — houses the PII Encryption module.
- OpenG2P Deployment Model — linked (`../deployment/openg2p-deployment-model.md`) for detailed secure deployment reference architecture.
- EU GDPR, India DPDP Act, India IT Act, SPDI Rules — regulatory frameworks the platform is designed to support.

## Notes for synthesis

- The claim that withdrawal of consent is "planned for future implementation" is a notable gap — synthesis passes should flag this as potentially outdated depending on current platform version.
- The page states implementing agencies are responsible for local regulatory compliance; this is a significant liability boundary that entity or playbook pages on deployment should capture.
- Key Manager is described as a "production-grade" module but the page does not specify whether it is MOSIP's Key Manager or a bespoke OpenG2P implementation; the reference to `openg2p-security` repo and to MOSIP key manager in separate sentences may indicate two different things — worth verifying in deeper source review.
- The FAQ references Odoo (spelled "Oodo" in two places) being recognised by OWASP in 2021 — this claim is from an older timeframe and may be stale.
- No mention of audit logging or intrusion detection; could be a genuine gap in coverage or an omission from this overview page.

## Links in the source

- [privacy module](https://github.com/OpenG2P/openg2p-security)
