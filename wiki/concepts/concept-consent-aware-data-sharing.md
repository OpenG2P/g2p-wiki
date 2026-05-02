---
title: Consent-Aware Data Sharing
type: concept
slug: concept-consent-aware-data-sharing
sources: []
related:
  - entity-openg2p-registry-gen2-apis
  - source-gitbook-products-registry-registry-design-consent-management
  - source-gitbook-products-registry-registry-features-consent-aware-data-sharing
  - source-gitbook-products-registry-registry-features-event-publishing-and-websub-integration
  - concept-change-management
  - concept-metadata-driven-extensibility
tags: [registry, consent, data-sharing, privacy, microservice, outbound]
created: 2026-05-02
updated: 2026-05-02
confidence: medium
---

## Definition

Consent-aware data sharing is the OpenG2P Registry mechanism for governing all outbound data disclosures. The registry core does not embed consent logic; when a data-sharing request arrives (e.g., via the Beneficiary Portal API or a partner query), the registry delegates consent verification to an external Consent Management microservice. The microservice returns a decision (allow / deny / constrain), and the registry proceeds only if consent is granted. This separation allows consent policies to be updated without registry redeployment.

## Where it appears

- [[source-gitbook-products-registry-registry-design-consent-management]] — design specification: external delegation pattern, registry core calls microservice with requester identity and data scope, microservice returns consent decision
- [[source-gitbook-products-registry-registry-features-consent-aware-data-sharing]] — feature description: consent decisions are externalised to a dedicated microservice; consent logic is not embedded in the registry core
- [[source-gitbook-products-registry-registry-features-event-publishing-and-websub-integration]] — WebSub event publishing is one outbound channel where consent-gating may apply to subscriber notifications
- [[entity-openg2p-registry-gen2-apis]] — the API tier that handles inbound data-sharing requests and would enforce consent decisions returned by the microservice

**Entity gap:** No entity page exists for the Consent Management microservice. It is described in two source pages as an external service the registry delegates to, but it does not correspond to any of the nine ingested registry repositories. The microservice either lives in a separate repository not yet ingested, or is a planned component not yet implemented.

## Variants and decisions

**External delegation vs. embedded policy.** The design explicitly externalises consent logic rather than building consent rules into the registry. This allows consent policies to be updated without registry redeployment, at the cost of an additional runtime dependency and a network call on each data-sharing request.

**Consent scope granularity.** The microservice design covers data-scope-level decisions (which fields or registers a requester is authorised to receive). Whether consent is per-individual or per-dataset is not detailed in available sources; see [[source-gitbook-products-registry-registry-design-consent-management]] for the most current design.

## Related concepts

- [[concept-change-management]] — data-sharing events, like write operations, generate audit trail entries; the same JWT user-ID capture mechanism applies to consent-gated disclosures
- [[concept-metadata-driven-extensibility]] — domain-specific consent policies may be configured as part of register metadata seeded during domain deployment
