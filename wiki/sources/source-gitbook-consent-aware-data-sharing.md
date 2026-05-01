---
title: Consent-Aware Data Sharing in the Base Registry
type: source
slug: source-gitbook-consent-aware-data-sharing
sources: [gitbook/products/registry/registry/features/consent-aware-data-sharing.md]
related: []
tags: [registry, consent, data-sharing, privacy, interoperability]
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook documentation page at `gitbook/products/registry/registry/features/consent-aware-data-sharing.md`, part of the OpenG2P Base Registry product documentation.

## Summary

The Base Registry implements consent-aware data sharing by delegating all consent verification to an external Consent Management microservice rather than embedding consent logic in the registry core. When an outbound data request is received, the registry passes the request context (subject identifier, partner identifier, data categories, and purpose) to the Consent Management service, which returns an authorization decision. Two invocation paths exist: one where consent was previously stored in the Consent Management service, and one where the requesting partner includes a consent payload inline (e.g., DCI/UNDP-style interoperability protocols). The Consent Management service produces both a consent artefact and a cryptographically signed consent certificate for audit purposes. No data is released until a positive authorization decision is returned.

## Key claims

- Consent governance is handled by a dedicated Consent Management microservice, not by the registry core.
- Consent decisions are scoped to four dimensions: data subject identity, requesting partner system, specific data categories, and an expiry period.
- The registry supports two consent invocation paths: (1) pre-stored consent records looked up by the Consent Management service, and (2) inline consent payloads forwarded by the registry to the Consent Management service for validation.
- The Consent Management service generates a canonical consent artefact and a cryptographically signed, timestamped consent certificate when processing inline consent payloads.
- No outbound data leaves the registry until the Consent Management service returns a positive authorization decision.
- This externalized model is described as enabling privacy-by-design compliance and compatibility with interoperable data exchange standards.

## Terminology introduced

- **Consent Management microservice** — a dedicated service external to the registry core that validates consent and issues authorization decisions.
- **Consent artefact** — the structured representation of a consent intent (what was consented to, by whom, for which partner and data categories).
- **Consent certificate** — a cryptographically signed, timestamped proof of consent, suitable for audit or dispute resolution.
- **Positive authorization decision** — the affirmative response from the Consent Management service that gates outbound data release.

## Cross-references

- Base Registry (OpenG2P registry module)
- Consent Management service (standalone OpenG2P microservice)
- DCI/UNDP interoperability protocol (referenced as an example of inline consent payload standards)

## Notes for synthesis

- The source does not identify the Consent Management service by a specific repository name or version; entity synthesis should resolve this when the repos source is ingested.
- The source does not describe what happens on a negative authorization decision (e.g., error code, audit log entry) — this is a gap.
- The relationship between the consent certificate and any external audit or legal system is not described; the certificate is mentioned as suitable for such use but no integration is shown.
