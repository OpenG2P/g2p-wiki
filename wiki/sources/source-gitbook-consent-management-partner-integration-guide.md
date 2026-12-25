---
title: Partner Integration Guide — Consent Management
type: source
slug: source-gitbook-consent-management-partner-integration-guide
sources:
  - gitbook/consent-management/partner-integration-guide.md
related: []
tags:
  - consent-management
  - partner-integration
  - data-sharing
  - access-policy
  - signing
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 7919c5ec17a42620ff36cfe22d875438f907e4921ff009b4900f0dd3ac6caab1
source_urls:
  - https://docs.openg2p.org/platform/platform-services/consent-management/partner-integration-guide
---
## Origin

GitBook page at `gitbook/consent-management/partner-integration-guide.md` — the end-to-end integration guide for a partner (data consumer) onboarding with OpenG2P's Consent Management system.

## Summary

This guide walks a partner through every step needed to fetch beneficiary data from an OpenG2P registry under consent control. The core architectural principle is that the partner calls the **registry** (the enforcement point), never the Consent Manager directly — the registry asks the CM for a consent decision and returns only the fields the consent and access policy together permit. Partners can either rely on consent the CM holds (the default) or sign their own consent objects (requires explicit policy permission). The guide covers key generation (Ed25519/ES256/RS256), onboarding in Partner Management (PM), requesting an access policy per registry, constructing and signing JWS consent objects, calling the registry's data API, interpreting denial reason codes, managing consent receipts and revocation, and rotating signing keys.

## Key claims

- The partner **never calls the Consent Manager** for data; the registry is the data-fetch endpoint and the enforcement point (PEP), while the CM is the policy decision point (PDP).
- Two consent-holding modes exist: (1) CM holds the consent — partner sends no consent in the request, the CM finds it by subject identifier; (2) partner signs its own consent JWS — only permitted when the access policy explicitly enables "May present its own signed consents" (off by default).
- Access policy is the **ceiling**: the partner receives `consent scope ∩ policy` — a consent can never exceed what the policy allows.
- Each registry requires a **separate access policy** in Partner Management; a single consent object may hold multiple `grants` (one per registry) so one beneficiary consent covers multiple registries.
- Consent objects are signed as **compact JWS (RFC 7515)** using no custom canonicalisation — standard JWT/JWS libraries are sufficient.
- The `kid` in the JWS header must match a key registered in PM; the CM re-fetches PM keys on encountering an unknown `kid`.
- Supported signing algorithms are EdDSA (Ed25519, recommended), ES256 (EC P-256), and RS256 (RSA).
- Data scopes are the registry's own scope IDs in the form `<data_controller>.<name>`; a scope is a named group of registry fields, not a field of an output format such as DCI.
- For a composite service or Exchange, the partner receives use-case grants (not registry scopes directly); the Exchange CM issues per-registry consent tokens, and the composite signs each registry call, naming the partner in `header.meta.on_behalf_of`.
- Revocation is per `consent_id`; every fetch is re-checked, so a revoked or expired consent is refused on the next call.
- Fourteen defined `reason_code` values cover all denial scenarios from `unknown_partner` through `malformed_object`.

## Terminology introduced

- **Partner** — a system (data consumer) that fetches beneficiary data from an OpenG2P registry under consent control.
- **Access policy** — the PM record per partner-per-registry that defines the ceiling of data scopes, purposes, validity, fetch type, signing algorithms, and whether the partner may present its own signed consents.
- **Data scopes** — named groups of registry fields, identified by `<data_controller>.<name>` (e.g. `farmer-registry.land`), from a registry's scope catalogue.
- **Consent object** — the JSON claims structure representing one consent grant, signed as a compact JWS when the partner holds it.
- **`grants` array** — multi-registry form of a consent object: one `{ data_controller, data_scopes }` entry per registry, superseding the flat `data_controller` + `data_scopes` top-level fields.
- **Consent receipt** — a signed artefact issued per validated consent (per registry for partner-signed consents), verifiable against the CM's `/.well-known/jwks.json`.
- **Partner Consent Portal** — the CM UI through which partner staff raise consent requests that beneficiaries approve.
- **Exchange CM / composite service** — a higher-level service that fans requests to multiple registries and issues per-registry consent tokens; partners request use-case grants rather than registry-level scopes at an Exchange.
- **Caller-terms mode** — an Exchange-specific verification mode where the composite declares the use-case purpose and scopes to the Exchange CM.
- **`kid`** — key identifier placed in the JWS protected header, used by the CM to retrieve the partner's public key from PM.

## Cross-references

- Consent Manager (the PDP that makes allow/deny decisions)
- Partner Management (PM) (holds partner keys, access policies; enforces partner activation)
- Registry (the data controller and enforcement point; calls `POST /consent/v1/validate` internally)
- Verification API (`/consent/v1/validate` — called by the registry, not the partner)
- Partner Management integration design (key-caching and policy-read flow)
- Security and trust design (consent object and receipt detail)
- Data model design (consent artefact structure)
- DCI (Digital Convergence Initiative) envelope format (registry search protocol)
- Exchange / composite service architecture

## Notes for synthesis

- The guide explicitly positions the registry as the enforcement point, not the CM — this is a non-obvious split that the entity pages for both the registry and the Consent Manager should capture.
- The dual consent-holding modes (CM-held vs partner-signed) have meaningfully different operational paths; entity pages should reflect that the partner-signed path requires explicit policy enablement.
- The `grants` array vs flat `data_controller`/`data_scopes` backward-compat note is a schema versioning detail worth flagging in the data model source page.
- The Exchange / composite service path introduces a materially different policy model (use-case grants vs registry scopes) that warrants its own entity or comparison page once Exchange source material is ingested.
- The reason code table is authoritative and should be surfaced in any entity page covering the Consent Manager's verification surface.
