---
title: 'Open Agri Stack: Composite README'
type: source
slug: source-gitbook-open-agri-stack-composite-readme
sources:
  - gitbook/open-agri-stack/composite/README.md
related: []
tags:
  - open-agri-stack
  - composite
  - exchange
  - consent
  - partner-api
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: eac3a60c170741c7bf3e00e257810a5ca600cc8a1c9789b5bc374c45b3220c57
source_urls:
  - https://docs.openg2p.org/products/open-agri-stack/composite
---
## Origin

GitBook page at `gitbook/open-agri-stack/composite/README.md`, part of the Open Agri Stack documentation.

## Summary

The Composite is the partner-facing service within the Open Agri Stack Exchange that aggregates data from multiple department registries in a single request. Partners (e.g. banks) submit a use-case request (e.g. `loan-profile`) for a farmer; the Composite resolves which registries the use case requires, obtains per-registry consent tokens from the Exchange Consent Manager, queries each registry, and returns a signed combined response. Use cases are configuration files rather than code, so new use cases require no code changes. The Composite stores no farmer data, is rate-limited per partner and use case, and runs at approximately 16 queries per second from two pods.

## Key claims

- The Composite is a single generic service; each use case is a configuration file, not code — adding a use case or a registry to one requires no code change.
- The Composite never enforces access decisions itself; access is controlled by the partner's use-case policy at the Exchange, each department's scope policy, and the farmer's consent — enforced at each registry.
- Departments onboard only the Composite, never individual partner organisations (banks etc.); the Composite acts as the single partner to all departments.
- For each request, the Composite asks the Exchange Consent Manager for the use case's purpose, scopes, and partner limits; the CM returns a short-lived consent token per registry (the CM is not use-case-aware).
- Each use case granted to a partner becomes a consent template published at an internal endpoint for the Exchange CM's Partner Consent Portal.
- All responses (including errors) are signed with the Composite's key, published at `/.well-known/jwks.json`; partner request signatures are verified against Partner Management.
- Partial results are supported: each source carries a status (`ok`, `no_record`, `denied`, `unavailable`, `error`) and optional sources can fail without failing the whole request.
- The Composite stores no farmer data; logs and audit events carry only IDs, statuses, and timings.
- Rated at approximately 16 queries per second from two pods, subject to backing service sizing.
- A read-only staff console displays use cases, registries, data scopes, allowed partners per use case, and a call log.
- Source code lives at [`composite/`](https://github.com/openg2p/open-agri-stack/tree/develop/composite) in the `openg2p/open-agri-stack` repository on the `develop` branch.

## Terminology introduced

- **Composite** — the aggregating partner-facing service that composes multi-registry responses for a single use-case request.
- **Use case** — a named configuration (e.g. `loan-profile`) that declares which registries to query and what scopes to request; not a code artefact.
- **Exchange** — the install that partners onboard with, which includes the Composite, the Consent Manager, and Partner Management.
- **Consent template** — a per-(use-case, partner) artefact published by the Composite for the Exchange CM's Partner Consent Portal.
- **Composite as a partner** — the architectural pattern where departments see only the Composite, not individual downstream partners.

## Cross-references

- Exchange architecture (use-cases, the Composite's role, Composite as a partner)
- Exchange Consent Manager (consent token issuance per registry)
- Partner Management (request signature verification)
- Data-sharing policies (scope and access enforcement at each registry)
- Open Agri Stack Deployment: Exchange (installation)
- Open Agri Stack Roadmap (planned features)
- Composite API Reference (partner-facing list/describe/query endpoints)
- Composite rate limiting
- Open Agri Stack performance and capacity

## Notes for synthesis

- The description of consent is split across this page and a dedicated consent architecture page; the Composite's consent behaviour should be synthesised with that page to avoid partial coverage.
- Performance figure (16 req/s, 2 pods) is stated as a baseline dependent on backing service sizing — treat as indicative, not a hard SLA.
- The staff console is described as read-only; a future entity page should note it is not a public-facing surface.
