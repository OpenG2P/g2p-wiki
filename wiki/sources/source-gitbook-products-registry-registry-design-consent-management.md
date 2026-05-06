---
title: Consent Management — Microservice Design
type: source
slug: source-gitbook-products-registry-registry-design-consent-management
sources:
  - gitbook/products/registry/registry/design/consent-management.md
related: []
tags:
  - registry
  - consent
  - data-sharing
  - microservice
  - identity
  - json-ld
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 3010141d518a11c22c9b1d8c4319c268f6054e431edd892238479d8066f2f7fa
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/consent-management
---
## Origin

GitBook page at `gitbook/products/registry/registry/design/consent-management.md`, part of the OpenG2P Registry design documentation.

## Summary

The OpenG2P Registry includes a dedicated Consent Management microservice that governs all outbound data sharing. The microservice is external to the registry core: the registry delegates consent decisions to it rather than interpreting consent semantics internally. The fundamental rule is that no outbound data leaves the registry without a positive consent authorisation from this service. The consent flow involves generating a consent request, authenticating the subject via OAuth (biometric, OTP, or other mechanism), receiving and validating an ID Token, then producing an Auth Context, Consent Artefact, and a cryptographically signed Consent Receipt. All consent-related documents are represented as JSON-LD structures.

## Key claims

- The Consent Management microservice is **external** to the registry core; the registry delegates all consent decisions to it.
- No outbound data is shared from the registry without a positive consent authorisation from the Consent Management service.
- The consent flow has eight distinct steps: generate consent request → authenticate subject → receive ID Token → validate token signature and claims → store ID Token hash → generate Auth Context → generate Consent Artefact → generate Consent Receipt.
- Subject authentication uses an OAuth provider supporting biometric, OTP, or other configured methods.
- The service stores only a hash of the ID Token (`sha256:...`); the raw ID Token is never persisted.
- The Auth Context document captures: auth provider, auth method, auth timestamp, issuer, subject ID, key ID, ID token hash, validation result, and verified claims.
- The Consent Artefact captures: consent ID, subject ID, data controller, partner system, purpose (code + text), data scopes (fine-grained, e.g. `farmer_profile.basic`), validity window, and the embedded Auth Context.
- The Consent Receipt is generated simultaneously with the Consent Artefact; it contains a hash of the artefact and is signed with the registry's private key using the `ed25519` algorithm.
- The Consent Artefact is stored and checked before any data is published to partner systems.
- The Consent Receipt serves as cryptographic proof of consent for audit and dispute resolution.

## Terminology introduced

- **Consent Management microservice** — external service that governs all outbound data sharing from the registry; holds the canonical consent decision authority.
- **Consent Request** — initial document specifying subject, registers to be shared, audience (partner system), and consent duration.
- **ID Token** — OAuth token issued by the identity provider after subject authentication; validated but not stored raw.
- **Auth Context** — JSON-LD document produced by the Consent Management service after ID Token validation; captures authentication metadata and a hash of the ID Token.
- **Consent Artefact** — JSON-LD document capturing the full consent decision: subject, partner, data scopes, validity, and Auth Context.
- **Consent Receipt** — cryptographically signed (ed25519) document containing a hash of the Consent Artefact; serves as proof of consent for audit and dispute resolution.
- **Data scopes** — fine-grained identifiers for data elements shared under a consent (e.g. `farmer_profile.basic`, `farmer_profile.crops`, `farmer_profile.landholdings`).

## Cross-references

- OpenG2P Registry (the core system that delegates to this microservice)
- Consent-aware data sharing feature (referenced via a GitBook content-ref to `features/consent-aware-data-sharing.md`)
- Keycloak (referenced as an example OAuth/auth provider in the Auth Context sample)
- Farmer Register and Crop Register (example registers referenced in the consent request specification)

## Notes for synthesis

- The source references a sibling page (`features/consent-aware-data-sharing.md`) that likely contains the runtime behaviour and API surface for consent-aware sharing; that page should be ingested and linked to this one.
- All JSON-LD `@context` URLs in the examples use `https://example.org/...` — these appear to be illustrative placeholders, not the actual production context URIs. Synthesis should flag this and check whether canonical context URLs exist in the codebase.
- The source does not describe how the Consent Management microservice is deployed (separate container, co-deployed, etc.) or what API surface it exposes to the registry core — this is a gap for the entity synthesis pass.
- No mention of revocation flows or consent expiry enforcement mechanisms; may be covered in the consent-aware-data-sharing feature page.
