---
title: 'Consent Management Design: Registry Integration (PEP Side)'
type: source
slug: source-gitbook-consent-management-design-registry-integration
sources:
  - gitbook/consent-management/design/registry-integration.md
related:
  - concept-consent-management
  - entity-farmer-registry
  - entity-g2p-bridge
  - entity-partner-management
tags:
  - consent-management
  - registry
  - pep
  - pdp
  - dci
  - partner-api
  - signature
  - field-enforcement
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 092bc6d2949a9417d9381ee338daa407f6390af470c3e414b2b0f537f75dd96e
source_urls:
  - >-
    https://docs.openg2p.org/latest/consent-management/design/registry-integration
---
## Origin

GitBook page at `gitbook/consent-management/design/registry-integration.md`, part of the Consent Management design section documenting how OpenG2P registries integrate with the Consent Manager as a Policy Enforcement Point.

## Summary

An OpenG2P Registry acts as the Policy Enforcement Point (PEP) in the consent architecture, while the Consent Manager (CM) is the Policy Decision Point (PDP). The registry integration point is the DCI search API (`POST /dci/registry/sync/search`), where a partner embeds a CM-issued consent object (compact JWS) inside the DCI `search_criteria.authorize.consent_jws` field alongside a separate DCI envelope signature. The registry verifies the envelope signature against partner keys from Partner Management, then forwards the consent JWS verbatim to CM `/validate`, which returns `effective_data_scopes` (consent scope intersected with partner policy). The registry enforces the decision by clamping every returned record to only the fields named in those effective scopes. Two independent feature flags (`signature_validation_enabled`, `consent_enforcement_enabled`) gate the two checks and default on in code but ship off in the Farmer Registry Helm chart so a fresh install works before CM and PM are wired.

## Key claims

- The registry is the PEP; the Consent Manager is the PDP — the registry never interprets consent, only enforces the CM decision.
- Two independent JWS signatures are carried per partner call: a DCI envelope signature (verified by the registry) and a consent object signature (verified by CM); both use partner keys served by Partner Management as the single trust root.
- The consent object is embedded as a compact JWS string at `message.search_request[i].search_criteria.authorize.consent_jws` inside the existing DCI `authorize` block.
- The registry forwards `consent_jws` verbatim to CM `POST /validate` with the partner's `sender_id`; no reshaping is needed because the JWS payload is self-contained.
- CM `/validate` returns `effective_data_scopes` = consent scope ∩ partner policy; the registry clamps each returned record to those field names (strict allow-list).
- Scope names must match the registry's outgoing-template output field names; deployers must maintain a shared scope ↔ field catalog.
- Both enforcement flags default **on** in code (safe PII posture) but ship **off** in the Farmer Registry Helm chart for easier bootstrapping before CM/PM are deployed.
- When a flag is off, the bypass is logged at WARNING level, stamped into the response header meta, and the response signature carries a `signature_validation_disabled` marker, so bypassed responses are never mistaken for authorised ones.
- Enforcement is fail-closed: a missing consent object, a non-permit decision, or an unreachable CM rejects the request.
- Partner keys are looked up under the reference `PARTNER_<sender_id>` (upper-cased, hyphens to underscores), a platform-standard convention shared by Partner Management, g2p-bridge, and openg2p-fastapi-partner-auth.
- The legacy Mosip Keymanager remains a selectable crypto backend (`crypto_backend: keymanager`) but is not the default; payload encryption is not yet in use.
- The Farmer Registry Helm chart maps the five configuration env vars through `global.*` Helm values.
- The AWE approval workflow governs only partner onboarding and policy widening — it is never in the path of a beneficiary's data-share consent or of `/validate`.

## Terminology introduced

- **PEP (Policy Enforcement Point)** — the registry; enforces the CM decision but never interprets consent itself.
- **PDP (Policy Decision Point)** — the Consent Manager; receives the consent JWS and partner policy, returns the effective permitted scopes.
- **DCI envelope signature** — a detached JWS over the whole `{header, message}` block; verified by the registry for transport authentication.
- **Consent object signature** — a compact JWS (self-contained payload) representing the CM-issued consent artefact; embedded in `search_criteria.authorize.consent_jws` and verified by CM.
- **effective_data_scopes** — the intersection of consent scope and partner policy returned by CM `/validate`; the definitive list of fields the registry may include in the response.
- **field clamp** — the registry's mechanism of stripping all record fields not present in `effective_data_scopes` before returning a DCI response.
- **scope ↔ field catalog** — a deployer-maintained mapping from CM policy scope names to registry output field names; required for field-level enforcement to function correctly.
- **`signature_validation_enabled`** — feature flag gating DCI envelope verification; off = accept any caller.
- **`consent_enforcement_enabled`** — feature flag gating CM `/validate` call and field clamp; off = return all fields.
- **`PARTNER_<sender_id>`** — the platform-standard key reference format (upper-cased sender_id, hyphens to underscores) used across Partner Management, g2p-bridge, and related components.

## Cross-references

- Consent Manager (the PDP that owns the `/validate` endpoint)
- Partner Management (serves partner public keys; single trust root for both envelope and consent JWS verification)
- Farmer Registry (the concrete registry example; ships the Helm chart with enforcement flags off by default)
- openg2p-fastapi-common (`build_crypto_helper`, `CryptoHelper.verify_jwt`)
- openg2p-fastapi-partner-auth (shares the `PARTNER_<sender_id>` key reference convention)
- g2p-bridge (shares the same key reference convention)
- Mosip Keymanager (legacy selectable crypto backend, not default)
- DCI search API / `POST /dci/registry/sync/search` (the concrete integration surface)
- Approval Workflow integration (AWE; governs partner onboarding/policy widening, explicitly NOT in the consent enforcement path)

## Notes for synthesis

- The page explicitly distinguishes the two JWS signatures and which component verifies each — this is a load-bearing architectural distinction worth capturing in any entity page for the Consent Manager or Registry.
- The fail-closed/fail-open posture is controlled per-check and is Helm-configurable; the "safe in code, off in chart" pattern is intentional for bootstrapping but could surprise operators who don't read the chart values carefully.
- The scope ↔ field catalog is a deployer responsibility with no automated enforcement described — a potential operational gap worth flagging in a concept or playbook page on consent-governed data sharing.
- The claim that `partner_id` is sent to CM for traceability only (not for verification) implies CM keys partner identity off the `aud` claim in the JWS — synthesis should verify this is consistent with the CM `/validate` endpoint description in other consent-management design pages.
- The note that payload encryption is not yet in use (Keymanager is selectable but non-default because "we are not encrypting payloads yet") signals an incomplete feature — worth flagging as a gap in any entity page on the registry partner API.
