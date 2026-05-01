---
title: "Data Integrity, Security, and Encryption — Registry Feature"
type: source
slug: source-gitbook-data-integrity-security-and-encryption
sources:
  - gitbook/products/registry/registry/features/data-integrity-security-and-encryption.md
related: []
tags:
  - registry
  - security
  - encryption
  - deduplication
  - data-integrity
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook documentation page at `gitbook/products/registry/registry/features/data-integrity-security-and-encryption.md`, describing security and data-integrity features of the OpenG2P Base Registry.

## Summary

The Base Registry protects sensitive fields through column-level encryption at rest, implemented via PostgreSQL's pgcrypto extension, with keys managed by a dedicated Key Management Service (KMS). Cryptographic operations are transparent to the registry application layer. Secure access to registry data is enforced through authenticated and authorised APIs. The platform also includes an asynchronous deduplication engine that runs SQL trigram-based similarity matching against existing records whenever a new change request is submitted; potential duplicates are surfaced in the change request workflow for human review before any change is approved.

## Key claims

- Individual database columns in the Base Registry can be encrypted at rest using pgcrypto.
- Encryption keys are managed by a dedicated Key Management Service (KMS), separate from the registry application.
- Encryption and decryption are transparent to the registry application.
- Registry data access is secured through authenticated and authorised APIs.
- A built-in deduplication engine is triggered every time a new change request is created.
- Deduplication uses SQL trigram-based similarity matching against existing records.
- Possible duplicates are flagged within the change request workflow for review by verifiers and approvers before a change is approved.
- Deduplication runs asynchronously to preserve UI responsiveness.

## Terminology introduced

- **Base Registry** — the core registry module within OpenG2P that stores beneficiary or registrant records.
- **pgcrypto** — the PostgreSQL cryptographic extension used to encrypt individual database columns at rest.
- **Key Management Service (KMS)** — a dedicated service that manages encryption keys used by the Base Registry.
- **Change request** — a workflow artefact created when a modification to an existing registry record is proposed; deduplication and approval steps operate on this object.
- **Trigram-based matching** — SQL similarity matching technique (using pg_trgm) used to detect near-duplicate records during deduplication.

## Cross-references

- Base Registry (OpenG2P registry module)
- Key Management Service
- Change request workflow / approval workflow
- PostgreSQL / pgcrypto extension
- Verifiers and approvers (registry workflow roles)

## Notes for synthesis

- The source does not specify which KMS implementation is used (internal OpenG2P service, HashiCorp Vault, cloud KMS, etc.); entity synthesis for the registry should flag this gap.
- The source does not describe how encryption keys are rotated or what happens to existing encrypted data during key rotation.
- "Transparent to the registry application" implies a middleware or ORM-level encryption hook, but the mechanism is not detailed.
- The deduplication section does not specify the similarity threshold used in trigram matching, nor whether the threshold is configurable.
- No mention of audit logging for encryption-related events or for duplicate-resolution decisions.
