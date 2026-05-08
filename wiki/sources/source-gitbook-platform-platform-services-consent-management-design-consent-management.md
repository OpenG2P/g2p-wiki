---
title: Consent Management High Level Design
type: source
slug: >-
  source-gitbook-platform-platform-services-consent-management-design-consent-management
sources:
  - >-
    gitbook/platform/platform-services/consent-management/design/consent-management.md
related: []
tags:
  - consent
  - consent-management
  - registry
  - data-sharing
  - microservice
  - identity
created: 2026-05-08T00:00:00.000Z
updated: 2026-05-08T00:00:00.000Z
confidence: high
source_hash: a86c5af5dc2dd08d452f431ed15fd3b33892c84514a22e7e83ad009a9e5cf321
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/consent-management/design/consent-management
---
## Origin

GitBook page at `gitbook/platform/platform-services/consent-management/design/consent-management.md`, describing the Consent Management microservice's consent flow, data structures, and enforcement model.

## Summary

The Consent Management microservice is an external service to the OpenG2P Registry core that governs all outbound data sharing. The fundamental enforcement rule is that no outbound data leaves the registry without a positive consent authorization from this service. The consent flow is an eight-step process: create a consent request specifying subject/registers/audience/duration, authenticate the subject via OAuth (biometric, OTP, or other), receive and validate an ID Token, store only a hash of the ID Token, generate an Auth Context, generate a Consent Artefact, and finally sign the artefact with the registry's private key to produce a Consent Receipt as cryptographic proof. All consent documents use JSON-LD structures.

## Key claims

- The Consent Management microservice is external to the registry core; the registry delegates all consent decisions to it rather than interpreting consent semantics internally.
- No outbound data is shared from the registry without a positive consent authorization from the Consent Management service.
- Subject authentication is performed via an OAuth provider supporting biometric, OTP, or other configured methods.
- The service stores only a hash of the ID Token — the raw token is never persisted.
- The Auth Context document contains the ID Token hash, the authentication method, and verified claims.
- The Consent Artefact captures subject, partner system, data scopes (e.g. `farmer_profile.basic`, `farmer_profile.crops`), validity window, and the Auth Context.
- The Consent Receipt is signed with the registry's private key using ed25519 and serves as cryptographic proof of consent for audit and dispute resolution.
- The Consent Artefact is stored and checked against before any data is published to partner systems.
- All consent-related documents use JSON-LD structures with typed `@context` and `@type` fields.

## Terminology introduced

- **Consent Request** — a specification of who the subject is, which registers are being shared, who the audience (partner) is, and how long consent is valid.
- **ID Token** — JWT-like token issued by the OAuth/identity provider after subject authentication; carries `iss`, `sub`, `aud`, `amr`, `iat`, `exp`, `auth_time`, and `kid` claims.
- **Auth Context** — document produced by the Consent Management service after ID Token validation; contains the ID Token hash, auth provider, auth method, and verified claims.
- **Consent Artefact** — the full consent decision record: subject, data controller, partner system, purpose, data scopes, validity window, and embedded Auth Context.
- **Consent Receipt** — the Consent Artefact hash signed by the registry's private key; serves as auditable cryptographic proof of consent.
- **Data scopes** — named slices of registry data that a consent covers (e.g. `farmer_profile.basic`, `farmer_profile.crops`, `farmer_profile.landholdings`).
- **amr** — Authentication Methods References claim in the ID Token (e.g. `["otp"]`).

## Cross-references

- OpenG2P Registry (the system this microservice is external to and serves)
- Consent-aware data sharing feature page (`products/registry/registry/features/consent-aware-data-sharing.md`)
- Keycloak (named as an example auth provider in the Auth Context)
- Partner systems (consumers of registry data subject to consent enforcement)

## Notes for synthesis

- The source provides full JSON-LD example payloads for all four data structures (ID Token, Auth Context, Consent Artefact, Consent Receipt); these are illustrative examples using placeholder domains (`example.org`, `my.registry.org`), not production values.
- The source does not describe the API surface of the Consent Management microservice — no endpoints, no SDK, no configuration interface are documented here; those details would need to come from another source.
- The source does not address how the Consent Artefact is queried at data-sharing time, only that it is "stored and checked against."
- No information on storage backend, deployment topology, or technology stack of the microservice is provided.
- The linked page `consent-aware-data-sharing.md` likely carries complementary detail on how consent enforcement is applied at the registry layer.
