---
title: 'Partner Guide: Fetching Farmer Data (OpenAgriStack)'
type: source
slug: source-gitbook-open-agri-stack-partner-integration-guide
sources:
  - gitbook/open-agri-stack/partner-integration-guide.md
related: []
tags:
  - open-agri-stack
  - partner-integration
  - consent
  - composite
  - data-sharing
  - dci
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 0cd167a17ea51963a6ec80d26163b9e9c033e3060e060299f60f1a192a5ec7c0
source_urls:
  - https://docs.openg2p.org/products/open-agri-stack/partner-integration-guide
---
## Origin

GitBook page at `gitbook/open-agri-stack/partner-integration-guide.md` — the developer-facing guide for partners (banks, MFIs, agritechs) integrating with OpenAgriStack to fetch farmer data via the Composite service.

## Summary

The guide describes an end-to-end integration pattern for external partners consuming farmer data from OpenAgriStack (OAS). Partners interact exclusively with the **Composite** — a routing and signing layer within the OAS Exchange — and never call individual department registries directly. A single signed request with a farmer identifier and a consent (held by the Exchange Consent Manager, referenced by ID, or signed by the partner) causes the Composite to fan out DCI searches to the relevant registries, each receiving only its own consent token scoped to its data. The guide covers nine sequential steps: key generation, onboarding via Exchange Partner Management, use-case discovery, consent collection (CM-held or partner-signed), consent construction and signing, request envelope construction and signing, calling the use-case endpoint, reading the per-source response, and verifying the Composite's detached JWS signature. Rate limiting is per-use-case per-partner (enforced in Redis), and partial responses are allowed when optional sources fail.

## Key claims

- Partners call one endpoint (`POST /composite/v1/use-cases/<use_case>/query`) and never call registries or `/validate` themselves.
- The Composite checks the partner's use-case policy, then presents the consent to the Exchange Consent Manager, which issues **one signed consent token per registry** limited to `grant ∩ use-case scopes`.
- Each registry validates its own consent token at its **department Consent Manager**, which trusts the Exchange CM's tokens and applies a department-level ceiling for the Composite.
- The Composite stores nothing — it only routes, maps, and signs.
- Supported signing algorithms are EdDSA (Ed25519), ES256 (EC P-256), and RS256.
- Partners are stored in Partner Management as `PARTNER_<SENDER_ID>` (uppercased, hyphens to underscores); the Composite itself is `PARTNER_AGRI_COMPOSITE`.
- Partner-signed consents are only accepted when the use-case policy explicitly enables them (`partner_consent_not_accepted` otherwise).
- A consent `jti` must be unique per consent; re-sending the same `jti` returns the earlier decision; a different consent reusing a `jti` is denied as `replay`.
- The request `message_ts` and consent `issued_at` must be within ±300 seconds of server clocks.
- Use-case descriptions expose `consent_grants_needed` and per-registry `consent_scopes` (required and optional), and the partner must grant all required scopes for mandatory sources or the request fails.
- Mandatory source failures fail the entire request; optional source failures produce a per-source `denied` or `unavailable` status and null output fields.
- Rate limit for `loan-profile` is 60 requests/minute per partner; `429 rate_limited` is returned when exceeded; Redis-backed, with per-pod fallback if Redis is unreachable.
- The Composite publishes its public keys at `/.well-known/jwks.json`; partners must verify every response signature before using the data.
- Partners collect evidence of how each consent was obtained for audit and dispute purposes; misrepresenting consent is a compliance breach.

## Terminology introduced

- **Composite** — the single OAS Exchange service that partners call; it fans out to registries and signs responses; stores nothing.
- **Exchange** — the OAS component that partners deal with, comprising the Composite, Partner Management, and the Exchange Consent Manager.
- **Exchange Consent Manager (Exchange CM)** — the CM instance within the OAS Exchange; validates partner consents, issues per-registry consent tokens.
- **Department CM** — the Consent Manager at each registry's department; validates the Exchange CM's consent tokens and applies department-level ceilings.
- **Use-case policy** — per-partner, per-use-case record in Partner Management that grants the partner access to a named use case, specifying allowed subject ID types, signing algorithms, consent validity, and whether partner-signed consents are accepted.
- **Consent token** — a signed token issued by the Exchange CM for a single registry, limited to `grant ∩ use-case scopes`; passed by the Composite to that registry.
- **Data scope** — a named group of a registry's fields, `<controller>.<name>`; not a key in the response, but a filter applied by the registry before returning records.
- **Detached JWS** — a compact JWS with the payload removed (`<header>..<signature>`), used for both the partner's request envelope signature and the Composite's response signature.
- **Consent template** — a template in the Partner Consent Portal corresponding to a use case's purpose; staff use it to record farmer consents via the CM-held flow.
- **Partner Consent Portal** — UI for partner staff to record and manage CM-held farmer consents.
- **`loan-profile`** — the sample use case in the guide, reading the Farmer Registry and Crop Sown Registry (and optionally the Livestock Registry) for a loan decision.
- **`oneshot`** — the `fetch_type` value used in consent claims for OAS partner-signed consents.
- **`FAYDA_FAN`** — the national ID type used in the Ethiopia demo install example.

## Cross-references

- OpenAgriStack (OAS) — the platform this guide is part of.
- Composite — the partner-facing API service within the OAS Exchange.
- Exchange Consent Manager — the OAS Exchange's consent validation and token issuance service.
- Partner Management — the Exchange service that holds partner keys and use-case policies.
- Consent Manager (OpenG2P platform) — the shared consent service; the partner integration guide for consents is documented at `consent-management/partner-integration-guide.md` and referenced throughout.
- Farmer Registry — a DCI-compliant registry of farmer records; mandatory source in `loan-profile`.
- Crop Sown Registry — a DCI-compliant registry of crop season records; optional source in `loan-profile`.
- Livestock Registry — optional source in `loan-profile`.
- DCI (Data and Credential Interoperability) — the envelope and search protocol used for all registry calls.
- Partner Consent Portal — UI for recording CM-held farmer consents.
- [`scripts/test_install.py`](https://github.com/openg2p/open-agri-stack/blob/develop/scripts/test_install.py) in the `open-agri-stack` GitHub repo — a working Python reference implementation for `make_consent`, `build_query`, and `verify_response`.

## Notes for synthesis

- This guide explicitly defers to `consent-management/partner-integration-guide.md` for consent-object construction, signing mechanics, and CM reason codes — those two sources should be synthesised together for any entity page covering consent in the OAS context.
- The guide mentions "daily quotas are not built yet" with a roadmap link, flagging a known capability gap.
- The rate-limit fallback behaviour (per-pod counting when Redis is unreachable) is a non-obvious operational detail worth surfacing in an entity page for the Composite.
- The `PARTNER_<SENDER_ID>` naming convention (uppercase, hyphens to underscores) is shared with the platform-level Partner Management; synthesis should check whether the same convention applies in core G2P platform PM or only in OAS.
- The guide assumes the partner is onboarded only in the Exchange, never in individual departments — this architectural boundary is a key design decision worth carrying into a Composite entity page.
