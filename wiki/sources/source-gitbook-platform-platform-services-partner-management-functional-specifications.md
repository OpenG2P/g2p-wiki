---
title: Partner Management — Functional Specifications
type: source
slug: >-
  source-gitbook-platform-platform-services-partner-management-functional-specifications
sources:
  - >-
    gitbook/platform/platform-services/partner-management/functional-specifications.md
related: []
tags:
  - partner-management
  - access-policy
  - cryptography
  - lifecycle
  - audit
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 51c07adb6e99e9a0166b21fddac514d58e6a021733c4c31519318853844f7d7b
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/partner-management/functional-specifications
---
## Origin

GitBook page at `gitbook/platform/platform-services/partner-management/functional-specifications.md`, part of the OpenG2P platform services documentation.

## Summary

This document is the authoritative functional specification for the Partner Management (PM) service. It defines four core entities (Partner, Partner Key, Access Policy, Request), their field-level schemas, and the lifecycle state machines governing each. Partners move through `created → active → disabled`; keys through `pending → active → revoked`; requests through `created → approved / rejected`; and policy versions through `pending → active → superseded / rejected / revoked`. The document describes key material handling (accepted formats, storage as SPKI PEM, served as PEM and JWK), two modes for importing keys (one-shot JWKS import and live `keys_from_jwks_url` with caching and stale-fallback), and bootstrap population of partners at deploy time. Access policies come in two kinds — scope policies tied to a registry's `data_controller` and use-case policies tied to an exchange — with enforcement delegated to the Consent Manager and Exchange Composite respectively. Optional catalogue sources and Master Data Service datasets enrich policy creation with validated drop-down choices. The specification closes with audit trail requirements (local append-only ledger plus central Audit Manager) and fail-closed guarantees that prevent partner-state enumeration.

## Key claims

- Partner `partner_id` is an admin-supplied stable business key with no spaces or URL-special characters; it must map to PM partner IDs used by consuming modules via the convention `PARTNER_<UPPER_SNAKE>`.
- Partner lifecycle: `created` (keys not served) → `active` (keys served) → `disabled` (keys not served); transitions require approved requests.
- Key lifecycle: `active` (served when partner is active and within validity window) → `revoked` (retained for audit, never served); no hard deletion.
- Multiple active keys per partner are explicitly supported to enable rotation overlap.
- Accepted key input formats: PEM (SPKI or X.509 cert) or JWK; stored as canonical SPKI PEM; served as PEM and JWK.
- Supported algorithms: `RS256`, `ES256` (P-256), `EdDSA` (Ed25519) — the union of what g2p-bridge and consent-manager verify; narrowed per deployment via `crypto_allowed_algorithms`.
- Private keys and RSA < 2048 bits are rejected at submission; algorithm mismatch is rejected.
- `keys_from_jwks_url` mode: keys read live from the partner's JWKS endpoint on each fetch, cached for `jwks_live_cache_ttl` (300 s), served stale for up to `jwks_live_stale_ttl` (6 h) on error, then failing to stored keys only; stored keys take precedence over URL keys with the same `kid`.
- Bootstrap partners (`bootstrapPartners` Helm key) are onboarded with `keys_from_jwks_url`, no policy, by actor `bootstrap` on startup; existing partners are left untouched.
- Two policy kinds: **scope policy** (key = `data_controller`, grants `allowed_data_scopes`, enforced by the Consent Manager) and **use-case policy** (key = `use_case` as `name@major`, grants the use case + purpose, enforced by Exchange Composite).
- Use-case policies must have empty `allowed_purposes`; providing them yields `400 G2P-REQ-102`.
- At most one pending change per `(partner, key)` policy key at a time; attempting a second yields `PM-POLICY-409`.
- Catalogue sources (registry scopes via `GET /partner/data_scopes`, exchange use cases via `GET /composite/v1/use-cases`) are read server-to-server unsigned; an unreachable source does not block a request but adds a `warnings` entry.
- Master Data Service provides `CONSENT_PURPOSE` and `SUBJECT_ID_TYPE` code lists; MDS unreachability falls back to free text with a warning.
- Audit events are written atomically to a local `pm_audit_events` append-only ledger and optionally forwarded to the platform Audit Manager.
- Fail-closed: unknown partner, non-active partner, and partner-with-no-valid-keys all return the same `404 not available`; same for policies (`PM-POLICY-404`).

## Terminology introduced

- **Partner** — a third party whose cryptographic signatures OpenG2P modules verify and whose access policies they check.
- **partner_id** — the stable, URL-safe, admin-supplied business key used to look up keys and policies.
- **Partner key** — a stored public key associated with a partner, identified by `(partner_id, kid)`.
- **kid** — Key ID, defaults to the SHA-256 key fingerprint when omitted.
- **keys_from_jwks_url** — partner configuration mode where keys are read live from the partner's JWKS URL rather than stored statically.
- **Request** — the admin-facing workflow record for onboarding, key rotation, or policy changes; must be approved before taking effect.
- **Scope policy** — an access policy keyed by `data_controller` (a registry), granting specific data scopes.
- **Use-case policy** — an access policy keyed by `use_case` (name@major), granting a published exchange use case.
- **Catalogue sources** — optional per-registry and per-exchange URLs PM queries to populate validated drop-downs for scopes and use cases.
- **bootstrap_partners** — Helm-configured list of partners auto-onboarded by the staff API at startup.
- **Master Data Service (MDS)** — external service providing country-specific code lists for consent purposes and subject ID types.
- **jwks_live_cache_ttl / jwks_live_stale_ttl** — caching and stale-fallback windows for live JWKS URL reads.
- **allow_assisted_confirmation** — policy flag permitting partner staff to take consents via assisted confirmation in the Consent Manager's Partner Consent Portal.
- **allow_partner_consents** — policy flag permitting a partner to present self-signed consents to the Consent Manager.
- **fetch_type** — policy field: `oneshot` (single fetch) or `periodic` (repeated fetches governed by `max_fetch_frequency`).
- **PM-POLICY-409** — error code returned when a second pending change is submitted for the same `(partner, key)`.
- **PM-POLICY-404** — error code for unknown partner or missing active policy; indistinguishable from other 404s to prevent enumeration.

## Cross-references

- Consent Manager — enforces scope policies; reads partner keys and policies from PM's partner API.
- Exchange Composite — enforces use-case policies; reads partner keys and policies from PM's partner API and passes limits to its Consent Manager.
- g2p-bridge — one of the consumers that verifies partner signatures; its algorithm support set constrains PM's supported algorithms.
- Master Data Service (MDS) — provides `CONSENT_PURPOSE` and `SUBJECT_ID_TYPE` code lists.
- Platform Audit Manager — central forensic audit destination that PM ships events to.
- Keycloak — provides client-credentials token for PM's MDS calls.
- Staff Portal — admin UI for all partner/key/policy/request management; reads drop-down lists from `GET /metadata` and `GET /catalogue`.
- Helm `staffPortalApi.bootstrapPartners` — deployment-time partner bootstrap configuration.
- API Reference (`api-reference.md`) — full endpoint list for PM.
- Integration (`integration.md`) — how consuming modules read keys and policies from PM.
- Deployment (`deployment.md`) — catalogue source and MDS configuration.

## Notes for synthesis

- The document states that `(partner_id, kid)` is unique but multiple active keys per partner are allowed — synthesis of the entity page should capture this as the designed key-rotation overlap pattern.
- The Partner ID convention (`PARTNER_<UPPER_SNAKE>`) is a cross-module contract that consuming modules (bridge, exchange) must follow; worth surfacing in entity or concept pages for those modules.
- The fail-closed guarantee (identical 404 for all negative cases) is a deliberate security design choice — worth noting in entity rationale.
- The two-tier audit (local ledger + central Audit Manager) mirrors a pattern seen in other OpenG2P modules; a cross-cutting concept page on audit may be warranted.
- The document cross-references `creating-and-changing-policies.md` (step-by-step portal guide) which is not yet ingested; flag for the synthesis pass.
- Use-case policy `allowed_purposes` being always empty (even when `[]` is stored and served) could be a source of confusion; flag as a subtle invariant.
- The `keys_from_jwks_url` stale-fallback behaviour (serve last-good for 6 h, then fail to stored-only) is a non-obvious availability trade-off worth calling out in the entity's rationale section.
