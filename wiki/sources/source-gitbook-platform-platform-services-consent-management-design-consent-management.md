---
title: Consent Management — High Level Design
type: source
slug: >-
  source-gitbook-platform-platform-services-consent-management-design-consent-management
sources:
  - >-
    gitbook/platform/platform-services/consent-management/design/consent-management.md
related: []
tags:
  - consent
  - data-sharing
  - registry
  - microservice
  - json-ld
  - oauth
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: a86c5af5dc2dd08d452f431ed15fd3b33892c84514a22e7e83ad009a9e5cf321
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/consent-management/design/consent-management
---
## Origin

GitBook page at `gitbook/platform/platform-services/consent-management/design/consent-management.md`, part of the OpenG2P platform services documentation.

## Summary

The OpenG2P Registry includes a dedicated Consent Management microservice that sits external to the registry core and governs all outbound data sharing. The registry delegates every consent decision to this service; no data leaves the registry without a positive authorization from the service. The consent flow is an 8-step process: a consent request is generated specifying subject, registers, audience, and validity duration; the subject authenticates via an OAuth provider (biometric, OTP, or other); the resulting ID Token is validated, hashed, and stored (the raw token is never persisted); an Auth Context is created from the hash and verified claims; a Consent Artefact capturing all consent details is generated; and finally a Consent Receipt is produced by signing the artefact hash with the registry's private key, serving as cryptographic proof for audit and dispute resolution. All documents (ID Token, Auth Context, Consent Artefact, Consent Receipt) use JSON-LD structures.

## Key claims

- The Consent Management microservice is **external** to the registry core; the registry delegates consent decisions rather than interpreting consent semantics internally.
- The fundamental enforcement rule: no outbound data is shared without a positive consent authorization from the Consent Management service.
- The ID Token raw value is never persisted; only its SHA-256 hash is stored.
- The Consent Receipt is signed with the registry's private key (ed25519), providing cryptographic proof of consent for audit and dispute resolution.
- The Consent Artefact is stored and checked before any data is published to partner systems.
- A consent request must specify: subject identity, which registers are shared, the audience (partner system), and the validity duration.
- Auth Context contains: auth provider, auth method, auth timestamp, issuer, subject ID, key ID, the ID Token hash, a token-validated flag, and the verified claims.
- Consent Artefact contains: consent ID, subject ID, data controller, partner system, purpose (code + text), data scopes, validity window, and embedded Auth Context.
- All consent-related documents use JSON-LD (`@context`, `@type`).

## Terminology introduced

- **Consent Management microservice** — purpose-built service external to registry core that governs all outbound data sharing decisions.
- **Consent Artefact** — JSON-LD document capturing the full consent decision (subject, partner, scopes, validity, Auth Context); stored and checked before data is released.
- **Consent Receipt** — signed hash of the Consent Artefact, produced using the registry's private key; serves as cryptographic proof of consent.
- **Auth Context** — JSON-LD document generated after ID Token validation; contains the token hash, auth method, and verified claims.
- **ID Token** — OAuth-issued token received after subject authentication; validated cryptographically but never stored raw.
- **Data scopes** — fine-grained labels (e.g., `farmer_profile.basic`, `farmer_profile.crops`) specifying which fields are covered by a consent.
- **Subject** — the individual (e.g., farmer) whose data is being shared and who must authenticate to grant consent.
- **Audience** — the partner system requesting the data share.

## Cross-references

- OpenG2P Registry (consent delegation target)
- Consent-aware data sharing feature (`products/registry/registry/features/consent-aware-data-sharing.md`)
- OAuth / identity provider (Keycloak referenced as example auth provider)
- Registry private key / key management (signs Consent Receipts with ed25519)

## Notes for synthesis

- The document is design-spec level, not implementation; no repository or migration file is referenced. The entity synthesis pass should verify whether this microservice has a corresponding repo under `raw/repos/`.
- The JSON-LD `@context` URLs are illustrative (`https://example.org/...`) — these are placeholders, not production URIs. The synthesis pass should not treat them as authoritative URLs.
- The 8-step flow diagram is described textually; a `flow-consent-data-sharing` page would benefit from rendering it as a formal flow page.
- The source links to `consent-aware-data-sharing.md` (a feature page) — that page may contain complementary implementation detail.
- No mention of revocation, expiry handling, or what happens when consent lapses; these are gaps worth tracking.
