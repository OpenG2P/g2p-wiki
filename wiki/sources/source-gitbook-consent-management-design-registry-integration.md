---
title: 'Consent Management Design: Registry Integration (PEP Side)'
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
  - partner-api
  - field-enforcement
  - data-scopes
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: f2781c84f533edd512ab7a30bb14097b88d47969d2c51e4d549152955fc3acd6
source_urls:
  - https://docs.openg2p.org/platform/platform-services/consent-management/design/registry-integration
---
## Origin

GitBook page at `gitbook/consent-management/design/registry-integration.md`, part of the OpenG2P Consent Management design documentation covering the registry's role as a Policy Enforcement Point (PEP).

## Summary

This source describes how an OpenG2P registry (e.g. Farmer Registry) integrates with the Consent Manager (CM) as a PEP calling the CM as PDP. The integration point is the DCI partner search endpoint (`POST /dci/registry/sync/search`), which carries up to two JWS signatures: a DCI envelope signature verified by the registry against Partner Management keys, and an optional consent object (compact JWS) embedded in `search_criteria.authorize.consent_jws` and verified by the CM. When no consent is embedded and the search is a single-identifier (`idtype-value`) lookup, the registry asks CM to find the consent by subject. After CM returns a permit with `effective_data_scopes`, the registry filters every returned record to the intersection of the consent grant and the partner's scope policy, and verifies that each returned record belongs to the consent's subject. The data-scope catalogue (scope → field mapping) is owned entirely by the registry; the CM treats scope IDs as opaque strings and only does set-math authorisation. Two independent kill-switches (`signature_validation_enabled`, `consent_enforcement_enabled`) allow testing bypasses, both of which are logged and stamped into response headers so a bypassed response is never mistaken for an authorised one.

## Key claims

- The registry acts as the PEP; the CM acts as the PDP. The registry never interprets consent — it forwards it verbatim and enforces the CM's decision.
- A partner call carries up to two independent JWS signatures: (1) a detached JWS over the DCI `{header, message}` envelope, verified by the registry; (2) a compact JWS consent object in `authorize.consent_jws`, verified by the CM. Both use PM-registered public keys as the single trust root.
- Partner public keys are served by Partner Management and looked up under the key alias `PARTNER_<sender_id>` (upper-cased, hyphens to underscores).
- When a search item contains no `consent_jws` and is an `idtype-value` search, the registry requests consent-by-lookup from CM using `partner_id`, `data_controller`, and `request_context.subject_id`. Any other search without an embedded consent (e.g. a predicate search) is refused with `missing_consent`.
- CM `/validate` returns `effective_data_scopes` = `consent grant ∩ partner policy for this registry`. The registry filters every record to those scopes' fields before returning them.
- Subject enforcement requires that every returned record's identifying field(s) match the consent's `subject_id`. Entity registers use `foundational_id` or `functional_record_id` by default; activity registers check the searched subject matches the consent subject via the register's own linkage fields. A mismatch fails the whole request (fail-closed, `SEARCH_CRITERIA_INVALID`).
- The data-scope catalogue (scope vocabulary, scope-to-field mapping, versioning) is owned by the registry, not the CM. CM operates on opaque scope ID strings only.
- The registry's `data_controller` config value (`consent_data_controller` / chart `global.consentDataController`) must match the `data_controller` used in partner consents and Partner Management scope policies; a mismatch causes `controller_not_granted` denials.
- A consent can cover multiple registries with one grant each; the registry extracts only the grant whose `data_controller` matches its own configured value.
- An aggregator or composite service can call registries on a partner's behalf by embedding Exchange-issued per-registry consent tokens and setting `header.meta.on_behalf_of` to name the originating partner.
- The scope catalogue is published at `POST /partner/data_scopes` (signed, for partners), `GET /partner/data_scopes` (unsigned, read by Partner Management), and `GET /data_scopes` (staff API). Partner Management reads this endpoint to populate allowed-scope lists for policies.
- Both kill-switches default to on (enforcement enabled). When disabled, the bypass is logged at WARNING level and stamped into the DCI response headers and the response signature marker.
- Field scope resolution is pinned to the consent's issue time: fields added to a scope after consent issuance are not retroactively included.
- `dci_expression_allowed_fields` separately bounds which fields a partner may use as search predicates (independent of data-scope filtering on results).

## Terminology introduced

- **PEP (Policy Enforcement Point)** — the registry; enforces the CM's access decision by filtering records and checking subject identity.
- **PDP (Policy Decision Point)** — the Consent Manager; evaluates consent validity, applies partner policy, and returns `effective_data_scopes`.
- **consent_jws** — a compact JWS string embedding the CM consent object in the DCI `search_criteria.authorize` block; self-contained signed bytes travel in the payload segment.
- **data_controller** — the registry's controller ID in CM (`consent_data_controller`); scopes a consent grant and a partner's scope policy to a specific registry. Format: `<registry-variant>`, e.g. `farmer-registry`.
- **consent by lookup** — when no `consent_jws` is present in an `idtype-value` search, the registry asks CM to find the active consent for the searched subject on behalf of the partner.
- **effective_data_scopes** — the intersection of the consent's data scopes and the partner's allowed data scopes policy for this registry, computed by CM and returned to the registry.
- **data scope catalogue** — the registry-owned mapping of scope IDs to field sets, versioned and published via the registry's partner API.
- **Exchange consent tokens** — per-registry consent tokens issued by an Exchange CM to an aggregator, allowing it to present one partner's consent to multiple registries.
- **on_behalf_of** — `header.meta.on_behalf_of` field set by an aggregator to identify the originating partner when fanning out a request.
- **subject enforcement** — the registry-side check that every record returned matches the consent's `subject_id`; fail-closed on mismatch.
- **signature_validation_enabled** / **consent_enforcement_enabled** — two independent kill-switches (both default on); disabling either is logged and stamped into the response.
- **PARTNER_<sender_id>** — platform key-alias convention: partner ID upper-cased with hyphens replaced by underscores, used to look up PM-registered public keys.

## Cross-references

- Consent Manager (CM) — the PDP called by registries for consent validation
- Partner Management (PM) — provides partner public keys and hosts partner scope policies
- Farmer Registry — primary example registry (entity register, `data_controller: farmer-registry`)
- Crop Sown Registry — example activity register
- Livestock Registry — example entity register whose records belong to an owner rather than being a person directly
- DCI sync/search protocol — the outer envelope format (`POST /dci/registry/sync/search`)
- Exchange CM — issues per-registry consent tokens to aggregators
- openg2p-fastapi-common / `build_crypto_helper` — shared crypto helper used by registries for envelope verification
- Data Scopes design page — canonical definition of scope vocabulary, scope-to-field mapping, and versioning rules
- Partner Management integration doc — covers partner onboarding, staff approval, and key management (explicitly not in the consent validation path)
- Registry partner API — the surface where the PEP integration lives

## Notes for synthesis

- The source is explicit that staff approval in Partner Management (partner onboarding) is never in the path of a beneficiary's data-share consent or the CM `/validate` call; synthesis of entity pages should not conflate the two approval workflows.
- The `data_controller` misconfiguration warning is load-bearing: entity pages for individual registries should note that `global.consentDataController` must stay in sync with partner consent and Partner Management policy records.
- Subject enforcement differs meaningfully between entity registers (record-level ID check) and activity registers (searched-subject linkage check with no-records-is-not-a-refusal semantics); a concept page on consent subject enforcement should capture this distinction.
- The kill-switch stamping behaviour (response header + signature marker) is a notable security property worth carrying into an entity page on the registry partner API or the CM.
- Field scope resolution being pinned to consent issue time (not current field set) is a subtle versioning rule that synthesis of data-scope concept pages should capture.
- The source references `Exchange consent tokens` and links to a sibling doc (`exchange-consent-tokens.md`) not yet confirmed as ingested; this is a gap worth flagging.
