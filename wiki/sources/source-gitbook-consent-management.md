---
title: Consent Management Microservice — Design
type: source
slug: source-gitbook-consent-management
sources: [gitbook/products/registry/registry/design/consent-management.md]
related: []
tags: [registry, consent, data-sharing, microservice, json-ld, oauth, cryptography]
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook documentation page at `gitbook/products/registry/registry/design/consent-management.md`, describing the Consent Management microservice design for the OpenG2P Registry.

## Summary

The OpenG2P Registry includes a dedicated Consent Management microservice that governs all outbound data sharing. The microservice is architecturally external to the registry core: the registry delegates all consent decisions to it rather than handling them internally. The enforcement rule is absolute — no data leaves the registry without a positive consent authorization from this service. The consent flow proceeds through eight steps: generating a consent request, authenticating the subject via OAuth, receiving an ID Token, validating that token, storing its hash, generating an Auth Context, generating a Consent Artefact, and finally producing a signed Consent Receipt. All consent-related documents use JSON-LD structures, and the Consent Receipt is signed with the registry's private key to serve as cryptographic proof for audit and dispute resolution.

## Key claims

- The Consent Management microservice is external to the registry core; the registry delegates all consent decisions to it.
- No outbound data is shared from the registry without a positive consent authorization from the Consent Management service.
- Subject authentication is performed via an OAuth provider supporting biometric, OTP, or other configured mechanisms.
- The service stores a hash of the ID Token, not the raw token itself.
- The Auth Context document contains the ID Token hash, authentication method, and verified claims.
- The Consent Artefact captures subject, partner system, data scopes, purpose, validity window, and the Auth Context.
- The Consent Receipt is produced by signing a hash of the Consent Artefact with the registry's private key (ed25519), providing cryptographic proof of consent.
- The Consent Artefact is checked before any data is published to partner systems.
- All consent-related documents (`IDToken`, `AuthContext`, `ConsentArtefact`, `ConsentReceipt`) are JSON-LD structures.

## Terminology introduced

- **Consent Management microservice** — purpose-built service external to the registry core that authorizes all outbound data sharing.
- **Consent Artefact** — JSON-LD document capturing the full consent decision: subject, partner, data scopes, validity, and Auth Context.
- **Consent Receipt** — signed document produced by signing the Consent Artefact hash with the registry's private key; serves as cryptographic proof of consent.
- **Auth Context** — document generated after ID Token validation, containing the token hash, authentication method, and verified claims.
- **ID Token hash** — SHA-256 hash of the OAuth ID Token stored in place of the raw token.
- **data scopes** — fine-grained identifiers for the data fields covered by a consent (e.g. `farmer_profile.basic`, `farmer_profile.crops`).
- **partner system** — the external system requesting data from the registry.
- **consent_id** — unique identifier for a Consent Artefact (e.g. `CONSENT-123456`).
- **receipt_id** — unique identifier for a Consent Receipt (e.g. `RECEIPT-998877`).

## Cross-references

- OpenG2P Registry (registry core that delegates to this service)
- Consent-aware data sharing feature (referenced via `../features/consent-aware-data-sharing.md`)
- Keycloak (cited as an example OAuth/auth provider)
- Partner systems (external systems receiving shared data)

## Notes for synthesis

- The source references a sibling page `consent-aware-data-sharing.md` which likely contains complementary runtime behavior; entity synthesis for the registry should incorporate both pages together.
- The JSON-LD context URLs (`https://example.org/contexts/...`) appear to be illustrative placeholders, not production endpoints — synthesis should not treat them as canonical URIs.
- The source does not describe storage backend, API surface, or deployment topology for the microservice; those gaps should be flagged when building an entity page.
- The source does not clarify how consent expiry is enforced at query time (polling vs. callback) — this is an open question for the entity/concept synthesis pass.
