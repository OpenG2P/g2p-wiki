---
title: Registry Integration (the PEP side) — Consent Management Design
type: source
slug: source-gitbook-consent-management-design-registry-integration
sources:
  - gitbook/consent-management/design/registry-integration.md
related: []
tags:
  - consent-management
  - registry
  - pep
  - pdp
  - dci
  - partner-management
  - data-sharing
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: 43c1c6bb457d65399dee3fd371fa12a6cb41edf0bbe9185006e0b6f2874dcb22
source_urls:
  - >-
    https://docs.openg2p.org/latest/consent-management/design/registry-integration
---
## Origin

GitBook page at `gitbook/consent-management/design/registry-integration.md`, describing how an OpenG2P registry acts as the Policy Enforcement Point (PEP) when integrating with the Consent Manager (CM) as the Policy Decision Point (PDP).

## Summary

An OpenG2P registry (e.g. Farmer Registry) never interprets consent itself — it forwards the partner-embedded consent object to the Consent Manager's `/validate` endpoint and enforces the decision returned. The integration point is the DCI search API (`POST /dci/registry/sync/search`). Each inbound call carries two independent JWS signatures: a DCI envelope signature verified by the registry against Partner Management (PM) keys, and a consent object signature (compact JWS at `search_criteria.authorize.consent_jws`) verified by CM. CM returns `effective_data_scopes` (consent scope ∩ partner policy), and the registry clamps every returned record to those scopes as a strict allow-list. A scope-catalog design is documented but not yet implemented; the catalog is to be owned by the registry, not CM. Two independent kill-switches (`signature_validation_enabled`, `consent_enforcement_enabled`) default on in code and off in the Farmer Registry Helm chart to allow fresh installs before CM/PM are wired; any bypass is logged, header-stamped, and marked in the response signature.

## Key claims

- The registry is the PEP; the Consent Manager is the PDP. The registry never interprets consent — it delegates that entirely to CM `/validate`.
- Every partner call carries two JWS signatures: (1) a detached JWS over the DCI `{header, message}` (envelope, verified by the registry via PM keys) and (2) a compact JWS consent object embedded at `search_criteria.authorize.consent_jws` (verified by CM).
- Both signatures use the same trust root: partner public keys served by Partner Management, looked up under the `PARTNER_<sender_id>` reference convention (upper-cased, `-`→`_`) shared by PM, g2p-bridge, and openg2p-fastapi-partner-auth.
- The registry forwards `consent_jws` verbatim to CM `/validate` with `{ "consent_jws": "...", "partner_id": "<sender_id>" }`; `partner_id` is for traceability only since CM keys the partner off the `aud` claim inside the JWS.
- CM returns `effective_data_scopes` = consent scope ∩ partner policy. The registry clamps every returned record's top-level fields to that allow-list — narrower consent/policy can only remove fields, never add them.
- The data-scope catalog (scope ↔ field mapping) is owned by the registry (PEP), not CM; CM does only opaque set-math. Adding or renaming a registry field must never require a CM code change.
- Recommended scope-granularity: field-level (scope name = field name, identity mapping, no mapping table), with bundles as a later option.
- The scope catalog design is agreed but **not yet implemented** — today `data_scopes` are opaque strings and the clamp is structural only. Implementation requires a discovery endpoint, a scope→field config/data store, and extension of `dci_expression_allowed_fields`.
- `signature_validation_enabled` and `consent_enforcement_enabled` are independent boolean flags. Both default on in code; the Farmer Registry chart ships them off. Any bypass is `WARNING`-logged, stamped in response headers, and marked in the response signature so a bypassed response is never mistaken for an authorised one. Enforcement is fail-closed otherwise.
- The AWE approval workflow gates only partner onboarding and policy widening; it is never in the path of a beneficiary's data-share consent or of CM `/validate`.

## Terminology introduced

- **PEP (Policy Enforcement Point)** — the registry; enforces the consent decision but does not make it.
- **PDP (Policy Decision Point)** — the Consent Manager; evaluates consent and policy, returns the decision.
- **DCI envelope signature** — detached JWS over `{header, message}`, verified by the registry for transport auth.
- **Consent object signature** — compact JWS embedded at `search_criteria.authorize.consent_jws`, verified by CM for authorisation.
- **`effective_data_scopes`** — the intersection of consent scope and partner policy, returned by CM `/validate`; the registry's allow-list for field clamping.
- **`_clamp_record_fields`** — the registry function that strips returned record fields to the effective scopes.
- **`PARTNER_<sender_id>`** — platform-standard key reference for partner public keys in PM (upper-cased, `-`→`_`).
- **`signature_validation_enabled`** / **`consent_enforcement_enabled`** — independent kill-switch env vars; both default on in code, off in the Farmer Registry Helm chart.
- **Scope catalog** — the registry-owned mapping between scope-name strings and the data fields they represent; design agreed, not yet built.

## Cross-references

- Consent Manager (CM) — the PDP; hosts the `/validate` endpoint.
- Partner Management (PM) — single trust root serving partner public keys.
- Farmer Registry — the concrete registry implementing this PEP pattern.
- Registry partner-api — the DCI search API (`POST /dci/registry/sync/search`) where the integration lives.
- openg2p-fastapi-common — provides `build_crypto_helper` and `CryptoHelper.verify_jwt` used for envelope verification.
- openg2p-fastapi-partner-auth — shares the `PARTNER_<sender_id>` key reference convention.
- g2p-bridge — also uses the same `PARTNER_<sender_id>` convention.
- AWE (Approval Workflow Engine) — governs partner onboarding and policy widening; explicitly not in the consent/validate path.
- DCI sync-search protocol — defines the `search_criteria.authorize` block where `consent_jws` is embedded.
- MinIO — mentioned as the storage for DCI outgoing templates, which could serve as the basis for the scope catalog.

## Notes for synthesis

- The data-scope catalog section is explicitly flagged as **design agreed, not yet implemented**. Any entity or playbook pages for the Farmer Registry or Consent Manager should note this gap; the clamp today is structural only with opaque scope strings.
- The two kill-switch defaults (on in code, off in Helm chart) create a production-vs-fresh-install split that could confuse operators. Worth calling out explicitly in entity pages for the Farmer Registry and CM.
- The page states that partner keys are fetched from PM using `PARTNER_<sender_id>` — this is a platform-wide naming convention that should be captured in a shared concept or comparison page covering partner authentication across modules.
- The legacy Mosip Keymanager backend is mentioned as still selectable (`crypto_backend: keymanager`) but not the default; synthesis passes for IAM/crypto should note its deprecated-but-selectable status.
- The note that "farmer consent is never a government approval" and the explicit separation of AWE from the `/validate` path is a non-obvious design decision worth surfacing in concept pages for consent and approval workflows.
