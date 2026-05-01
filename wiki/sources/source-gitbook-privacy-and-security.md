---
title: Social Registry — Privacy and Security
type: source
slug: source-gitbook-privacy-and-security
sources: [gitbook/products/registry/registry/social-registry/features/privacy-and-security.md]
related: []
tags: [privacy, security, social-registry, encryption, pii, keymanager, mosip, access-control]
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook page at `gitbook/products/registry/registry/social-registry/features/privacy-and-security.md`, covering privacy and security features of the OpenG2P Social Registry module.

## Summary

This source enumerates eight categories of privacy and security protection available in OpenG2P's Social Registry: PII encryption at rest, anonymized eligibility and entitlement determination, anonymous data for reporting, role-based access control, multi-factor authentication, secure deployment infrastructure, HSM-based key management, and secure input handling. The PII encryption capability relies on the MOSIP Keymanager module, which uses a Hardware Security Module (HSM) to store cryptographic keys and perform encryption and signing operations so that raw keys are never exposed in software. Secure input handling is implemented through input validation, Python's memory-safe runtime, Pydantic type checking, and ORM abstractions that prevent SQL injection. The source links out to a broader OpenG2P Privacy and Security section and to the `openg2p-security` repository for configuration and source code.

## Key claims

- Social Registry fields can be individually encrypted at rest, or registry data can be anonymized as an alternative approach.
- OpenG2P uses the MOSIP Keymanager module as its cryptography API layer for the Social Registry.
- MOSIP Keymanager stores keys in an HSM and performs encryption and digital-signature operations there, so plaintext keys are never present in application memory.
- Secure input handling relies on four mechanisms: input validation, Python as a memory-safe language, Pydantic for type-safe programming, and ORM usage to prevent SQL injection.
- The system supports role-based access control to registry data and multi-factor authentication.
- Anonymized data is produced both for eligibility and entitlement determination and for reporting use cases.

## Terminology introduced

- **HSM (Hardware Security Module)** — hardware device used by MOSIP Keymanager to store cryptographic keys and execute operations such as encryption and signing.
- **MOSIP Keymanager** — external module (from the MOSIP platform) integrated by OpenG2P to provide cryptography APIs including key storage, encryption, and digital signatures.
- **PII (Personally Identifiable Information)** — sensitive demographic data held in the Social Registry; the source uses this term to frame the need for encryption and anonymization.
- **Pydantic** — Python library used in OpenG2P's Social Registry for type-safe input handling and validation.
- **ORM (Object-Relational Mapping)** — database abstraction layer used to eliminate SQL injection attack vectors.

## Cross-references

- MOSIP Keymanager (external system, integrated for all Social Registry cryptography)
- Social Registry (the OpenG2P module to which this feature set belongs)
- OpenG2P Privacy and Security documentation section (broader context, referenced but not reproduced here)
- Key Manager integration page within the OpenG2P docs (specific integration detail, referenced but not reproduced)
- openg2p-security repository (source code and configuration for security features)

## Notes for synthesis

- The source references a sibling GitBook page for Key Manager integration (`privacy-and-security/key-manager.md`) and a broader Privacy and Security section (`privacy-and-security/`); both likely contain detail that should be ingested and cross-linked to this source page.
- "Anonymized eligibility and entitlement determination" is listed as a feature but is not elaborated in this document; synthesis should check whether other sources describe the anonymization mechanism (e.g., tokenization, differential privacy).
- A diagram captioned "Registry Keymanager" is referenced but its content is not textually described; synthesis passes cannot extract meaning from it without the image.
- The `openg2p-security` repository is mentioned as the implementation home but its structure and APIs are not described here; the repos ingest pass should cover it.
- The source does not specify which Social Registry fields are encrypted by default versus by configuration, leaving a gap for implementers.
