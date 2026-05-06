---
title: 'Registry Design: Encryption at Rest'
type: source
slug: source-gitbook-products-registry-registry-design-encryption-at-rest
sources:
  - gitbook/products/registry/registry/design/encryption-at-rest.md
related: []
tags:
  - registry
  - encryption
  - security
  - postgresql
  - kms
  - pki
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 1e80cf1c665b12751ec69b27ace8b66aea701cc27f049be862403c21aec87b33
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/encryption-at-rest
---
## Origin

GitBook page at `gitbook/products/registry/registry/design/encryption-at-rest.md`, part of the OpenG2P Registry product documentation.

## Summary

OpenG2P Registry protects sensitive PostgreSQL data using envelope encryption at the column level rather than full-disk encryption, giving fine-grained confidentiality while preserving indexability of non-sensitive columns. A Data Encryption Key (DEK) is generated at setup, wrapped by an asymmetric key held in a PKI/KMS, and stored as a ciphertext-DEK in Kubernetes Secrets. At application startup the registry calls the KMS once to unwrap and load the cleartext DEK into process memory; all subsequent encrypt/decrypt operations are local AES calls with no KMS round-trips. ORM models expose encrypted columns transparently via SQLAlchemy `hybrid_property` decorators on a base class (`G2PRegister`), so service and controller layers read and write plaintext without any awareness of the encryption boundary.

## Key claims

- Column-level encryption (not full-disk) is used so non-sensitive columns remain available for indexing and querying.
- Envelope encryption separates the data key (DEK) from its protecting key; the DEK is wrapped by an asymmetric KMS key and stored as a ciphertext-DEK in Kubernetes Secrets.
- The KMS is contacted only at startup to unwrap the DEK; the cleartext DEK is then held in memory for the process lifetime, eliminating per-request KMS latency.
- Data-path encryption uses AES symmetric encryption with the in-memory cleartext DEK.
- Encrypted columns are stored as `LargeBinary` in PostgreSQL with an AES initialisation vector (IV) prepended to the ciphertext, ensuring each value has a unique IV.
- The abstract `G2PRegister` base class provides `encrypt_value(plaintext)` and `decrypt_value(blob)` utility methods shared by all register models.
- Domain register models (e.g. `FarmerRegister`) declare encrypted columns as `LargeBinary` and expose them through SQLAlchemy `@hybrid_property` getters and setters, making encryption transparent to callers.

## Terminology introduced

- **DEK (Data Encryption Key)** — the symmetric AES key used for column-level encryption; generated at setup and held in memory at runtime.
- **Ciphertext-DEK** — the DEK after being wrapped (signed) by the asymmetric KMS key; stored in Kubernetes Secrets.
- **Envelope encryption** — the pattern of encrypting a data key with a separate key-protecting key, so only the key-protecting operation requires KMS involvement.
- **`G2PRegister`** — the abstract SQLAlchemy base class that provides shared `encrypt_value` and `decrypt_value` methods to all registry domain models.
- **`hybrid_property`** — SQLAlchemy decorator used to expose encrypted `LargeBinary` columns as plaintext attributes on ORM model instances.

## Cross-references

- OpenG2P Registry product (the system this design belongs to)
- PostgreSQL (the database where encrypted columns are stored)
- PKI / Key Management Service (KMS) (external service used to wrap and unwrap the DEK)
- Kubernetes Secrets (where the ciphertext-DEK is persisted)
- `FarmerRegister` domain model (cited as a concrete example of an encrypted register model)
- Data Integrity, Security and Encryption feature page (cross-linked within the source: `features/data-integrity-security-and-encryption.md`)

## Notes for synthesis

- The source does not name the specific KMS product or provider (e.g. HashiCorp Vault, AWS KMS, MOSIP Keymanager); entity synthesis should flag this gap if no other source resolves it.
- The source states the DEK is "signed (wrapped)" using an asymmetric key — "signed" is non-standard terminology for key wrapping; likely means encrypted/wrapped with the public key and unwrapped with the private key. Worth flagging if comparing against a formal KMS integration spec.
- No mention of DEK rotation policy or procedure; synthesis should note this as an open question if key lifecycle management is in scope.
