---
title: 'Consent Management Design: Partner Management Integration'
type: source
slug: source-gitbook-consent-management-design-partner-management-integration
sources:
  - gitbook/consent-management/design/partner-management-integration.md
related:
  - entity-partner-management
tags:
  - consent-management
  - partner-management
  - keys
  - caching
  - fail-closed
  - jws
  - authentication
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 8025b627e86d8ae6f5a2ca3971193da2ae601d0552efc22301b4c7d2c0ef50e6
source_urls:
  - >-
    https://docs.openg2p.org/latest/consent-management/design/partner-management-integration
---
## Origin

GitBook page at `gitbook/consent-management/design/partner-management-integration.md`, part of the Consent Manager design documentation.

## Summary

The Consent Manager (CM) no longer owns partner identity or signing keys; both were moved to the Partner Management (PM) service. PM acts as the authentication layer (who the partner is, its keys, lifecycle) while the CM acts purely as a verifier and policy decision point (authorization and consent). PM exposes unauthenticated REST endpoints for partner public keys, and the CM caches those keys per-pod using a layered TTL strategy (soft TTL, hard TTL, negative cache, unknown-kid refresh, and single-flight deduplication). The CM's own `Partner` record is now a thin policy binding that maps a PM partner to a CM authorization context. A `404` from PM is always treated as fail-closed reject with no local fallback.

## Key claims

- CM no longer owns partner identity or partner signing keys — both live in Partner Management.
- The split is: PM = authentication material (identity, organisation, lifecycle, public signing keys); CM = authorization + consent (data-share policy, consent decision).
- PM exposes an **unauthenticated** key read API at three paths: `GET {pm}/keys/{partner_id}`, `GET {pm}/keys/{partner_id}/{kid}`, and `GET {pm}/keys/{partner_id}/jwks.json`.
- PM key responses include `kid`, `algorithm` (one of `RS256`, `ES256`, `EdDSA`), a PEM-encoded `public_key`, and `not_before`/`not_after` validity bounds.
- PM sets `Cache-Control: public, max-age=300` on key responses; the CM honours this in its soft TTL.
- A `404` from PM is **fail-closed**: the CM rejects the consent object with `unknown_partner` and does not fall back to a local key store.
- The CM caches keys per-pod with five caching behaviours: soft TTL (min of config and response max-age), hard TTL (last-known-good served during PM outage up to a ceiling, then fail-closed), negative TTL (caches 404s to prevent PM hammering), unknown-kid rate-limited refresh (catches key rotation without refresh spam), and single-flight deduplication (concurrent misses collapse to one upstream fetch).
- All CM caching config keys share the `consent_manager_` prefix; the PM base URL is set via `consent_manager_partner_mgmt_api_url`.
- The CM's `Partner` record is a thin policy binding with fields: `partner_mgmt_id`, `controller_id`, `audience`, `status`, and optional display name. Identity and lifecycle live in PM, not this record.
- Signature verification is always **local** to the CM; PM only supplies the verifying key.
- An algorithm-confusion guard is applied: the JWS `alg` header must match the PM key's stated algorithm and be in the CM's allowed set.
- The CM is explicitly **not** onboarded as a PM partner — it is a verifier, not a partner.

## Terminology introduced

- **Partner Management (PM)** — the commons-services component that owns partner identity, organisation, lifecycle, and public signing keys. In-cluster base URL: `http://commons-services-pm-partner-api`.
- **Consent Manager (CM)** — acts as a pure verifier (PDP); no longer owns partner identity or keys.
- **Soft TTL** — the interval within which a cached key set is considered fresh; no PM call is made.
- **Hard TTL** — the maximum time the CM will serve a last-known-good key set during a PM outage before failing closed.
- **Negative cache** — caching of a `404` response for a configurable duration to limit repeated PM calls for unknown/disabled partners.
- **Unknown-kid refresh** — a rate-limited mechanism triggered when a consent object presents a `kid` not in cache, used to catch key rotation promptly.
- **Single-flight** — concurrent cache misses for the same partner collapse into one upstream PM fetch; others wait on its result.
- **Algorithm-confusion guard** — a check ensuring the JWS `alg` header matches the PM-supplied key's algorithm and is in the CM's allowed set, preventing algorithm substitution attacks.
- **Fail-closed** — the CM's default stance on any PM error or unknown partner: deny, never permit by default.
- **Thin policy binding** — the CM's `Partner` record, which maps a PM partner ID to a CM authorization context without duplicating identity or key material.
- **`partner_mgmt_id`** — the CM field referencing the partner in PM; falls back to `audience` if not set.
- **`controller_id`** — the module the partner is onboarded under; the consent object's `data_controller` is checked against this.

## Cross-references

- Partner Management service (commons-services)
- Consent Manager
- Security & trust design page (referenced as `security-and-trust.md`)
- Partner onboarding & policy design page (referenced as `partner-onboarding-and-policy.md`)
- Verification & enforcement design page (referenced as `verification-and-enforcement.md`)
- `CryptoHelper` shared utility (used by CM to verify JWS signatures)

## Notes for synthesis

- The PM key API is explicitly **unauthenticated** — this is an intentional design choice worth capturing in any entity page for Consent Manager or Partner Management, as it may surprise reviewers expecting mutual auth.
- The hard TTL behaviour (serve stale keys during outage, then fail closed) is a resilience trade-off that should be surfaced in any entity page describing CM's dependency on PM.
- The `partner_mgmt_id` fallback to `audience` when not set suggests a migration compatibility path — worth flagging as a potential source of confusion during onboarding.
- The sequence diagram makes clear that `POST /validate` is the PEP→PDP boundary endpoint; if a flow page for consent validation is written, this is the entry point.
- No versioning of the PM key API is mentioned; future sources should be checked for API version evolution.
