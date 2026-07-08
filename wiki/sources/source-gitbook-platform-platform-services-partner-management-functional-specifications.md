---
title: Partner Management — Functional Specifications
type: source
slug: >-
  source-gitbook-platform-platform-services-partner-management-functional-specifications
sources:
  - >-
    gitbook/platform/platform-services/partner-management/functional-specifications.md
related:
  - entity-g2p-bridge
  - entity-partner-management
tags:
  - partner-management
  - key-management
  - audit
  - lifecycle
  - platform-services
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 2a25441c4fc958cf6a216cefd3e39d6b8da7d1630c7931a599da00b454f409cb
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/partner-management/functional-specifications
---
## Origin

GitBook page at `gitbook/platform/platform-services/partner-management/functional-specifications.md`, part of the OpenG2P platform services documentation.

## Summary

This document specifies the data model, lifecycles, and security guarantees for the Partner Management service, which stores and serves public keys for third-party partners whose signatures other OpenG2P modules must verify. Three core entities are defined: Partner (the external organisation), Partner Key (a public key tied to a partner), and Request (the admin workflow record for onboarding or key rotation). Partners and keys each have explicit status lifecycles with audit fields. The service is designed fail-closed: unknown, inactive, or key-less partners all return the same `404 not available` response to prevent enumeration. Every material change is recorded in a local append-only audit ledger and optionally shipped to the platform Audit Manager.

## Key claims

- A Partner has a stable admin-supplied `partner_id` (e.g. `PARTNER_G2P_BRIDGE`) used to fetch keys; display fields (`name`, `org_name`) are separate.
- Partner status lifecycle: `created` → `active` → `disabled`; partners in `created` state have keys that are not served.
- Partner keys are never hard-deleted; revoked keys are retained for audit.
- `(partner_id, kid)` is unique, but multiple active keys per partner are permitted to support overlap during key rotation.
- Key validity is bounded by optional `not_before` / `not_after` fields; keys outside the window are not served even if `active`.
- Key rotation is a two-step request workflow: a `key_update` request adds the new key and optionally revokes the old; until the old key is explicitly revoked both keys verify concurrently.
- Accepted input formats are PEM (SPKI or X.509 cert) or JWK; storage is always canonical SPKI PEM; served as both PEM and JWK.
- Supported algorithms: `RS256`, `ES256` (P-256), `EdDSA` (Ed25519); private keys and RSA below 2048 bits are rejected on input.
- `jwks_url` import is one-shot (fetched once, stored); the service does not live-poll the endpoint.
- Audit events are written atomically with each change to a local `pm_audit_events` ledger and optionally forwarded to the platform Audit Manager (config-gated, non-blocking).
- Disabling a partner removes its keys from fetch/JWKS views immediately (bounded by caller-side cache TTL).

## Terminology introduced

- **Partner** — a third party (external system or organisation) whose public keys OpenG2P modules use to verify signatures.
- **Partner key** — a public key associated with a partner, identified by `(partner_id, kid)`.
- **Request** — the admin workflow record for `onboarding` or `key_update` actions; requires review/approval before keys are activated or revoked.
- **kid** — Key ID; defaults to the SHA-256 key fingerprint when omitted.
- **key_fingerprint** — SHA-256 of the DER SubjectPublicKeyInfo; used for deduplication and display.
- **JWKS URL** — an optional well-known endpoint a partner publishes; imported once at onboarding, not live-polled.
- **pm_audit_events** — the local append-only audit ledger for Partner Management.
- **fail-closed** — the design guarantee that unknown, inactive, and key-less partners return the same error, preventing state enumeration.

## Cross-references

- g2p-bridge (consumes partner keys for signature verification)
- Consent Manager (consumes partner keys for signature verification)
- Platform Audit Manager (receives forwarded audit events from Partner Management)
- OpenG2P admin UI (surfaces the per-partner History view backed by `pm_audit_events`)

## Notes for synthesis

- The document references "Technical Architecture → Auditability" for the dual-write audit design but that page is a separate source; the entity page should cross-reference it once ingested.
- The `Request` entity's `proposed_keys` field stores normalised keys — the normalisation logic (from JWK/cert to SPKI PEM) is not fully detailed here; the Technical Architecture source likely covers it.
- Key rotation overlap (both old and new keys active simultaneously) is an explicit design choice; the entity page should flag this as a non-obvious operational fact for callers.
- The `disable`/`enable` transition on an active partner is mentioned in the lifecycle diagram but the `enable` path is not described in prose — minor gap worth noting.
