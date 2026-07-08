---
title: 'Source: Consent-Aware Data Sharing (Registry Features)'
type: source
slug: source-gitbook-products-registry-registry-features-consent-aware-data-sharing
sources:
  - gitbook/products/registry/registry/features/consent-aware-data-sharing.md
related:
  - concept-consent-management
tags:
  - registry
  - consent
  - data-sharing
  - privacy
  - interoperability
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 0593adbb4c3db584f3b9247a730a5b99ebdc50c121d1be388b782bc99687f8d9
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/features/consent-aware-data-sharing
---
## Origin

GitBook documentation page at `gitbook/products/registry/registry/features/consent-aware-data-sharing.md`, part of the OpenG2P Registry product documentation.

## Summary

The Base Registry implements a consent governance model for outbound data sharing by delegating all consent verification to a dedicated Consent Management microservice rather than embedding consent logic in the registry core. When an external partner requests personal data, the registry passes the request context (subject identifier, partner identifier, data categories, and purpose) to the Consent Management service, which returns an authoritative authorization decision. Two invocation paths are supported: the service validates previously stored consent records, or it validates a consent artefact submitted inline by the requesting partner (as in DCI/UNDP-style interoperability payloads). No data leaves the registry until a positive authorization decision is received. The Consent Management service issues both a consent artefact (structured representation of consent intent) and a consent certificate (cryptographically signed, timestamped proof suitable for audit).

## Key claims

- Consent enforcement is externalized to a dedicated Consent Management microservice; the registry does not evaluate consent semantics locally.
- Consent decisions are scoped to four dimensions: data subject identity, requesting partner system, specific data categories, and an expiry period.
- Two invocation paths exist: (1) validating a previously stored consent record, and (2) validating a consent payload included inline in the partner request.
- The Consent Management service generates a canonical consent artefact and a cryptographically signed consent certificate in both paths, and stores them.
- Outbound data sharing is blocked unless the Consent Management service returns a positive authorization decision.
- This architecture supports privacy-by-design and interoperable data exchange standards (explicitly mentioning DCI/UNDP-style payloads).

## Terminology introduced

- **Consent Management microservice** — a dedicated service external to the registry core that owns all consent verification, artefact management, and certificate issuance.
- **Consent artefact** — the structured representation of a data subject's consent intent, stored and managed by the Consent Management service.
- **Consent certificate** — a cryptographically signed, timestamped proof of consent issued by the Consent Management service, suitable for audit or dispute resolution.
- **Authorization decision** — the binary outcome (positive/negative) the Consent Management service returns to the registry after consent validation.
- **DCI/UNDP-style payloads** — an interoperability protocol pattern where the requesting partner includes the consent artefact directly in the request payload.

## Cross-references

- Base Registry (the entity delegating consent checks)
- Consent Management microservice (the entity receiving and resolving consent)
- DCI/UNDP interoperability standards (referenced as a protocol supporting inline consent payloads)

## Notes for synthesis

- The source does not specify the API protocol between the registry and the Consent Management service (REST, gRPC, async message). This is a gap worth flagging in entity pages for both components.
- The source does not describe what happens on a negative authorization decision beyond "no data is shared" — error propagation to the requesting partner is unspecified.
- The two invocation paths (stored consent vs. inline payload) share the same output (artefact + certificate + authorization decision) but differ in how the consent evidence arrives; the synthesis pass should model both as branches of the same consent-check flow rather than two separate mechanisms.
