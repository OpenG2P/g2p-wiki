---
title: OpenAgriStack Architecture Overview
type: source
slug: source-gitbook-open-agri-stack-architecture-readme
sources:
  - gitbook/open-agri-stack/architecture/README.md
related: []
tags:
  - open-agri-stack
  - architecture
  - registries
  - exchange
  - consent
  - composite
  - distributed
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 04c9d392d0e930b5700c368972a69244438d5fd31709b431680addcfee7e78ed
source_urls:
  - https://docs.openg2p.org/products/open-agri-stack/architecture
---
## Origin

GitBook page at `gitbook/open-agri-stack/architecture/README.md` — the architecture overview for OpenAgriStack.

## Summary

OpenAgriStack is built around distributed, department-owned registries: each department runs its own registry install in its own cluster and retains control of its data. An optional Exchange layer sits above the registries, allowing a partner to onboard once and use a single farmer consent across multiple registries without centralising data. Data sharing follows three explicitly-labelled paths — direct partner-to-registry (A), multi-registry through the Composite (B), and registry-to-registry (C). Every install is a Kubernetes namespace deployed via OpenG2P Helm charts, and each cluster's ingress (Nginx or Istio) acts as the API gateway. The Composite enforces use-case-based access control rather than a general query engine, and each department registry independently verifies consent tokens issued by the Exchange's Consent Manager using offline public-key verification.

## Key claims

- Registries are distributed; each department owns and operates its registry independently; a registry works the same with or without the Exchange.
- The Exchange is a separate install that provides cross-registry consent federation; it holds no farmer data.
- The Composite (part of the Exchange) runs only pre-approved use cases (configuration files such as `loan-profile`); there is no general cross-registry query engine.
- Partners onboarding at the Exchange receive one consent token per registry for each query; tokens are verified offline by each department's own Consent Manager using the Exchange CM's public keys — no runtime call to the Exchange is made.
- The national ID (via eSignet) authenticates the farmer only; registries are joined on the Farmer ID, not the national ID.
- Each install is a Kubernetes namespace; each cluster ingress handles TLS, routing, and edge rate limits; the Composite enforces per-partner rate limits.
- Registry-to-registry sharing (path C) is modelled as one registry being a partner of another; it typically rests on a mandate rather than per-farmer consent; a standing-permission policy type is on the roadmap.
- Beckn is used only at the OAN discovery layer and does not carry registry data.
- The Composite is treated as a single partner by each department registry; departments control their own scope policies.

## Terminology introduced

- **Exchange** — the OpenAgriStack install that federates consent and cross-registry queries; sits above department registries.
- **Composite** — the partners' entry point inside the Exchange; runs approved use cases across registries and returns one signed answer; holds no farmer data.
- **Use case** — a named, pre-approved query configuration (e.g. `loan-profile`) that defines exactly what is read from each registry; partners are assigned use cases, not arbitrary data access.
- **Consent token** — a signed token issued by the Exchange's Consent Manager to the Composite for a specific registry query; verified offline by the department's own Consent Manager.
- **Path A / B / C** — the three labelled data-sharing paths in the architecture diagram (direct, via Composite, registry-to-registry).
- **Farmer ID** — the common join key across department registries; distinct from the national ID used for authentication.
- **OAN layer** — the layer at which Beckn is used for discovery; does not carry registry data.
- **Scope policy** — the per-partner configuration in Partner Management that controls what data a partner (or the Composite) can receive from a registry.

## Cross-references

- OpenAgriStack (parent product)
- Exchange (OpenAgriStack component)
- Composite (Exchange component, partner entry point)
- Consent Manager (OpenG2P platform service, used at both Exchange and department level)
- Partner Management (OpenG2P platform service, used at both Exchange and department level)
- eSignet (national-ID authentication service for farmer login)
- Farmer Registry, Crop Sown Registry, Livestock Registry (department registry products)
- OpenG2P Helm charts (deployment mechanism)
- DCI (the partner API protocol used by registries)
- Beckn / OAN (interoperability layer for discovery only)
- Catalogue, Audit Manager (shared Exchange and department services)

## Notes for synthesis

- Path C (registry-to-registry sync via outgestion/ingestion and a relay) is described as "not built" — synthesis passes should flag this as a roadmap item, not a live capability.
- The offline consent-token verification pattern (department CM uses Exchange CM's public keys, never calls Exchange at runtime) is a significant architectural decision worth surfacing in a concept page on consent federation.
- The source says a standing-permission policy type for registry-to-registry sharing (mandate-based, no per-farmer consent) is on the roadmap but not yet implemented.
- The diagram referenced (`open-agri-stack-components.svg`) is a primary artefact for understanding the layer structure; synthesis passes should note it exists in GitBook assets but is not available as text.
