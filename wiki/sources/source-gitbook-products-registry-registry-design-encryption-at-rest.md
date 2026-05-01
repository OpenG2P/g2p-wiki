---
title: Encryption at Rest — Registry Design
type: source
slug: source-gitbook-products-registry-registry-design-encryption-at-rest
sources:
  - gitbook/products/registry/registry/design/encryption-at-rest.md
related: []
tags:
  - encryption
  - security
  - registry
  - data-at-rest
  - postgresql
  - kms
created: 2026-05-01T00:00:00.000Z
updated: 2026-05-01T00:00:00.000Z
confidence: high
source_hash: 1e80cf1c665b12751ec69b27ace8b66aea701cc27f049be862403c21aec87b33
---
## Origin

GitBook documentation page at `gitbook/products/registry/registry/design/encryption-at-rest.md`, describing the envelope encryption design for the OpenG2P Registry.

## Summary

OpenG2P Registry protects sensitive PostgreSQL data using envelope encryption at the column level rather than full-disk encryption. A Data Encryption Key (DEK) is generated at setup, wrapped by an asymmetric KMS key, and stored as a ciphertext-DEK in Kubernetes Secrets. At application startup the registry unwraps the DEK via KMS and holds the cleartext DEK in memory for the process lifetime. All subsequent column-level encrypt/decrypt operations use AES symmetrically against the in-memory DEK, incurring no per-request KMS latency. ORM models expose encrypted columns transparently via SQLAlchemy `hybrid_property` decorators, so service and controller layers work entirely with plaintext values.

## Key claims

- The registry uses column-level encryption on PII fields rather than encrypting entire database files.
- Encrypted columns are stored as `LargeBinary` in PostgreSQL, with the AES initialisation vector (IV) prepended to the ciphertext so each value has a unique IV.
- The DEK is wrapped using an asymmetric key managed by a PKI / Key Management Service (KMS); the resulting ciphertext-DEK is persisted in Kubernetes Secrets.
- The KMS is contacted only at application startup to unwrap the DEK; no KMS round-trip occurs on individual read/write operations.
- The abstract `G2PRegister` base class provides `encrypt_value(plaintext)` and `decrypt_value(blob)` utility methods used by all domain register models.
- Domain models (e.g. `FarmerRegister`) declare encrypted columns as `LargeBinary` and expose them via `@hybrid_property` getters and setters that call `decrypt_value` and `encrypt_value` respectively.
- Encryption and decryption are fully transparent to service and controller layers.

## Terminology introduced

- **DEK (Data Encryption Key)** — the symmetric AES key used for column-level encryption; held in memory at runtime.
- **ciphertext-DEK** — the DEK wrapped (signed) with the asymmetric KMS key; stored in Kubernetes Secrets.
- **Envelope encryption** — the two-tier model where a symmetric DEK encrypts data and an asymmetric KMS key protects the DEK.
- **G2PRegister** — the abstract SQLAlchemy base class that provides `encrypt_value` / `decrypt_value` utilities to all domain register models.
- **hybrid_property** — SQLAlchemy decorator used on domain model columns to provide transparent encryption/decryption at the ORM layer.

## Cross-references

- PKI / Key Management Service (KMS) — external service used to wrap and unwrap the DEK.
- Kubernetes Secrets — storage location for the ciphertext-DEK.
- PostgreSQL — the database where encrypted columns reside.
- Social Registry / OpenG2P Registry — the module this encryption design applies to.
- Data Integrity, Security and Encryption feature page (`features/data-integrity-security-and-encryption.md`) — cross-referenced by the source for deeper feature context.

## Notes for synthesis

- The source does not specify which columns across all domain models are designated as encrypted; synthesis of entity pages should look for concrete model definitions to enumerate the full set of encrypted fields.
- The source does not identify the specific KMS product or version (e.g. HashiCorp Vault, AWS KMS, MOSIP KMS); this should be resolved from deployment/configuration sources.
- No mention of key rotation procedure or DEK lifecycle management; this is a potential gap worth flagging in a security-focused entity or concept page.
