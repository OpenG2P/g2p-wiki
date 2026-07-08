---
title: Encryption at Rest — Registry Design
type: source
slug: source-gitbook-products-registry-registry-design-encryption-at-rest
sources:
  - gitbook/products/registry/registry/design/encryption-at-rest.md
related:
  - entity-openg2p-deployment
tags:
  - encryption
  - security
  - registry
  - postgresql
  - kms
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 1e80cf1c665b12751ec69b27ace8b66aea701cc27f049be862403c21aec87b33
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/encryption-at-rest
---
## Origin

GitBook page at `gitbook/products/registry/registry/design/encryption-at-rest.md`, part of the OpenG2P Registry design documentation.

## Summary

The OpenG2P Registry uses envelope encryption to protect personally identifiable information at the column level in PostgreSQL. A Data Encryption Key (DEK) is generated at setup, wrapped by an asymmetric KMS key, and stored as a Kubernetes Secret. At startup the registry unwraps the DEK into memory; all subsequent column-level operations use AES symmetric encryption against the in-memory DEK, so the KMS is never contacted on the read/write path. ORM transparency is achieved via SQLAlchemy `hybrid_property` decorators on domain models, so service and controller layers handle only plaintext.

## Key claims

- Column-level encryption is applied to fields containing PII; non-sensitive columns remain in plaintext for indexing and querying.
- The envelope encryption model separates data encryption (AES symmetric, using DEK) from key protection (asymmetric KMS wraps the DEK).
- The ciphertext-DEK is stored in Kubernetes Secrets; the cleartext DEK lives only in process memory for the lifetime of the application.
- The KMS is contacted exactly once per process startup (to unwrap the DEK); there is no per-request KMS round-trip.
- Encrypted columns are stored as `LargeBinary` in PostgreSQL, with the AES initialisation vector (IV) prepended to the ciphertext so each value has a unique IV.
- The abstract `G2PRegister` base class provides `encrypt_value` and `decrypt_value` utilities; domain register models (e.g. `FarmerRegister`) expose encrypted columns through `@hybrid_property` getters and setters.
- Encryption and decryption are fully transparent to service and controller layers — they read and write plaintext values only.

## Terminology introduced

- **DEK (Data Encryption Key)** — the symmetric AES key used to encrypt and decrypt column values; held in memory at runtime.
- **Ciphertext-DEK** — the DEK after it has been wrapped (signed) by the asymmetric KMS key; this is what is persisted.
- **Envelope encryption** — the two-layer model where data is encrypted with a symmetric DEK, and the DEK itself is encrypted with an asymmetric KMS key.
- **`G2PRegister`** — abstract SQLAlchemy base class that provides `encrypt_value` / `decrypt_value` utility methods to all domain register models.
- **`hybrid_property`** — SQLAlchemy decorator used to expose encrypted `LargeBinary` columns as transparent plaintext properties on ORM models.

## Cross-references

- OpenG2P Registry (the module this design belongs to)
- PostgreSQL (the underlying data store)
- PKI / Key Management Service (KMS) (the asymmetric key authority)
- Kubernetes Secrets (storage for the ciphertext-DEK)
- FarmerRegister (named example domain model implementing the pattern)
- Data Integrity, Security and Encryption feature page (cross-referenced in the source)

## Notes for synthesis

- The source does not specify which KMS product or provider is used (MOSIP, HashiCorp Vault, cloud KMS, etc.) — this is an important gap for deployment documentation.
- The source does not enumerate which specific columns across which domain models are encrypted; synthesis of entity pages should check migration files or model definitions for the full list of encrypted fields.
- "Signed (wrapped)" is used somewhat loosely in the source — standard envelope encryption wraps (encrypts) the DEK with the KMS public key and unwraps (decrypts) with the private key; the source may mean wrapping rather than signing in the strict sense.
