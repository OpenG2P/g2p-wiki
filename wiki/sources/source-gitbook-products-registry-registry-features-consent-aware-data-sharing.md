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
  - pep
  - pdp
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: db02009dc2d58e0c8f3170246cf58a508a63aebcd6861360d43c7ba265e77aff
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/features/consent-aware-data-sharing
---
## Origin

GitBook page at `gitbook/products/registry/registry/features/consent-aware-data-sharing.md`, documenting the registry's role as a Policy Enforcement Point in consent-aware data sharing with external partners.

## Summary

The Registry implements consent-aware data sharing by acting as a Policy Enforcement Point (PEP), delegating all consent decisions to an external Consent Manager (CM) microservice that serves as the Policy Decision Point (PDP); consent logic is deliberately not embedded in the registry. When a partner calls the registry's DCI search API, they embed a JWS-signed consent object in the DCI `authorize` block, or the registry asks the CM to locate existing consent for that partner and subject. The registry verifies the DCI envelope signature against partner public keys from Partner Management (never stored locally), forwards the consent to CM's `/validate` endpoint naming itself as data controller, and filters returned records to only the fields within the effective data scopes (grant ∩ access policy). Two independent Helm switches — `global.partnerSignatureValidationEnabled` and `global.consentEnforcementEnabled` — govern enforcement, both defaulting to enabled (fail-closed); when bypassed, the bypass is stamped into the DCI response header `meta` so it can never be mistaken for an authorised response. The registry retains no consent artefacts, partner keys, or audit evidence.

## Key claims

- The registry is the PEP; the Consent Manager is the PDP; the registry never interprets consent semantics, holds partner signing keys, or evaluates consent policy.
- Consent travels with the request as a compact JWS signed by the partner, embedded in `message.search_request[i].search_criteria.authorize.consent_jws`.
- If a partner omits the consent JWS, the registry requests the CM to locate existing consent for that partner and searched subject.
- Partner public keys are fetched from Partner Management (keyed as `PARTNER_<sender_id>`) and cached in-process; the registry stores no keys.
- The registry forwards the consent JWS verbatim to the CM `/validate` endpoint, naming itself as the data controller (`global.consentDataController`).
- The CM returns a decision, the effective data scopes (grant ∩ scope policy), and the consent's subject.
- The registry enforces a subject check: the consent's subject must match the person searched; in entity registers every returned record's ID must equal it; in activity registers the subject must equal or be linked to it.
- Records are filtered to only the fields belonging to the effective data scopes; a narrower consent or policy can only remove fields, never add them.
- The CM issues a signed consent receipt for audit and non-repudiation; the registry keeps none of it.
- Two independent switches, both defaulting on: `global.partnerSignatureValidationEnabled` (verify DCI envelope signature) and `global.consentEnforcementEnabled` (call CM and filter records).
- When either switch is OFF, the bypass is logged and stamped into the DCI response header `meta`, ensuring a bypassed response is distinguishable.
- A composite service or aggregator calling on behalf of a partner signs the request with its own key, forwards the partner's consent unchanged, and names the partner in `header.meta.on_behalf_of`.
- Subject ID type mapping is configurable via `global.consentSubjectIdTypes` when the identifier type used in a search differs from that in the consent.

## Terminology introduced

- **Policy Enforcement Point (PEP)** — the registry's role: enforces the CM's decision but does not evaluate consent policy itself.
- **Policy Decision Point (PDP)** — the Consent Manager's role: receives the consent JWS, evaluates it against the partner's access policy, and returns a permit/deny decision plus effective scopes.
- **consent JWS** — a compact JSON Web Signature representing the consent object; signed by the partner with their own key and embedded in the DCI `authorize` block.
- **effective data scopes** — the intersection of the partner's consent grant and the partner's access policy (held in Partner Management); determines which registry fields are returned.
- **data controller** — the registry's identity as presented to the CM, configured as `global.consentDataController`; must match the data controller used in partner scope policies.
- **fail-closed** — the default enforcement posture: any non-permit CM decision, subject mismatch, or missing consent rejects the request outright.
- **consent receipt** — a signed artefact issued by the CM after a successful authorisation, providing audit and non-repudiation evidence; never retained by the registry.

## Cross-references

- Consent Manager microservice — the external PDP that evaluates consent; its registry-integration page holds the authoritative contract for the full flow.
- Partner Management — holds partner public keys and per-partner scope/access policies; queried by both the registry (for signature verification) and the CM (for policy evaluation).
- DCI search API — the registry endpoint through which partners submit consent-carrying search requests.
- Registry integration (PEP side) — the full flow specification, located in the consent-management design docs; described as the canonical reference for the request flow, consent format, signatures, and configuration.
- Activity Register — has distinct consent-subject-linking rules when the register's records belong to a person indirectly (e.g. crops linked to a farmer).
- Data Scopes — the registry's field-grouping mechanism that the CM's effective scopes reference when filtering records.

## Notes for synthesis

- This page explicitly defers to `consent-management/design/registry-integration.md` for the authoritative contract; the registry entity page should point there rather than duplicate the flow here.
- The configuration key `REGISTRY_PARTNER_API_DCI_CONSENT_SUBJECT_FIELDS` governs which columns identify the owner in a non-person-entity register; this is part of the registry's configuration surface worth noting in the entity page.
- Activity register consent-subject linking rules differ from entity register rules; the activity-register feature page (referenced but not reproduced here) holds the specifics — synthesis should cross-reference both.
