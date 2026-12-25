---
title: 'Farmer Registry: Data Scopes'
type: source
slug: source-gitbook-products-registry-farmer-registry-data-scopes
sources:
  - gitbook/products/registry/farmer-registry/data-scopes.md
related: []
tags:
  - farmer-registry
  - data-scopes
  - partner-management
  - consent
  - access-policy
created: 2026-12-25T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: high
source_hash: 6aa5c2ac253909123e83d4734f8eab19605df15adb9500cdfeb69baf2de1d61b
source_urls:
  - 'https://docs.openg2p.org/products/registry/farmer-registry/data-scopes'
---
## Origin

GitBook documentation page at `gitbook/products/registry/farmer-registry/data-scopes.md`, part of the Farmer Registry product section of the OpenG2P documentation.

## Summary

This page documents the named data scopes shipped with the Farmer Registry — the groups of fields that can be released to a partner under a consent or access policy. Each scope ID follows the pattern `<consentDataController>.<scope>`, with `farmer-registry` as the default controller, so `land` becomes `farmer-registry.land`. The page enumerates all 15 defined scopes covering farmer identifiers, personal details, contact, location, crops, socio-economic and health data, land parcels and their locations, livestock, farm inputs, cooperative memberships, household details and locations, household members, and the household poverty score. It explains the design rationale for named-only scopes (avoiding silent retirement when section mnemonics change), explains how to retrieve the live catalogue via the partner API, points at the JSON definition file in the `farmer-registry` repository, and states the rules for safely changing scope definitions.

## Key claims

- Scope IDs take the form `<data controller>.<scope>`; the data controller defaults to `farmer-registry` (the registry's `global.consentDataController` value).
- There are 15 named scopes: `farmer_identifiers`, `personal_details`, `contact`, `location`, `main_crops`, `socio_economic_and_health`, `land`, `land_location`, `livestock`, `farm_inputs`, `memberships`, `household`, `household_location`, `household_members`, `poverty_score`.
- Default one-scope-per-section behaviour is disabled (`exclude_section_scopes: true`); all scopes are explicitly named to keep IDs permanent and stable.
- Scopes backed by a section mnemonic (`location`, `land`, `memberships`, `poverty_score`) follow that section's fields; a renamed section causes the catalogue to fail to load rather than silently retiring the scope.
- Scopes backed by individual field lists (`contact`, `main_crops`, farmer/parcel identifiers) were defined that way to preserve exact field membership across the 1.2 form rebuild.
- Fields never exposed by any scope include: record header (status, approvers, image), documents, ID authentication data, farmer–household internal link IDs, intake-only farm-input and livestock sections, and the Household register's copies of Farmer sections.
- The live scope catalogue (with each scope's fields) is served by the partner API: `POST /partner/data_scopes` (signed, for partners) and `GET /partner/data_scopes` (unsigned, for Partner Management).
- Scopes are defined in [`farmer-extension/src/openg2p_registry_farmer_extension/meta_data/data-scopes/data_scopes.json`](https://github.com/OpenG2P/farmer-registry/blob/develop/farmer-extension/src/openg2p_registry_farmer_extension/meta_data/data-scopes/data_scopes.json) in the `farmer-registry` repository.
- Renaming or reusing a scope ID is prohibited because consents and access policies reference IDs directly.
- Narrowing a scope is safe; widening does not retroactively apply to previously granted consents.
- Changing the `consentDataController` name changes every scope ID, breaking all existing consents and policies that reference the old IDs.

## Terminology introduced

- **Scope ID** — a stable identifier of the form `<data controller>.<scope>` that names a group of releasable fields; must never be renamed or reused.
- **Consent Data Controller** (`global.consentDataController`) — registry-level config value used as the namespace prefix for all scope IDs; defaults to `farmer-registry`.
- **Named scopes** — explicitly enumerated scopes, as opposed to the auto-generated one-scope-per-section default (`exclude_section_scopes: true` disables the default).
- **Data controller** (in Partner Management) — the scope-ID prefix; maps to the registry's `global.consentDataController`.
- **Live catalogue** — the set of scopes with their current field lists as served by the partner API at runtime; may differ from the shipped default if an install has been customised.

## Cross-references

- Registry data scopes design page (`registry/design/data-scopes.md`) — canonical format and "who can read the scope list" rules.
- Partner Management — where consent and access policies naming these scopes are configured.
- Farmer Registry repository (`github.com/OpenG2P/farmer-registry`) — source of the [`data_scopes.json`](https://github.com/OpenG2P/farmer-registry/blob/develop/farmer-extension/src/openg2p_registry_farmer_extension/meta_data/data-scopes/data_scopes.json) definition file.
- Partner API — `POST /partner/data_scopes` and `GET /partner/data_scopes` endpoints serving the live catalogue.
- Farmer Disability register — provides disability domain and severity fields included in `socio_economic_and_health` scope.
- Fayda FAN — national ID field included in `farmer_identifiers` scope.

## Notes for synthesis

- The page states that `location`, `land`, `memberships`, and `poverty_score` scopes are defined via section mnemonics, while the rest enumerate fields individually — this split is worth capturing in any entity page on the Farmer Registry data model, as it has maintenance implications.
- The prohibition on renaming/reusing scope IDs and the asymmetry between narrowing (safe) and widening (not retroactive) are business rules that should be surfaced in any concept page on consent or data scopes.
- The 1.2 merge reference ("the forms were rebuilt in the 1.2 merge") implies a significant schema migration; synthesis passes covering the Farmer Registry entity should note this as a historical inflection point but cannot say more without a source for the 1.2 migration itself.
- The `GET /partner/data_scopes` unsigned endpoint serving Partner Management is a notable exception to the signed-request pattern mentioned for `POST /partner/data_scopes` — worth flagging in any entity page on the partner API surface.

## Links in the source

- [farmer-registry](https://github.com/openg2p/farmer-registry)
