---
title: 'Data Integrity, Security, and Encryption — Registry Features'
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
  - data-integrity
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 78dcbef23e3eefc85dffd5a7a0f622a0d97434f88b7b3fab38f9515152e51173
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/features/data-integrity-security-and-encryption
---
## Origin

GitBook page at `gitbook/products/registry/registry/features/data-integrity-security-and-encryption.md`, part of the OpenG2P Registry product documentation.

## Summary

The Base Registry protects sensitive fields through column-level encryption at rest using pgcrypto, with encryption keys managed by a dedicated Key Management Service; cryptographic operations are transparent to the registry application itself. Access to registry data is controlled via authenticated and authorized APIs. A built-in deduplication engine runs SQL trigram-based similarity matching against existing records whenever a new change request is created, flagging possible duplicates for verifier and approver review before changes are approved. Deduplication runs asynchronously to keep the user interface responsive.

## Key claims

- Individual database columns can be encrypted at rest using pgcrypto.
- Encryption keys are managed by a dedicated Key Management Service (KMS), separate from the registry application.
- Registry data access is secured through authenticated and authorized APIs.
- A deduplication engine performs similarity matching using SQL trigram-based matching against existing records.
- Deduplication is triggered on every new change request creation.
- Duplicate candidates are surfaced in the change request workflow for verifiers and approvers to review before approving.
- Deduplication processing runs asynchronously to preserve UI responsiveness.

## Terminology introduced

- **pgcrypto** — PostgreSQL extension used for column-level encryption at rest within the registry database.
- **Key Management Service (KMS)** — dedicated service that manages encryption keys for the registry's encrypted columns.
- **SQL trigram-based matching** — similarity-matching technique used by the deduplication engine to compare incoming change request records against existing registry records.
- **Change request** — the workflow unit through which proposed record modifications enter the registry; deduplication and approval steps operate within this context.

## Cross-references

- Base Registry (the core registry platform providing storage and APIs)
- Key Management Service (external service managing pgcrypto encryption keys)
- Registry change request workflow (the approval pipeline in which duplicate flags appear)

## Notes for synthesis

The source does not specify which fields or column types are encrypted by default versus by configuration, nor does it name the KMS product or provider. The trigram matching threshold or scoring logic is not described. It is unclear whether deduplication results feed into any audit trail or are only surfaced transiently in the change request UI.
