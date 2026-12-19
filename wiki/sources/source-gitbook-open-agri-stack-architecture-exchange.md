---
title: 'OpenAgriStack Architecture: Exchange'
type: source
slug: source-gitbook-open-agri-stack-architecture-exchange
sources:
  - gitbook/open-agri-stack/architecture/exchange.md
related: []
tags:
  - open-agri-stack
  - exchange
  - composite
  - consent
  - partner-management
  - data-sharing
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 30041cf397af801a0fbed2ab792a7a563e7c8a73fdda39f1e212b02250e502e3
source_urls:
  - 'https://docs.openg2p.org/latest/open-agri-stack/architecture/exchange'
---
## Origin

GitBook page at `gitbook/open-agri-stack/architecture/exchange.md`, part of the OpenAgriStack architecture documentation.

## Summary

The Exchange is a standalone install sitting above department registries that gives an onboarded partner (bank, insurer, agritech) one consolidated, signed answer about a farmer from multiple registries in a single request, with the farmer's consent. Without the Exchange, a partner would need to onboard and collect consent at each registry separately (path A); the Exchange is path B. Its core service is the Composite, which executes published use cases by querying each relevant registry with per-registry consent tokens and assembling the results into one signed response — holding no farmer data itself. The Exchange stores consents, partner records, use-case definitions, audit records, and the Composite's signing key, but never any registry data. To each department registry, the Composite appears as a single partner whose key is fetched from a JWKS URL, and whose consent tokens are validated offline per query.

## Key claims

- The Exchange provides one consolidated, signed answer about a farmer drawn from several department registries with the farmer's consent; without it a partner must onboard and collect consent at every registry separately.
- The Exchange is its own install above the department level; its components include the Composite, Consent Manager, Partner Management, eSignet, and Audit Manager.
- Partners are onboarded once in the Exchange's Partner Management (with keys and use cases); there is no per-registry partner onboarding for Exchange-mediated requests.
- The Composite is the Exchange service partners call; it executes only published use cases, queries each registry the use case reads, and returns one signed response — it stores no farmer data.
- The Exchange stores: consents, consent evidence, partner records, use-case definitions, the Composite's signing key, and audit records — but no registry (farmer) data.
- To each department, the Composite is a single onboarded partner; each department's Partner Management holds the Composite's entry and scope policy (the ceiling of what it may receive).
- The Composite publishes its public key at `/.well-known/jwks.json`; departments fetch and cache it from there — no key is copied manually, and a new key propagates automatically.
- For each incoming request, the Composite asks the Exchange Consent Manager for one signed consent token per registry; the Exchange CM issues the token from the partner's active consent for that farmer and use-case purpose.
- Consent tokens are short-lived (5 minutes by default), scoped to the intersection of the consent's grant and the use case's requested scopes for that registry, and used for one query only.
- Department CMs validate consent tokens offline (signature against cached Exchange CM keys, issuer, presenter, audience, subject, expiry) — no per-query callback to the Exchange.
- A revoked consent produces no new token; an already-issued token lapses at its short lifetime, with an optional status-check call to the Exchange CM available where that delay is unacceptable.
- Each department registry retains control: it verifies the Composite's signature at its own Partner Management, validates the consent token at its own Consent Manager, confirms the consent's subject matches the person being searched, and releases only what its own scope policy for the Composite permits.

## Terminology introduced

- **Exchange** — the OpenAgriStack install above department registries that provides consolidated, consent-gated data answers to partners.
- **Composite** — the Exchange's core service that composes answers from multiple registries for a given use case; the only component purpose-built for OpenAgriStack (the rest are standard OpenG2P products).
- **Use case** — a published definition specifying which registries to query and what scopes to request; partners are assigned use cases; the Composite only executes published use cases.
- **Path A / Path B** — data-sharing paths: path A is direct partner-to-registry (separate onboarding/consent per registry), path B is partner-via-Exchange (single onboarding, single consent flow).
- **Consent token** — a short-lived (5-minute default), single-use signed token issued by the Exchange Consent Manager per registry per request; carries only the scopes at the intersection of the consent grant and the use-case request; validated offline by the department CM.
- **Token Presenters** — configuration in Commons Services that determines which callers (like the Composite) the Exchange Consent Manager will issue consent tokens to.
- **Composite's scope policy** — per-registry entry in a department's Partner Management defining the ceiling of data the Composite may receive from that registry.

## Cross-references

- Consent Manager (OpenG2P product, used as-is in the Exchange)
- Partner Management (OpenG2P product, used as-is in the Exchange)
- eSignet (OpenG2P product, used as-is in the Exchange)
- Audit Manager (Exchange component)
- Partner Consent Portal (uploads consent evidence to the Exchange Consent Manager)
- Commons Services (provides Token Presenters configuration)
- OpenAgriStack Composite service (`gitbook/open-agri-stack/composite/README.md`)
- OpenAgriStack architecture overview (`gitbook/open-agri-stack/architecture/README.md`)
- OpenAgriStack request flow (`gitbook/open-agri-stack/architecture/request-flow.md`)
- Consent token design (`gitbook/consent-management/design/exchange-consent-tokens.md`)
- Data-sharing policies (`gitbook/open-agri-stack/architecture/data-sharing-policies.md`)
- OpenAgriStack deployment (`gitbook/open-agri-stack/deployment/README.md`)

## Notes for synthesis

- The document cross-references `request-flow.md`, `use-cases.md`, `consent.md`, `data-sharing-policies.md`, and `composite/README.md` — a complete picture of the Exchange requires those pages.
- The offline consent token validation pattern (no per-query callback) is an important architectural constraint for latency and availability; it should be surfaced in any entity page for the Exchange or Composite.
- The "each department sees the Composite as one partner" model is a key design decision that decouples department onboarding from Exchange changes — worth capturing in a rationale section.
- The source is silent on failure modes when a department registry is unreachable during a Composite request; the request-flow page may cover this.
