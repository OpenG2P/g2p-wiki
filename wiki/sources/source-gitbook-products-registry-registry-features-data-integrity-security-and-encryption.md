---
title: 'Data Integrity, Security, and Encryption (Registry Features)'
type: source
slug: >-
  source-gitbook-products-registry-registry-features-data-integrity-security-and-encryption
sources:
  - >-
    gitbook/products/registry/registry/features/data-integrity-security-and-encryption.md
related: []
tags:
  - registry
  - security
  - encryption
  - deduplication
  - pgcrypto
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 78dcbef23e3eefc85dffd5a7a0f622a0d97434f88b7b3fab38f9515152e51173
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/features/data-integrity-security-and-encryption
---
## Origin

GitBook page at `gitbook/products/registry/registry/features/data-integrity-security-and-encryption.md`, part of the OpenG2P Registry product documentation.

## Summary

The Base Registry protects sensitive fields through column-level encryption at rest using pgcrypto, with encryption keys managed by a dedicated Key Management Service. Cryptographic operations are transparent to the registry application. Secure access is enforced via authenticated and authorized APIs. To prevent duplicates, the registry runs a built-in deduplication engine on every new change request, using SQL trigram-based similarity matching against existing records. Potential duplicates are flagged within the change request workflow for human review before approval, and deduplication runs asynchronously to keep the system responsive.

## Key claims

- Individual database columns can be encrypted at rest using pgcrypto.
- Encryption keys are managed by a dedicated Key Management Service (KMS), external to the registry application.
- Cryptographic operations are transparent to the registry application layer.
- Registry data access is secured through authenticated and authorized APIs.
- A built-in deduplication engine runs on every new change request creation.
- Deduplication uses SQL trigram-based similarity matching against existing records.
- Possible duplicates are flagged within the change request workflow for verifiers and approvers to review before approving.
- Deduplication executes asynchronously to preserve UI responsiveness.

## Terminology introduced

- **pgcrypto** — PostgreSQL extension used for column-level encryption at rest in the registry database.
- **Key Management Service (KMS)** — dedicated service managing encryption keys for the registry's column-level encryption.
- **Deduplication engine** — built-in component that performs similarity matching on new change requests to detect potential duplicate records.
- **SQL trigram-based matching** — the similarity-matching algorithm used by the deduplication engine.
- **Change request workflow** — the review pipeline (verifiers, approvers) through which proposed registry changes pass; the deduplication flag surfaces here.

## Cross-references

- Base Registry (the system this feature belongs to)
- Key Management Service
- Change request workflow (verifiers, approvers)

## Notes for synthesis

- The source does not name or link the Key Management Service to a specific implementation or repository; synthesis should flag this as a gap if the KMS identity cannot be resolved from other sources.
- "Transparent to the registry application" implies the encryption/decryption happens at the database driver or extension layer — worth verifying in code if an entity page is written for the Registry core.
- The asynchronous nature of deduplication means there is a window after change-request creation where duplicates may not yet be flagged; this is a potential edge case for the approval workflow.
