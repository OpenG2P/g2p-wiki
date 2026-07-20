---
title: 'Registry: Data Integrity, Security, and Encryption'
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
  - partner-api
  - signature-verification
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: 1ea53f7c11c5e1ea59519f3db7ec2e1f1bda7bf687c2d5b616b6d5c9a22760f1
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/features/data-integrity-security-and-encryption
---
## Origin

GitBook documentation page at `gitbook/products/registry/registry/features/data-integrity-security-and-encryption.md`, part of the Registry product features section.

## Summary

The Base Registry protects sensitive fields through column-level encryption at rest using pgcrypto, with keys managed by a dedicated Key Management Service. External callers reach the registry via the Partner API, which uses request signing rather than Keycloak — the registry verifies each request against the partner's public key fetched live from Partner Management (never stored locally), looking up keys by the `PARTNER_<sender_id>` convention. Signature verification is opt-in per deployment (shipped off by default) and is independent of consent enforcement. To prevent duplicate records, the registry runs trigram-based SQL similarity matching asynchronously whenever a new change request is created, flagging probable duplicates in the change request workflow before approvers act.

## Key claims

- Individual columns in the registry database can be encrypted at rest using pgcrypto; encryption keys are managed by a dedicated Key Management Service.
- The Partner API does not use Keycloak for authentication; instead, callers sign their requests and the registry verifies the signature.
- The registry does not store partner public keys locally; it fetches them at verification time from Partner Management using the `PARTNER_<sender_id>` key reference convention and caches them briefly in-process.
- A partner unknown or disabled in Partner Management yields no key and the request is rejected (fail-closed).
- Signature verification is an independent switch from consent enforcement and ships disabled by default — it is opt-in per deployment via Helm values.
- Deduplication uses SQL trigram-based similarity matching and runs asynchronously when a new change request is created.
- Potential duplicates are surfaced in the change request workflow so verifiers and approvers can make informed decisions before approving.

## Terminology introduced

- **pgcrypto** — PostgreSQL extension used for column-level encryption at rest in the registry database.
- **Key Management Service (KMS)** — dedicated service managing encryption keys for registry column encryption.
- **Partner API** — the registry API surface used by external callers; uses request signing rather than Keycloak token auth.
- **Partner signature verification** — mechanism by which the registry validates inbound Partner API requests using the caller's public key fetched from Partner Management.
- `PARTNER_<sender_id>` — naming convention for partner key references across the OpenG2P platform; used by the registry to look up a caller's public key at verification time.
- **Trigram-based matching** — SQL similarity technique used by the deduplication engine to detect candidate duplicate registry records.

## Cross-references

- Partner Management — central registry of partner keys; the registry fetches public keys from here at verification time.
- Consent-aware data sharing — separate feature whose enforcement is independent of signature verification.
- Partner APIs design page (`registry/design/partner-apis.md`) — canonical detail on authentication, signature verification configuration, and per-endpoint status.
- Change request workflow — where deduplication flags surface for verifier and approver action.

## Notes for synthesis

- Signature verification being opt-in (off by default) is operationally significant: deployments that skip Helm configuration may be running without it. Entity and playbook pages covering registry deployment should flag this.
- The live key-fetch model (no local storage of partner keys) means Partner Management availability is a runtime dependency of the Partner API. This is a non-obvious operational coupling worth capturing in the registry entity's Dependencies section.
- The source cross-references `partner-apis.md#authentication-and-signature-verification` for full configuration detail; that page should be ingested to capture the per-endpoint status table.
