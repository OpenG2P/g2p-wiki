---
title: Privacy & Security — OpenG2P Platform Overview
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
  - consent
  - compliance
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: 4de790aabf4fc886d51cc4157e67ff6872456fbd538cbd06068898cfc1e7f63b
source_urls:
  - https://docs.openg2p.org/platform/platform-services/privacy-and-security
---
## Origin

GitBook documentation page at `gitbook/privacy-and-security/README.md`, the top-level privacy and security policy document for the OpenG2P platform.

## Summary

This document outlines the privacy and security posture of the OpenG2P platform as a benefits-delivery system that handles sensitive beneficiary PII. It states that OpenG2P is country-agnostic and configurable to meet local data-protection frameworks (GDPR, India's DPDP Act, SPDI Rules), with deploying agencies responsible for jurisdiction-specific compliance. The document describes data collection practices (demographic data via social registries, ODK offline forms, and self-service portal), a built-in consent mechanism, and a no-third-party-disclosure policy. Security controls described include MFA/2FA, RBAC via Odoo user groups, OAuth/OIDC integration with MOSIP, PII and document encryption via a Key Manager module, and Kubernetes-based production deployment using Wireguard and Istio. Data is stored within the deploying country's own infrastructure by default; withdrawal of consent is noted as planned but not yet implemented.

## Key claims

- OpenG2P handles sensitive beneficiary PII including demographic data (name, gender, age, address, contact number, email, household structure).
- Consent is collected at the social registry stage; offline consent is captured via ODK consent forms and scanned documents.
- PII collected through the self-service portal or imported from third parties is encrypted using the MOSIP Key Manager.
- OpenG2P does not share data with any third party or private entity; sharing with government or law enforcement bodies occurs only under legal obligation, and requires consent from the relevant department.
- The platform uses a dedicated privacy/security module (`openg2p-security` on GitHub) to encrypt all PII stored in the database.
- Documents uploaded to the registry are encrypted end-to-end (before storage in DB or S3) via the Document Encryption module, using the Key Manager for key rotation and access control.
- Authentication supports MFA/2FA, RBAC through Odoo roles and user groups, and OAuth/OpenID Connect integration with MOSIP (enabling biometric and Verifiable Credential-based authentication).
- Input security relies on Python type safety (Pydantic), ORM-based SQL injection prevention, and input validation.
- Production deployment is Kubernetes-based with Wireguard, Istio, and traffic/access controls; personal data is processed and stored within the deploying country's infrastructure.
- Data retention follows the client country's storage limitation/minimisation policies.
- Withdrawal of consent is planned for future implementation (not currently available).
- Odoo ERP (the underlying platform) was recognised by OWASP as the best secure open-source ERP in 2021; OpenG2P inherits this and also applies GitHub dependency security scanning.

## Terminology introduced

- **PII (Personally Identifiable Information)** — demographic and household data collected during benefits delivery; subject to encryption and consent controls.
- **SPDI Rules** — India's Sensitive Personal Data or Information Rules; one of the data-protection frameworks OpenG2P is designed to support.
- **DPDP Act** — India's Digital Personal Data Protection Act; another framework in scope.
- **Key Manager module** — production-grade cryptographic key management component (referenced as coming from MOSIP) used for PII and document encryption; handles key storage, rotation, and secure access.
- **Document Encryption module** — OpenG2P component that encrypts all documents before storage, conditionally based on registry settings.
- **openg2p-security** — the GitHub repository containing OpenG2P's privacy module for PII encryption.
- **Verifiable Credentials (VC)** — a credential format supported via OIDC/MOSIP integration for beneficiary authentication.

## Cross-references

- MOSIP (Modular Open Source Identity Platform) — used for key management (Key Manager) and OIDC/OAuth-based identity integration, including biometric and VC authentication.
- Odoo ERP — underlying platform providing MFA, RBAC, user groups, access rules, data encryption, and ORM capabilities.
- ODK (Open Data Kit) — used for offline data collection with consent forms.
- Social Registry — primary point of data collection and consent capture within the OpenG2P stack.
- Kubernetes, Wireguard, Istio — infrastructure components referenced for secure production deployment.
- S3 — object storage used for attachments and encrypted documents.
- OWASP — cited as the body that recognised Odoo as the best secure open-source ERP in 2021.

## Notes for synthesis

- The document is primarily a policy/overview page, not a technical specification; specific implementation details (Key Manager API, encryption algorithms, Odoo module names) are not enumerated here and would need to be sourced from `openg2p-security` repo or deeper technical docs.
- Consent withdrawal is explicitly flagged as a future feature — entity or concept pages on consent should note this gap.
- The claim that "data is stored within the deploying country's chosen infrastructure by default" is a deployment-time commitment, not a platform-enforced technical control; this distinction matters for compliance-oriented synthesis.
- The broken internal link (`/broken/pages/tDNeRfLR3IBWdGnZI5X1`) in the Secure Deployment section suggests the referenced deployment architecture page was either archived or not yet migrated — the synthesis pass should not treat it as a valid cross-reference.

## Links in the source

- [privacy module](https://github.com/OpenG2P/openg2p-security)
