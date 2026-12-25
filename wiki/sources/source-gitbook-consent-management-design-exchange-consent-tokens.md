---
title: Exchange Consent Tokens (OpenAgriStack Exchange)
type: source
slug: source-gitbook-consent-management-design-exchange-consent-tokens
sources:
  - gitbook/consent-management/design/exchange-consent-tokens.md
related: []
tags:
  - consent-management
  - openagristack
  - consent-token
  - exchange
  - department
  - jws
  - verification
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 0d1311319f2b303d31265c1d0578780657fb13fbaa195d151af5e26b932c81bb
source_urls:
  - https://docs.openg2p.org/platform/platform-services/consent-management/design/exchange-consent-tokens
---
## Origin

GitBook page at `gitbook/consent-management/design/exchange-consent-tokens.md`, part of the Consent Management design documentation for the OpenAgriStack Exchange architecture.

## Summary

In the OpenAgriStack multi-department architecture, a partner (e.g. a bank) onboards and obtains farmer consent only at the Exchange layer (`agrix`), while each department registry still enforces consent at its own boundary through its own Consent Manager. The mechanism connecting them is a **consent token** — a short-lived JWS signed by the Exchange CM for one registry and one query — which the department CM verifies offline. This design keeps each department sovereign (it never sees another department's grants), limits partner onboarding to once at the Exchange, binds each data release to a specific farmer and purpose, and gives departments a signed audit record for every disclosure. The feature is opt-in and off by default; a standalone install with empty settings behaves as before. The key trade-off is that revocation is not live: a token issued just before a farmer revokes consent stays usable until it expires (default 5 minutes), though deployments can shorten the lifetime or enable an optional per-token status check.

## Key claims

- Consent tokens are short-lived JWS objects signed with the Exchange CM's existing receipt-signing key; they differ from long-lived Kantara/ISO 27560 consent receipts.
- The same codebase plays both roles: `receipt_issuer` + `receipt_presenters` settings activate the Exchange CM role; `trusted_receipt_issuers` activates the Department CM role.
- A consent token is issued only when every targeted controller permits; if any controller denies, no tokens are issued for that request.
- Effective scopes in a token = consent grant ∩ Composite's `requested_scopes` (caller-terms mode), or ∩ the partner's scope policy at the Exchange when no caller terms are sent.
- At the department boundary, effective scopes = token `scopes` ∩ the Composite's `allowed_data_scopes` policy in the department's Partner Management (the "department ceiling").
- Tokens are issued via `POST /consent/v1/validate` with `issue_receipts: true`; status is served at `GET /consent/v1/receipts/{jti}/status`.
- Token `typ` header value is `consent-token+jwt` (the earlier `consent-receipt+jwt` is also accepted for backward compatibility during rolling upgrades).
- Token `sub` is a JSON object (not a string), which means generic RFC 7519 JWT validators reject it; verification must proceed at the JWS level.
- Token default lifetime is 300 seconds (5 minutes), capped by the consent's own expiry.
- The Exchange CM's JWKS endpoint (`/.well-known/jwks.json` on the partner API) is the one path published outside the cluster, so departments on other clusters can fetch the signing key.
- The optional per-token status check (`receipt_status_check: always`) is off by default; when enabled, an unreachable Exchange causes a fail-closed `receipt_status_unavailable` denial.
- A department CM stores an artefact for each permitted consent token and returns the stored decision on replay of the same token, so duplicate presentations within the token lifetime are idempotent.
- Every decision on a consent token logs `receipt_jti` and `receipt_issuer` for audit.

## Terminology introduced

- **Consent token** — a short-lived JWS issued by the Exchange CM for one registry and one query, carrying scopes and subject binding; called _receipt_ in the API and configuration settings.
- **Exchange CM** — the Consent Manager instance deployed at the Exchange (`agrix`), configured to issue consent tokens.
- **Department CM** — a Consent Manager instance deployed at a department registry (e.g. `trial`, `dept1`), configured to accept and verify consent tokens from a trusted issuer.
- **Composite** (`agri-composite`) — the aggregating service that calls the Exchange CM with `issue_receipts: true` and then passes the per-registry token to each department registry.
- **Department ceiling** — the scope policy the department's Partner Management holds for the Composite (the presenter); effective scopes at the department are always capped by this ceiling.
- **receipt_issuer** — the Exchange CM's issuer ID, used as the `iss` claim in tokens and as the lookup key in `trusted_receipt_issuers` on the department side.
- **receipt_presenters** — Exchange CM setting listing caller IDs (e.g. `agri-composite`) that may request token issuance.
- **trusted_receipt_issuers** — Department CM setting listing Exchange CM issuer IDs whose tokens are accepted; empty by default, so consent tokens are never accepted unless explicitly configured.
- **caller-terms mode** — verification mode where the Exchange CM applies the purpose, scopes, and limits sent by the Composite rather than its own use-case policy.
- **receipt_status_check** — optional department CM setting (`always`) that enables live token status polling against the Exchange CM.

## Cross-references

- Consent Management module (OpenG2P / OpenAgriStack)
- OpenAgriStack Exchange architecture (`agrix`)
- Partner Management (held at both Exchange and each department)
- Kantara / ISO 27560 consent receipt (long-lived record, distinct from consent token)
- DCI sync-search protocol (used by Composite when calling department registries)
- Istio mTLS (transport-layer caller authentication on the partner API)
- Keycloak (explicitly absent from the partner API; not used for consent token auth)
- Consent Management deployment guide (for Exchange and department setup instructions)
- Consent Management data model page (for consent receipt and key terms)
- Consent Management verification-and-enforcement page (for caller-terms mode detail)
- Consent Management security-and-trust page (for caller authentication detail)

## Notes for synthesis

- The document is explicit that "consent token" and "consent receipt" are two different things with overlapping names; earlier versions of the codebase called tokens "consent receipts" and the `typ` backward-compat alias reflects this. Any entity page covering this module should disambiguate the two.
- The optional `receipt_status_check` creates a split deployment topology: departments that enable it gain live revocation at the cost of depending on the Exchange's availability; departments that leave it off are fully autonomous. The entity page should surface this as a deployment decision point.
- The sequence diagram in the source is authoritative for the flow: Bank → Composite → Exchange CM → Department Registry → Department CM. A flow page would add value here.
- Scopes are intersected twice (once at the Exchange, once at the department), which is a non-obvious two-stage minimisation. Worth capturing explicitly in any concept page on data minimisation or consent enforcement.
- The claim that `sub` is a JSON object (not a string) breaking RFC 7519 validators is a known integration footgun worth flagging in any developer-facing entity page.
