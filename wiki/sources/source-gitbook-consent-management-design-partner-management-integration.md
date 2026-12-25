---
title: Partner Management integration (keys and policies)
type: source
slug: source-gitbook-consent-management-design-partner-management-integration
sources:
  - gitbook/consent-management/design/partner-management-integration.md
related: []
tags:
  - consent-management
  - partner-management
  - integration
  - caching
  - security
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 55f516e198a1b6c77f4c895210a006a2491be4ef47646581e4d740f532f6baf3
source_urls:
  - https://docs.openg2p.org/platform/platform-services/consent-management/design/partner-management-integration
---
## Origin

GitBook page at `gitbook/consent-management/design/partner-management-integration.md`, part of the Consent Management design documentation.

## Summary

The Consent Manager (CM) owns no partner records; it defers entirely to Partner Management (PM) for partner identity, signing keys, and access policies. When making decisions at `/validate` or serving the Partner Consent Portal, the CM reads keys and policies from PM's internal in-cluster API on demand, applying a per-pod cache with separate soft and hard TTLs for keys and policies. A partner's PM ID is derived deterministically from its audience (`aud`) string by upper-casing and prefixing with `PARTNER_`. The CM fails closed on every lookup: a `404` from PM, an unreachable PM beyond the hard TTL, or an unknown signing key all result in denial rather than a pass-through. Partners, keys, and policies are managed exclusively in PM's staff UI; the CM console links to PM and has no partner pages of its own.

## Key claims

- The CM owns only consents, consent requests, the `/validate` decision, receipts, and consent tokens; everything else (partner identity, keys, policies) lives in PM.
- Partner ID derivation is deterministic: `aud` → upper-case, hyphens to underscores, prefix `PARTNER_` (e.g., `bank-a` → `PARTNER_BANK_A`).
- PM's internal partner API (`CONSENT_MANAGER_PARTNER_MGMT_API_URL`, in-cluster `http://commons-services-pm-partner-api`) requires no authentication and is reachable only inside the cluster.
- The CM makes three distinct PM reads: key by `kid`, one scope policy by partner and `data_controller`, and all policies for the Partner Consent Portal's Data Access page.
- The CM reads **scope policies** only; use-case policies are read exclusively by the Exchange Composite.
- PM returns only **active** policies for **active** partners; pending changes never affect a decision until approved.
- Caching is per-pod: keys have a default soft TTL of 300 s, policies 60 s; both respect PM's `Cache-Control: max-age` as a cap.
- During a PM outage the CM serves from cache up to the hard TTL (default 6 hours), then denies.
- Negative caching (PM `404` or failed calls) is held for 30 s to avoid retry storms.
- Unknown `kid` values trigger a rate-limited cache refresh to handle key rotation without stale-key denial.
- Concurrent cache misses for the same key or policy are coalesced into a single PM call.
- When a consent template supplies terms (no PM policy look-up for the partner's scopes), `policy_ref` is set to `template:<code>` and `policy_id`/`policy_version` are left empty; for PM-backed consents these three fields are always populated on stored artefacts.
- The CM signs receipts and consent tokens with its own `.p12` key and is itself not a PM partner.

## Terminology introduced

- **Partner Management (PM)** — the OpenG2P module that owns partner identity, signing keys, and access policies; the CM reads from it rather than storing copies.
- **Scope policy** — a PM policy type, one per registry (`data_controller`), read by the CM to enforce what a partner may request or access for a given registry.
- **Use-case policy** — a PM policy type read by the Exchange Composite only; the CM does not read these directly.
- **Soft TTL** — the normal cache lifetime before the CM re-calls PM (default 300 s for keys, 60 s for policies).
- **Hard TTL** — the maximum time stale cache entries are served during a PM outage (default 6 hours); after expiry the CM denies.
- **Negative TTL** — the hold time for a known-absent answer (PM `404` or failed call), default 30 s.
- **Fail closed** — the CM's policy of denying any decision rather than allowing it when PM evidence is unavailable or absent.
- **caller-terms mode** — an operation mode at the Exchange where the Composite supplies terms in `request_context.purpose`; the CM uses those rather than fetching a PM scope policy.
- **`policy_ref`** — a field on stored CM artefacts identifying which policy governed the consent: `data_controller:<registry>` for PM-backed consents, `template:<code>` when a consent template applied.

## Cross-references

- Consent Manager
- Partner Management
- Exchange Composite
- Partner Consent Portal
- OpenAgriStack
- Security & trust (CM signing keys and JWKS endpoint)
- Verification & enforcement (how the CM applies a policy at `/validate`)
- Exchange consent tokens (department-role accepting flow)
- Consent collection (consent template / Partner Consent Portal flow)
- Data-sharing policies (OpenAgriStack use-case grants)
- Access policies (PM functional specification)

## Notes for synthesis

- The hard TTL default of 6 hours means a partner revoked in PM just before an outage can continue to validate for up to 6 hours; synthesis of the entity or concept pages should surface this as a known operational risk/trade-off.
- The source cross-links to PM's integration page for general caching rules but does not reproduce them here; the entity page for PM should capture those rules authoritatively.
- The Partner ID derivation rule (`PARTNER_` prefix, upper-case, hyphen-to-underscore) is a convention only — there is "no per-partner override", which is a constraint worth calling out in an entity page for the CM or PM integration concept.
- The in-cluster API requiring no auth is a security assumption; the entity page should note that the security boundary is network isolation, not token-based auth.
