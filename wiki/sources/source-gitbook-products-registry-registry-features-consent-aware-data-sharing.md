---
title: Consent-Aware Data Sharing (Registry Feature)
type: source
slug: source-gitbook-products-registry-registry-features-consent-aware-data-sharing
sources:
  - gitbook/products/registry/registry/features/consent-aware-data-sharing.md
related: []
tags:
  - registry
  - consent
  - data-sharing
  - dci
  - partner-api
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: high
source_hash: 56b8658ba8122347a3d825a28f72174de0d960444038c0105b12231b09dbe8f8
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/features/consent-aware-data-sharing
---
## Origin

GitBook page at `gitbook/products/registry/registry/features/consent-aware-data-sharing.md`, describing how the OpenG2P Registry implements consent-aware data sharing via a split PEP/PDP architecture.

## Summary

The Registry acts as a Policy Enforcement Point (PEP) for data-sharing decisions but never evaluates consent policy itself — that responsibility belongs entirely to the Consent Manager (CM) microservice, which is the Policy Decision Point (PDP). A partner calling the registry's DCI search API embeds a signed consent object (JWS) in the request; the registry verifies the caller's DCI envelope signature against keys fetched from Partner Management, then forwards the consent JWS to the CM's `/validate` endpoint. The CM returns an authorization decision plus effective data scopes (the intersection of consent scope and policy), and the registry clamps every returned record to those scopes. The design is fail-closed: any non-permit decision rejects the request. Enforcement is governed by two independent opt-in switches (verify partner signature; enforce consent), both off by default to preserve existing behaviour.

## Key claims

- The Registry is the PEP; the Consent Manager is the PDP — consent semantics are never interpreted by the registry.
- Consent travels with the request: a partner embeds a compact JWS in `search_request[i].search_criteria.authorize.consent_jws` of the DCI envelope.
- The registry verifies the DCI envelope signature against the partner's public key fetched from Partner Management (looked up as `PARTNER_<sender_id>`, cached in-process); the registry stores no partner keys.
- The registry forwards the consent JWS verbatim to the CM's `/validate` endpoint; it does not re-verify signatures or interpret policy.
- The CM returns a decision and effective scopes (consent scope ∩ policy); the registry clamps returned fields to those scopes — a narrower scope can only remove fields, never add them.
- Non-permit decisions are fail-closed: the request is rejected.
- CM records the consent artefact and issues a signed consent receipt for audit/non-repudiation; the registry retains none of this.
- Two independent switches control enforcement: **Verify Partner Signature** and **Enforce Consent**; both default off, making the feature opt-in per deployment.
- When a switch is OFF, the bypass is logged and stamped into the DCI response `meta` header so bypassed responses are distinguishable from authorised ones.
- The full contract (consent object format, signatures, key handling, configuration, request flow) is specified on the Consent Manager side, not here.

## Terminology introduced

- **PEP (Policy Enforcement Point)** — the role the Registry plays: enforces the decision but does not make it.
- **PDP (Policy Decision Point)** — the role the Consent Manager plays: evaluates consent policy and returns the decision.
- **Consent JWS** — a compact JWS signed with the partner's own key, embedded in the DCI `authorize` block and forwarded verbatim to the CM.
- **Effective data scopes** — the intersection of the partner's consent scope and the deployment's data-share policy, returned by the CM; fields not in scope are stripped from results.
- **Fail-closed** — any non-permit decision from CM causes the request to be rejected outright.
- **Verify Partner Signature** — opt-in switch that enables DCI envelope signature verification against Partner Management keys.
- **Enforce Consent** — opt-in switch that enables CM delegation and field clamping.

## Cross-references

- Consent Manager microservice (the PDP, `/validate` endpoint, consent artefact and receipt)
- Partner Management service (source of partner public keys, `PARTNER_<sender_id>` lookup)
- Registry partner-api (the component that performs verification and enforcement)
- DCI search API (the registry surface where consent-aware data sharing applies)
- Registry integration design page on the Consent Manager side (full contract: consent format, signatures, key handling, configuration, Helm values)
- Partner integration guide (partner onboarding, key registration, obtaining consent, signing requests)

## Notes for synthesis

- This page deliberately describes only the registry side; the full contract lives in the Consent Manager's registry-integration design doc (`gitbook/consent-management/design/registry-integration.md`). Entity synthesis for the registry should cross-link there rather than duplicating the protocol details.
- The two-switch opt-in design is architecturally significant: deployments can enable signature verification without enabling full consent enforcement (or vice versa), and existing integrations are unaffected until explicitly opted in.
- The bypass-logging behaviour (stamping the `meta` header when a switch is off) is a non-obvious auditability guarantee worth surfacing in the entity page.
- No contradiction with other known sources, but the CM side should be ingested to produce a complete picture of the end-to-end flow.
