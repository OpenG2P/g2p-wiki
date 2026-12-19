---
title: 'Open Agri Stack Composite: Request Handling'
type: source
slug: source-gitbook-open-agri-stack-composite-request-handling
sources:
  - gitbook/open-agri-stack/composite/request-handling.md
related: []
tags:
  - open-agri-stack
  - composite
  - request-handling
  - dci
  - consent
  - circuit-breaker
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: e590cf35e52ed1d899febb7b7d1dc57bd00d1e3d0cbdc026746b476e61232f1b
source_urls:
  - 'https://docs.openg2p.org/latest/open-agri-stack/composite/request-handling'
---
## Origin

GitBook page at `gitbook/open-agri-stack/composite/request-handling.md`, part of the Open Agri Stack Composite service documentation.

## Summary

This document describes, step by step, how the Open Agri Stack Composite service processes each inbound partner request. The Composite acts as a trusted intermediary: it verifies the partner's identity and policy grant, checks or looks up consent via the Exchange Consent Manager, then fans out DCI synchronous search calls to the relevant registries in dependency order, signing each call with its own key and carrying the per-registry consent token. Results are merged, mapped, and returned in a signed response; audit events are dispatched asynchronously to the Audit Manager. The document also specifies failure semantics (source statuses, HTTP error codes, circuit-breaker behaviour) and the rate-limiting scheme applied to unknown senders.

## Key claims

- The Composite performs exactly 8 steps per request: signature+freshness verification, policy grant check, input validation and rate-limiting, consent validation, consent-token acquisition from the Exchange CM, registry calls in dependency order, result mapping, and async audit dispatch.
- Policy grant check is the only grant check the Composite performs; the Exchange CM reads no use-case policy and no partner grant — it operates in caller-terms mode.
- Every registry call is a single `POST /dci/registry/sync/search`; the Composite calls no other registry endpoint and hard-codes nothing about registries.
- Registry calls are made in parallel within a dependency level; `depends_on` enforces order across levels.
- The Composite requests consent tokens (called *receipts* in the API) from the Exchange CM via `POST /consent/v1/validate`; each registry receives its own token, not the partner's original consent.
- Retries apply only to network errors, timeouts, and HTTP 5xx; a 4xx or DCI-layer rejection is never retried.
- A per-registry circuit breaker opens after 5 consecutive failures and blocks further calls for 30 seconds, returning `source_unavailable` immediately.
- Unknown sender IDs (not recently seen with a verified signature) are throttled at 5 PM lookups per second per worker with a burst of 20; senders whose signature verified are never throttled.
- `partial_response: allowed` vs `partial_response: denied` controls whether a non-mandatory source failure fails the whole request.
- With `consent.required: false` on a use case, the Exchange CM is not contacted and registries receive no consent token.
- The Composite's own PM ID (`agri-composite`) must be listed as a token presenter (`receiptPresenters`) in the Exchange CM's configuration.

## Terminology introduced

- **Composite** — the Open Agri Stack orchestration service that intermediates between partners and registries.
- **Exchange CM** — the Exchange-level Consent Manager that the Composite calls to validate consent and obtain per-registry consent tokens.
- **receipt / consent token** — term used interchangeably; the Exchange CM API calls them *receipts*; the Composite documentation calls them *consent tokens*.
- **caller-terms mode** — Exchange CM operating mode where the caller (the Composite) supplies purpose, scopes, and limits; the CM applies them without reading its own use-case or policy configuration.
- **token presenter / receiptPresenters** — Exchange CM configuration list of partner IDs authorised to present consent tokens on behalf of others; the Composite must be in this list.
- **`depends_on`** — use-case source field that sets execution dependency order between registry calls.
- **`partial_response: allowed / denied`** — use-case setting controlling whether optional-source failures are tolerated.
- **circuit breaker** — per-registry failure counter that opens (blocks calls) after 5 consecutive failures, resetting after 30 seconds with one probe call.
- **`sender_lookup_throttled`** — HTTP 429 response code returned when unknown-sender PM lookups exceed the rate limit.
- **`on_behalf_of`** — DCI envelope header field (`header.meta.on_behalf_of`) carrying the original partner ID; the registry logs it but it does not grant access.

## Cross-references

- Open Agri Stack Composite (README and architecture)
- Use-Case Configuration (source keys `requirement`, `depends_on`, `timeout_ms`, `retries`, `overall_timeout_ms`, data scopes, query templates)
- Exchange Consent Manager (`POST /consent/v1/validate`)
- Partner Manager (PM) — used for signature verification and policy grant lookup
- Audit Manager — receives async audit events
- Farmer Registry and Crop Sown Registry — mentioned as concrete example registries for the `loan-profile` use case
- DCI synchronous search protocol (`POST /dci/registry/sync/search`)
- Consent-aware data sharing (registry feature)
- Exchange consent tokens design page
- Consent Management verification API (consent-by-lookup endpoint)
- Composite chart settings (deployment: registries, circuit-breaker settings, consent mode)
- Production deployment guide (nginx rate-limiting in front of the Composite)

## Notes for synthesis

- The document conflates "receipt" and "consent token" — the API surface uses `receipts` but the prose uses "consent token". An entity or concept page covering consent tokens should normalise this.
- The circuit-breaker state is **per worker process**, not shared across pods. Under Kubernetes this means different workers may have different circuit states; this is a known operational nuance worth surfacing in an entity page on the Composite.
- The document states the Exchange CM "reads no use case and no policy" in caller-terms mode, but other consent-management sources may describe the Exchange CM as having its own policy store. This potential contradiction should be checked against `source-gitbook-consent-management-design-verification-and-enforcement`.
- The `loan-profile@1` example (one Exchange CM call, one Farmer Registry call, two parallel Crop Sown Registry calls) is the only concrete use-case example in the source; it is illustrative, not exhaustive.
- The 8-step list is described as "as built", implying it reflects the current implementation rather than a design aspiration — high confidence for the structural claims.
