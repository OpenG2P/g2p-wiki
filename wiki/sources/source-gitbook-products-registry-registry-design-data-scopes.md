---
title: 'Registry Design: Data Scopes'
type: source
slug: source-gitbook-products-registry-registry-design-data-scopes
sources:
  - gitbook/products/registry/registry/design/data-scopes.md
related: []
tags:
  - registry
  - consent
  - data-scopes
  - partner-api
  - access-control
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 5f2bf3abee49ccb6787ec04a2cfe34a87a594a538abc1b8ef3a615e8d3ba24b5
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/data-scopes
---
## Origin

GitBook page at `gitbook/products/registry/registry/design/data-scopes.md` in the OpenG2P documentation repository.

## Summary

A data scope is a named group of a registry's own internal fields — not tied to any output format such as DCI — used to express what data a partner may receive under a consent or access policy. The registry maintains a versioned scope catalogue that maps scope IDs to concrete field lists; every record is filtered to the consented scopes before being rendered. Scopes are permanent identifiers whose label, description, and field set may change across immutable versions, with strict rules ensuring that field additions are never retroactive (narrowing is safe; widening only takes effect for consents granted after the new version). Enforcement computes `consent ∩ policy` using the scope version in effect at the time the consent was issued. Staff portal access to registry data bypasses scopes entirely and is governed by IAM roles instead.

## Key claims

- A scope ID has the form `<consent_data_controller>.<name>` (e.g. `farmer-registry.land`) and is permanent — never renamed or reused.
- Without an extension catalogue, the registry auto-generates one scope per register section covering all fields that section displays.
- An extension can ship `*.json` catalogue files under `<extension package>/meta_data/data_scopes/` to relabel section scopes, exclude them, add finer-grained scopes, and declare field renames.
- The catalogue is validated at publish time; an unknown register, field, or section rejects the whole catalogue and the previous catalogue stays in force.
- Scope versions are immutable (the database rejects updates or deletes); a retired scope retains all its versions and existing consents continue to honour the last version until expiry.
- Enforcement for a partner API request intersects the consent's granted scopes with the partner's PM scope policy and further intersects the allowed fields with the scope version in effect at the consent's issue time (`iat`).
- A field added after consent was issued never reaches that consent (widening is not retroactive); a field removed since is gone for all consents (backdating cannot widen).
- Bulk aggregate searches without a per-person consent are governed by operator-configured partner–scope mappings (`dci_bulk_aggregate_partners`).
- The scope catalogue is readable by partners (signed POST) and by Partner Management (unsigned GET); the unsigned GET is always served with no switch.
- Versions up to Registry Platform `1.3.0-rc.894` had an `Allow Unsigned Read of Data Scope Catalogue` toggle (`global.partnerDataScopesPublicGetEnabled`, on by default); it has since been removed.
- The Composite console shows each scope with its label, fields, and which use-case sources require or optionally use it.

## Terminology introduced

- **Data scope** — a named, versioned group of a registry's own internal fields used to express consent and partner access entitlements.
- **Scope catalogue** — the registry's published mapping of scope IDs to their field lists, versioned and stored in the database.
- **Scope ID** — permanent identifier of the form `<consent_data_controller>.<name>`.
- **`consent_data_controller`** — the registry's data-controller identifier, set via Helm value `global.consentDataController` (defaulting to `global.registryVariant`).
- **`field_renames`** — catalogue declaration mapping an old field reference to a new one, allowing field renames without breaking scope semantics.
- **`exclude_section_scopes`** — catalogue key listing section mnemonics whose auto-generated default scopes should be suppressed, or `true` to suppress all defaults.
- **Retired scope** — a scope no longer offered in the current catalogue; its last version continues to serve existing consents.
- **`dci_bulk_aggregate_partners`** — operator configuration mapping partner `sender_id` values to scope IDs for aggregate searches that have no per-person consent.

## Cross-references

- Consent Manager (CM) — computes `grant ∩ policy` and passes effective scopes to the registry for filtering.
- Partner Management (PM) — stores per-partner scope policies; reads the registry's unsigned scope catalogue to offer a checklist during policy authoring.
- OpenAgriStack Composite console — displays each registry's scope catalogue with use-case linkage.
- Farmer Registry — ships its own data-scopes catalogue as an extension; example scope `farmer-registry.land`.
- Consent-aware data sharing feature page.
- Partner APIs page.
- Activity Register Design (for sharing activity-register data through scopes).

## Notes for synthesis

- The enforcement section describes a subtle two-way intersection: `(consent grant ∩ PM policy) ∩ (scope fields at issue time ∩ scope fields at current version)`. This four-way intersection is the core invariant and should be surfaced in any entity page for the registry's partner API.
- The removal of the unsigned-GET toggle between versions (up to `1.3.0-rc.894`) is a potential source of confusion for operators running older versions; worth noting in a registry entity page.
- Staff portal access is explicitly out-of-scope for data scopes and governed separately by IAM — this distinction should be preserved in any concept page about consent or access control.
- The source references `open-agri-stack/roadmap` for two items (mandate sharing without consent; keeping the scope list private to signed partners only) — these are unresolved design decisions worth tracking.
