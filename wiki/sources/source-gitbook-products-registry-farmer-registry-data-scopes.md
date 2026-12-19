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
  - consent
  - partner-management
  - registry
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 166df06d655b7ed1218b5cc5b285f0075cc5b04315e362ceee711330761e880f
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/farmer-registry/data-scopes
---
## Origin

GitBook page at `gitbook/products/registry/farmer-registry/data-scopes.md`, documenting the named data scopes shipped with the Farmer Registry and the rules governing their use.

## Summary

The Farmer Registry defines 15 named data scopes under the `farmer-registry` data controller; scope IDs follow the format `<data_controller>.<scope>` (e.g., `farmer-registry.land`). Auto-generation of one scope per section is disabled (`exclude_section_scopes: true`) so that scope IDs are permanent — some scopes reference a section mnemonic and track its fields dynamically, while others enumerate fields individually to lock down exactly what is released. The live catalogue is served by the partner API at `POST /partner/data_scopes` (signed) and `GET /partner/data_scopes` (unsigned, for Partner Management). Scope IDs must never be renamed or reused because consents and access policies reference them directly; narrowing a scope is safe, but widening does not apply retroactively to prior consents.

## Key claims

- Scope IDs follow the format `<data_controller>.<scope>`; the default data controller for the Farmer Registry is `farmer-registry` (configured via `global.consentDataController`).
- 15 named scopes are defined: `farmer_identifiers`, `personal_details`, `contact`, `location`, `main_crops`, `socio_economic_and_health`, `land`, `land_location`, `livestock`, `farm_inputs`, `memberships`, `household`, `household_location`, `household_members`, `poverty_score`.
- `exclude_section_scopes: true` disables auto-generated per-section scopes; all scope IDs are permanent named identifiers.
- Four scopes (`location`, `land`, `memberships`, `poverty_score`) reference their section via `section:<mnemonic>` and follow the section's fields; the rest enumerate fields individually.
- A renamed section mnemonic causes the catalogue to fail to load rather than silently retiring a scope.
- Fields that are never shared: record header (status, approvers, image), documents, ID authentication data, the farmer–household internal link, intake-only farm-input and livestock sections, and Household register copies of Farmer sections.
- Narrowing a scope is safe; widening a scope does not reach consents granted before the change.
- Changing the data controller prefix changes every scope ID and breaks all existing consents and policies that reference the old IDs.
- Scope definitions live in `farmer-extension/src/openg2p_registry_farmer_extension/meta_data/data-scopes/data_scopes.json` in the `farmer-registry` repository.

## Terminology introduced

- **Data scope** — a named group of fields that can be released to a partner under a consent or access policy; identified by a permanent scope ID.
- **Scope ID** — a structured identifier of the form `<data_controller>.<scope>` that is referenced in consents and partner access policies and must never be renamed or reused.
- **Consent Data Controller** (`global.consentDataController`) — the registry-variant name used as the data controller prefix for all scope IDs; defaults to `farmer-registry`.
- **`exclude_section_scopes: true`** — configuration flag that disables automatic per-section scope generation, requiring all scopes to be explicitly named.
- **`section:<mnemonic>`** — scope definition format that ties a scope's field set to a UI section by mnemonic; used for location, land, memberships, and poverty score scopes.
- **Fayda FAN** — an Ethiopian national farmer identification number included in the `farmer_identifiers` scope; indicates country-specific identity integration.

## Cross-references

- Farmer Registry — the module these scopes belong to and are served from.
- Partner Management — where consent data controllers and partner access policies referencing these scope IDs are configured.
- Registry (OpenG2P core registry module) — the general data-scopes design this farmer-specific implementation extends.
- Household register — a sub-register whose sections partially overlap Farmer Registry sections; its copies of Farmer sections are excluded from the released scopes.
- Farmer Disability register — referenced within the `socio_economic_and_health` scope (disability domain and severity fields).

## Notes for synthesis

- The reference to "Fayda FAN" in `farmer_identifiers` is Ethiopia-specific; entity synthesis for the Farmer Registry should flag that at least the identifier scope contains country-customised fields.
- The source mentions forms were rebuilt in a "1.2 merge" as the reason some scopes enumerate fields individually rather than referencing sections — no version number is given, so this is a versioning signal without a pinned version.
- The `section:<mnemonic>` coupling means that renaming a section in the UI is a breaking change to the scope catalogue; this is a fragility implementation guides should warn about.
- The source cross-references `../registry/design/data-scopes.md` for the general data-scopes mechanism; the farmer-specific page should be read alongside that design document for full context.
