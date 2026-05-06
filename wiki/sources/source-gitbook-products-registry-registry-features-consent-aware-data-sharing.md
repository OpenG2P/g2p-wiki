---
title: Consent-Aware Data Sharing in OpenG2P Registry
type: source
slug: source-gitbook-products-registry-registry-features-consent-aware-data-sharing
sources:
  - gitbook/products/registry/registry/features/consent-aware-data-sharing.md
related: []
tags:
  - registry
  - consent
  - data-sharing
  - privacy
  - interoperability
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 0593adbb4c3db584f3b9247a730a5b99ebdc50c121d1be388b782bc99687f8d9
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/features/consent-aware-data-sharing
---
## Origin

GitBook page at `gitbook/products/registry/registry/features/consent-aware-data-sharing.md`, part of the OpenG2P Registry product documentation.

## Summary

The OpenG2P Base Registry implements consent-aware data sharing by delegating all consent verification to an external Consent Management microservice rather than embedding consent logic in the registry core. When a data request arrives, the registry passes the request context — subject identifier, partner identifier, data categories, and purpose — to the Consent Management service for evaluation. The service supports two modes: validating a pre-stored consent record, or validating a consent artefact delivered inline within an interoperable request (e.g., DCI/UNDP-style payloads). In both cases the Consent Management service produces a canonical consent artefact and a cryptographically signed consent certificate, and returns an authorization decision. No outbound data leaves the registry unless a positive authorization decision is received.

## Key claims

- Consent enforcement is externalized to a dedicated Consent Management microservice; the registry does not evaluate consent locally.
- Consent decisions are scoped to four dimensions: data subject identity, requesting partner system, specific data categories, and an expiry period.
- Two invocation paths exist: (1) look up a previously stored consent record, and (2) validate an inline consent payload received in an interoperable request.
- The Consent Management service generates two artefacts: a **consent artefact** (structured representation of consent intent) and a **consent certificate** (cryptographically signed, timestamped proof for audit or dispute resolution).
- Outbound data is blocked until a positive authorization decision is returned — the registry acts as an enforcement point, not an evaluator.
- This design is described as supporting privacy-by-design and interoperable data exchange standards.

## Terminology introduced

- **Consent Management microservice** — a dedicated external service that owns consent verification, storage, and certificate issuance; not part of registry core.
- **Consent artefact** — the structured representation of a consent intent (who consented, to what, for whom, for how long).
- **Consent certificate** — a cryptographically signed, timestamped proof of consent suitable for audit or dispute resolution.
- **Positive authorization decision** — the explicit approval signal returned by the Consent Management service that gates outbound data release.
- **DCI/UNDP-style payloads** — an interoperability protocol format that allows a consent artefact to be bundled directly inside an inbound data request.

## Cross-references

- Base Registry (OpenG2P Registry product)
- Consent Management microservice (referenced as a separate service; not detailed in this document)
- DCI/UNDP interoperability standards

## Notes for synthesis

- The source does not name or link to the Consent Management microservice's repository or API contract — entity synthesis should locate these elsewhere.
- No detail is given on how the consent certificate signature is verified or which key infrastructure backs it; this is a gap worth tracking.
- The expiry mechanism for consent records is mentioned but not described (e.g., whether the registry re-checks expiry on every call or relies entirely on the service's decision).
- The claim that this model "simplifies the registry architecture" is asserted but not compared to any alternative design; treat as design rationale, not a measurable claim.
