---
title: Partner Management Integration — Consuming Partner Keys and Policies
type: source
slug: source-gitbook-platform-platform-services-partner-management-integration
sources:
  - gitbook/platform/platform-services/partner-management/integration.md
related: []
tags:
  - partner-management
  - integration
  - keys
  - policies
  - caching
  - openg2p-fastapi-common
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 5c85b767b5d9e3f2cbcd80e81ffd352017f7b8bc219c1e61ffafcb8a65d95529
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/partner-management/integration
---
## Origin

GitBook page at `gitbook/platform/platform-services/partner-management/integration.md` — a handover note for OpenG2P service developers on how to consume partner public keys and access policies from the Partner Management (PM) service.

## Summary

Services that need to verify partner signatures or enforce access policies must fetch these artefacts from PM's internal `partner-api` rather than storing or seeding them locally. Services built on `openg2p-fastapi-common` can integrate via config alone by setting `CRYPTO_BACKEND=partner-mgmt`; services with custom key models must call the fetch API directly and apply the same caching discipline. Caching rules are prescriptive: short soft TTL keyed per partner, hard TTL for PM-outage tolerance, rate-limited refresh on unknown `kid`, and fail-closed on 404 or depleted cache. The same caching discipline applies to access policies (scope policies per registry data controller, use-case policies per Exchange use case), which are read from PM and never stored or edited by consuming services. Partner identity is keyed by a normalised `partner_id` string derived from the inbound request; correct mapping between the calling convention and the PM-registered ID is treated as a critical correctness requirement.

## Key claims

- Services built on `openg2p-fastapi-common` with JWS verification can integrate with PM key storage via environment variables only — no code changes required.
- The `PartnerMgmtKeyStore` in `openg2p-fastapi-common` handles fetch, in-process caching (soft/hard TTL, unknown-kid refresh, negative cache, single-flight) automatically.
- PM returns `404` for both unknown and disabled partners; consuming services must treat "no keys returned" as reject (fail closed).
- Partner IDs follow a platform convention: upper-case, hyphens replaced with underscores, prefixed with `PARTNER_` (e.g. `bank-a` → `PARTNER_BANK_A`).
- Access policies are versioned; the version `id` must be recorded alongside any decision (e.g. a consent) to show which policy version applied.
- Soft TTL for policies defaults to 60 seconds (shorter than keys) so revoked or narrowed policies take effect quickly.
- Consuming services must never put partner keys or policies in their own Helm values or database.
- PM admin/staff APIs must not be called from consuming services — only the internal `/keys` and `/policies` fetch endpoints.

## Terminology introduced

- **partner-api** — PM's internal API for fetching partner public keys and access policies; unauthenticated within the internal gateway.
- **`PartnerMgmtKeyStore`** — the in-process caching store in `openg2p-fastapi-common` that wraps PM key fetch with soft/hard TTL, negative-cache, and single-flight semantics.
- **`crypto_backend=partner-mgmt`** — environment variable value that switches `openg2p-fastapi-common` JWS verification to use PM as the key source.
- **`partner_id`** — the normalised string identifying a partner in PM; derived by upper-casing, replacing `-` with `_`, and prepending `PARTNER_` to the partner mnemonic or DCI sender ID.
- **soft TTL** — the primary cache expiry honouring `Cache-Control: max-age` from PM responses.
- **hard TTL** — a bounded maximum age for which last-known-good data may be served while PM is unreachable, after which the service fails closed.
- **negative TTL** — a brief cache of 404 responses to avoid hammering PM for a disabled or unknown partner.
- **single-flight** — a concurrency pattern ensuring only one in-flight fetch per cache key at a time.
- **scope policy** — an access policy scoped per registry data controller, governing what data a partner may request.
- **use-case policy** — an access policy scoped per Exchange use case (identified as `name@major`), governing whether a partner is granted that use case.

## Cross-references

- Partner Management service (PM) — the authoritative source for partner public keys and access policies.
- `openg2p-fastapi-common` — the shared FastAPI library that provides `PartnerMgmtKeyStore` and the commons partner-auth path.
- g2p-bridge — cited as an example of a commons-based service using the config-only integration path.
- Consent Manager — a known consumer of PM scope policies; reads the consenting partner's scope policy for the registry's data controller.
- Composite (Exchange) — a known consumer of PM use-case policies; checks the calling partner's grant for a use case and passes limits to the Exchange's Consent Manager.
- Partner Management functional specifications — defines the Partner ID convention and access policy model and lifecycle.
- Partner Management API reference — describes the full `/keys` and `/policies` endpoint signatures.
- Consent Manager verification and enforcement design — describes how the Consent Manager evaluates a policy once fetched.

## Notes for synthesis

- This page is a consumer-facing integration guide, not a specification of PM's internals. Entity pages for PM and for `openg2p-fastapi-common` should reference this for the integration contract.
- The two-path structure (commons config vs. custom key model) is a meaningful architectural distinction worth carrying into the PM entity page.
- The `PM-POLICY-404` error code is mentioned inline; it may be worth noting in a terminology section or error-codes comparison if one is built.
- The Composite's behaviour (fetching use-case policy, passing limits to Consent Manager, publishing consent templates) is described here from PM's perspective; the Composite entity page should cross-reference this.
