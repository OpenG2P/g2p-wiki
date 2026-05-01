---
title: Consent-Aware Data Sharing (Registry Feature)
type: source
slug: source-gitbook-products-registry-registry-features-consent-aware-data-sharing
sources:
  - gitbook/products/registry/registry/features/consent-aware-data-sharing.md
related: []
tags:
  - consent
  - data-sharing
  - registry
  - privacy
  - interoperability
created: 2026-05-01T00:00:00.000Z
updated: 2026-05-01T00:00:00.000Z
confidence: high
source_hash: 0593adbb4c3db584f3b9247a730a5b99ebdc50c121d1be388b782bc99687f8d9
---
## Origin

GitBook page at `gitbook/products/registry/registry/features/consent-aware-data-sharing.md`, part of the OpenG2P Registry product documentation.

## Summary

The Base Registry implements consent-aware data sharing by delegating all consent verification to an external Consent Management microservice rather than embedding consent logic in the registry core. Consent decisions are scoped to the data subject identity, requesting partner, data categories, and an expiry period. The registry supports two invocation paths: using previously stored consent records, or forwarding a consent artefact received inline from the requesting partner (e.g., DCI/UNDP-style payloads). The Consent Management service issues both a consent artefact and a cryptographically signed consent certificate for audit purposes. No data is shared until a positive authorization decision is returned.

## Key claims

- Consent governance is handled by a dedicated Consent Management microservice, not the registry core.
- Consent decisions are tied to four dimensions: data subject identity, requesting partner, data categories, and expiry period.
- Two invocation modes exist: (1) the registry queries the service for a previously stored consent record; (2) the registry forwards an inline consent payload received from the partner.
- Interoperability protocols such as DCI/UNDP-style payloads may include the consent artefact directly in the request.
- The Consent Management service generates a canonical consent artefact and a cryptographically signed, timestamped consent certificate, then stores both.
- Outbound data sharing is blocked until the Consent Management service returns a positive authorization decision.
- This externalized model keeps the registry free of consent semantics and signature validation.

## Terminology introduced

- **Consent Management microservice** — the external service responsible for storing, validating, and authorizing consent decisions on behalf of the registry.
- **Consent artefact** — the structured representation of a consent intent (who, what data, for whom, until when).
- **Consent certificate** — a cryptographically signed, timestamped proof of consent issued by the Consent Management service, suitable for audit or dispute resolution.
- **Positive authorization decision** — the affirmative response from the Consent Management service that permits the registry to release data.

## Cross-references

- Base Registry (registry core module)
- Consent Management microservice
- DCI/UNDP interoperability payload standards

## Notes for synthesis

- The source does not specify the API contract between the registry and the Consent Management service (endpoint paths, request/response schema).
- It is unclear whether the Consent Management service is a separately deployable OpenG2P component or a third-party integration point.
- No mention of what happens on consent refusal beyond blocking the outbound share (e.g., error codes, audit logging of the refusal).
- The relationship between this feature and the broader "Consent Management" page in the gitbook should be checked for overlap or contradiction.
