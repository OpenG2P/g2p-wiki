---
title: "Encryption at Rest — OpenG2P Registry"
type: source
slug: source-gitbook-encryption-at-rest
sources: [gitbook/products/registry/registry/design/encryption-at-rest.md]
related: []
tags: [registry, encryption, security, database, postgresql, kms]
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook page at `gitbook/products/registry/registry/design/encryption-at-rest.md`, part of the OpenG2P Registry design documentation.

## Summary

The OpenG2P Registry protects sensitive PostgreSQL columns using envelope encryption. A Data Encryption Key (DEK) is generated at setup, wrapped by an asymmetric KMS key, and stored as a Kubernetes Secret. At startup the application unwraps the DEK via the KMS and holds the cleartext DEK in memory for the process lifetime. All column-level encryption and decryption is then performed locally using AES symmetric encryption, avoiding per-request KMS latency. SQLAlchemy `hybrid_property` decorators make the encryption boundary transparent to service and controller layers, which read and write plaintext values.

## Key claims

- The registry uses column-level encryption, not full-disk or tablespace encryption, targeting only personally identifiable information fields.
- Envelope encryption separates data encryption (AES with DEK) from key protection (asymmetric KMS wrapping of the DEK).
- The ciphertext-DEK is stored in Kubernetes Secrets; the cleartext DEK lives only in process memory.
- The KMS is contacted once at application startup to unwrap the DEK; no KMS call is made on individual read or write operations.
- Encrypted columns are stored as `LargeBinary` in PostgreSQL with the AES initialisation vector (IV) prepended to the ciphertext, giving each value a unique IV.
- The abstract `G2PRegister` base class provides `encrypt_value(plaintext)` and `decrypt_value(blob)` utility methods shared by all domain register models.
- Domain models (e.g. `FarmerRegister`) declare encrypted columns as `LargeBinary` and expose them via `@hybrid_property` getters/setters, making encryption transparent to callers.

## Terminology introduced

- **DEK (Data Encryption Key)** — the symmetric AES key used directly for column encryption; generated once at setup.
- **Ciphertext-DEK** — the DEK after being wrapped (signed) by the asymmetric KMS key; this is what is persisted.
- **Envelope encryption** — the two-layer model where a symmetric DEK encrypts data and an asymmetric KMS key protects the DEK.
- **G2PRegister** — the abstract SQLAlchemy base class that provides shared encrypt/decrypt utility methods for all registry domain models.
- **hybrid_property** — SQLAlchemy decorator used to intercept column access and apply transparent encryption/decryption.

## Cross-references

- PostgreSQL (external data store where encrypted columns reside)
- Kubernetes Secrets (storage location for the ciphertext-DEK)
- PKI / Key Management Service (KMS) (asymmetric key management; unwraps the DEK at startup)
- OpenG2P Registry (the module implementing this encryption scheme)
- FarmerRegister (example domain model cited as implementing the hybrid_property pattern)
- Data Integrity, Security and Encryption feature page (linked as further reading at `gitbook/products/registry/registry/features/data-integrity-security-and-encryption.md`)

## Notes for synthesis

- The source does not enumerate which specific columns across all domain models are encrypted; synthesis of an entity page should note this gap and point to the model source files for the authoritative column list.
- The document says the DEK is "signed (wrapped)" using the KMS asymmetric key — "signed" is non-standard terminology for key-wrapping; this may be a documentation imprecision rather than a functional distinction.
- No rotation policy for the DEK or the KMS key is described; this is a notable gap for a security-focused design document.
- The source does not specify which KMS implementation is supported (e.g. MOSIP Keymanager, AWS KMS, HashiCorp Vault); the entity synthesis pass should resolve this from other sources.
