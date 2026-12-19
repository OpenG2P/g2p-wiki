---
title: 'OpenAgriStack: A Partner Request, Step by Step'
type: source
slug: source-gitbook-open-agri-stack-architecture-request-flow
sources:
  - gitbook/open-agri-stack/architecture/request-flow.md
related: []
tags:
  - open-agri-stack
  - request-flow
  - consent
  - exchange
  - composite
  - dci
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: f234287e871c0df5471f3c17748d6ecae18553976fda0a1c95f0ed31c94ea67b
source_urls:
  - 'https://docs.openg2p.org/latest/open-agri-stack/architecture/request-flow'
---
## Origin

GitBook page at `gitbook/open-agri-stack/architecture/request-flow.md`, part of the OpenAgriStack architecture documentation.

## Summary

This page traces one partner request end-to-end through OpenAgriStack's Exchange path (path B), using a bank querying a farmer's `loan-profile@1` from three registries as the worked example. It documents exactly what the Composite, the Exchange Consent Management (CM), and each department-level registry CM do at each hop — signature verification, consent token issuance and offline validation, scope intersection, subject enforcement, and response assembly. The page also covers the three data-sharing path variants (direct to registry, Exchange via Composite, and registry-to-registry) and the semantics of optional versus mandatory sources.

## Key claims

- The bank's request reaches the Composite through the Agriculture Department's ingress (Nginx/Istio); there is no separate API gateway.
- The Composite accepts three consent forms: no consent sent (Exchange CM looks up the active consent it holds), a `consent_id`, or a partner-signed `consent_jws` (allowed only when the bank's use-case policy permits it).
- The Composite calls the Exchange CM in **caller-terms mode**: it passes the bank, farmer, purpose, and policy limits; the CM reads no use case or policy of its own and returns one signed consent token per registry.
- Consent tokens are called *receipts* in the API; each is valid for 5 minutes by default and never past the consent's own expiry.
- Each consent token carries only the intersection of the use case's requested scopes and the consent's granted scopes.
- Department-level CMs validate tokens **offline** against the Exchange CM's cached public keys; a revocation takes effect within the token's short lifetime (a status call-back to the Exchange CM exists but is off by default).
- Each department's CM further intersects the token's scopes with the Composite's scope policy for that registry in the department's Partner Management before returning the allowed scopes to the registry.
- The Farmer Registry enforces subject binding: it checks that the returned record's national ID or Farmer ID matches the one named in the consent before releasing fields.
- Crop Sown Registry searches currently depend on the Farmer Registry completing first (via `depends_on`); running them in parallel when a Farmer ID is already in the request is explicitly noted as not yet built.
- The Livestock Registry is an optional source: if not configured, down, or denied, the bank still receives data from the mandatory sources.
- A mandatory source not covered by the consent fails the whole request; an optional source whose scopes the consent does not cover is reported `denied` and not called.
- The Composite retains nothing after returning the response; every hop emits audit events linked by request ID.
- Path A (direct to registry) and path C (registry-to-registry) are described as variants without the Composite.

## Terminology introduced

- **loan-profile@1** — a versioned use-case template name that defines the sources, scopes, and mapping for a bank's loan eligibility data product.
- **consent token / receipt** — a short-lived signed token (default 5 min) issued by the Exchange CM to the Composite, one per registry, authorising a specific DCI search on behalf of a specific farmer for specific scopes.
- **caller-terms mode** — Exchange CM validation mode where the caller (Composite) supplies the purpose and policy limits; the CM applies those rather than looking up its own use-case policy.
- **FAN (Farmer ID / national ID)** — the identifier(s) used to look up a farmer across registries; FAN is used as shorthand for the national ID form.
- **`depends_on`** — a Composite use-case configuration field that sequences a registry search after another source completes, used here to ensure the Crop Sown Registry search uses the Farmer ID resolved from the Farmer Registry.
- **path A / path B / path C** — the three data-sharing paths: direct partner-to-registry, partner-via-Exchange-Composite, and registry-to-registry.

## Cross-references

- OpenAgriStack Composite (design and use-case configuration)
- Composite API Reference
- Exchange Consent Management (verification and enforcement, caller-terms mode)
- Partner Management (Exchange-level and department-level)
- Farmer Registry, Crop Sown Registry, Livestock Registry
- OpenAgriStack consent flow (how a farmer gives consent)
- OpenAgriStack architecture overview (data-sharing paths)
- OpenAgriStack networking and gateway (absence of a separate API gateway)
- OpenAgriStack data-sharing policies
- OpenAgriStack registry data sync (roadmap, path C)
- DCI sync/search protocol

## Notes for synthesis

- The explicit note that parallel Crop Sown Registry + Farmer Registry searches "is not built yet" is a known gap worth tracking in the research queue.
- The offline token validation with an optional status call-back (off by default) is a subtle revocation latency tradeoff that entity pages for the Exchange CM and department CMs should surface.
- The subject-enforcement step (step 6) is cross-referenced to `consent-management/design/registry-integration.md#subject-enforcement`; the entity page for consent management should ensure this is captured.
