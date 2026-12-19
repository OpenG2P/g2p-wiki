---
title: 'OpenAgriStack Composite: Rate Limiting'
type: source
slug: source-gitbook-open-agri-stack-composite-rate-limiting
sources:
  - gitbook/open-agri-stack/composite/rate-limiting.md
related: []
tags:
  - open-agri-stack
  - rate-limiting
  - composite
  - nginx
  - istio
  - redis
  - partner-management
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: f31717cd8840d5d49db9e6209a88979a2b8535d03f3c8df5d94648e833b22ea7
source_urls:
  - 'https://docs.openg2p.org/latest/open-agri-stack/composite/rate-limiting'
---
## Origin

GitBook page at `gitbook/open-agri-stack/composite/rate-limiting.md`, part of the OpenAgriStack Composite service documentation.

## Summary

This page documents the three-layer rate-limiting strategy for the OpenAgriStack Composite service. Layer one is a per-IP nginx limit at the public internet edge; layer two is an Envoy token-bucket limit at the Istio ingress gateway (off by default due to namespace permission constraints); layer three is application-level per-partner, per-use-case limiting backed by Redis. A fourth sub-mechanism throttles Partner Management lookups for senders not seen recently. The design explicitly accepts loose limits during Redis outages in favour of availability over exactness, falling back to per-worker in-memory buckets.

## Key claims

- Three layers of rate limiting are defined: edge (nginx), identity-aware edge (ingress gateway), and application (Composite service).
- The identity-aware edge layer (layer 2) is **not currently possible** because partner identity is embedded in a detached JWS inside the request body, which the gateway cannot verify; only the Composite can resolve caller identity.
- The per-IP nginx limit at the public host is the only layer not shipped via a chart; it is configured in the host's nginx server block.
- The ingress gateway edge limit (`/composite/v1/use-cases`, Envoy token bucket) is off by default (120 req/min when on) because the Envoy filter must live in `istio-system`, which a namespace-scoped user cannot write.
- Senders not seen recently are throttled to 5 Partner Management lookups per second per worker (burst 20) before signature verification, returning `429 sender_lookup_throttled`.
- Per-partner, per-use-case rate limits (`limits.rate_per_partner`, e.g. `60/min`) use a Redis token bucket (commons Redis) shared across all pods and workers; over limit returns `429 rate_limited`.
- Redis unavailability causes automatic fallback to per-worker in-memory buckets with a warning log; availability is explicitly prioritised over limit exactness.
- Future work includes per-partner edge limits (gated on mTLS or JWT identity at the gateway), daily quotas per partner per use case (`limits.daily_quota_per_partner`), and API metering for billing.
- `data_life` in a use-case policy is a data retention term for the partner, not a rate; it is recorded only, not enforced by the rate-limiting subsystem.

## Terminology introduced

- **Composite** — the OpenAgriStack service that validates partner signatures, checks use-case policies, and applies application-level rate limits.
- **sender_id** — identifier carried in a detached JWS envelope header, used to look up the partner's key in Partner Management.
- **senders not seen recently** — partners whose key has not been verified within recent memory, triggering a fresh Partner Management lookup that is itself throttled.
- **limits.rate_per_partner** — per-use-case configuration field setting the token-bucket rate for a given partner.
- **limits.daily_quota_per_partner** — planned (not yet built) field for daily quota enforcement per partner per use case.
- **data_life** — use-case policy field specifying how long a partner may retain fetched data; a retention term, not a rate.
- **max_fetch_frequency** — use-case policy field controlling how often a partner may fetch the same farmer's data.
- **x-local-rate-limit: true** — HTTP response header added by the Envoy filter when the edge limit is exceeded (plain text, not a signed envelope).

## Cross-references

- Partner Management service (signature key lookup, referenced as the authority for verifying `sender_id`)
- Istio / Envoy ingress gateway (edge rate limit layer)
- Commons Redis (shared token-bucket storage for per-partner limits)
- OpenAgriStack Composite deployment chart and settings (`composite-chart-settings.md`, `deployment/production.md`)
- API Metering and Billing roadmap item (`roadmap/api-metering.md`)
- Request handling documentation (`request-handling.md`, specifically the "senders not seen recently" section)

## Notes for synthesis

- The identity-aware edge layer is explicitly flagged as **not yet possible** due to the detached-JWS signing model; this is a known architectural gap worth capturing in a concept or entity page on the Composite's trust model.
- The Envoy filter namespace constraint (must live in `istio-system`) is an open operational problem — the page notes that "how to do this within a namespace is open."
- The availability-over-exactness Redis fallback is a deliberate design decision that synthesis should surface when documenting the Composite's reliability posture.
- Status line at the top ("Status: built") confirms the first four mechanisms are implemented; partner-aware edge limits and quotas are explicitly deferred to the roadmap.
