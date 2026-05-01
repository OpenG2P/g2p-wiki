---
title: 'Data Integrity, Security, and Encryption'
type: source
slug: >-
  source-gitbook-products-registry-registry-features-data-integrity-security-and-encrypti
sources:
  - >-
    gitbook/products/registry/registry/features/data-integrity-security-and-encryption.md
related: []
tags:
  - registry
  - security
  - encryption
  - deduplication
  - data-integrity
created: 2026-05-01T00:00:00.000Z
updated: 2026-05-01T00:00:00.000Z
confidence: high
source_hash: 78dcbef23e3eefc85dffd5a7a0f622a0d97434f88b7b3fab38f9515152e51173
---
## Origin

This source comes from the OpenG2P GitBook documentation at `gitbook/products/registry/registry/features/data-integrity-security-and-encryption.md`, describing data integrity, security, and encryption features of the Base Registry.

## Summary

The Base Registry protects sensitive fields through column-level encryption at rest using pgcrypto, with encryption keys managed by a dedicated Key Management Service. Cryptographic operations are transparent to the registry application, and access to data is controlled via authenticated and authorized APIs. To prevent duplicate records, the platform includes a built-in deduplication engine that runs SQL trigram-based similarity matching against existing records whenever a new change request is created. Possible duplicates are flagged in the change request workflow for verifiers and approvers to review before approving changes. Deduplication runs asynchronously to keep user interactions responsive.

## Key claims

- Individual database columns in the registry can be encrypted at rest using pgcrypto.
- Encryption keys are managed via a dedicated Key Management Service (KMS).
- Cryptographic operations are transparent to the registry application layer.
- Registry data access is secured through authenticated and authorized APIs.
- A built-in deduplication engine runs on every new change request.
- Deduplication uses SQL trigram-based similarity matching against existing records.
- Duplicate candidates are flagged in the change request workflow for verifier/approver review.
- Deduplication processing is asynchronous to preserve UI responsiveness.

## Terminology introduced

- **pgcrypto** — PostgreSQL extension used to encrypt individual registry database columns at rest.
- **Key Management Service (KMS)** — Dedicated service responsible for managing encryption keys used by the registry.
- **SQL trigram-based matching** — Technique used by the deduplication engine to find similar records in the registry database.
- **Change request workflow** — The approval process through which proposed registry record changes pass before being committed.

## Cross-references

- Base Registry (OpenG2P registry module)
- Key Management Service
- Change request and approval workflow
- Verifiers and approvers (registry roles)

## Notes for synthesis

- The source does not specify which KMS product or implementation is used; synthesis should avoid assuming a specific vendor.
- The source is silent on encryption of data in transit (only at-rest is mentioned); synthesis should not infer transport-layer guarantees from this page alone.
- "Transparent to the registry application" implies the encryption/decryption happens at the database driver or extension level, but the exact integration point is not elaborated.
