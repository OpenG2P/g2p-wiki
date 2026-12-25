---
title: Data Scopes — Crop Sown Registry
type: source
slug: source-gitbook-products-registry-crop-sown-registry-data-scopes
sources:
  - gitbook/products/registry/crop-sown-registry/data-scopes.md
related: []
tags:
  - registry
  - crop-sown-registry
  - data-scopes
  - consent
  - partner-management
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: eb77f44ba3442fec9f4c3bc25ad136b7aadd203e87e56f6dd1a29fed5a80c3a4
source_urls:
  - https://docs.openg2p.org/products/registry/crop-sown-registry/data-scopes
---
## Origin

GitBook page at `gitbook/products/registry/crop-sown-registry/data-scopes.md`, part of the Crop Sown Registry product documentation.

## Summary

This page defines the eight data scopes shipped with the Crop Sown Registry — named groups of fields that a partner's consent and access policy can reference. Scope IDs follow the pattern `<data-controller>.<scope>`, where the data controller defaults to `crop-sown-registry`. Each scope covers three record types (activities, crop seasons, season summaries), with records trimmed to consented fields before rendering. Two API endpoints expose the live scope catalogue: a signed POST for partners and an unsigned GET for Partner Management. The page also states three rules for scope evolution: never rename or reuse a scope, narrowing is safe while widening does not backfill historical consents, and changing the data controller invalidates all existing consent and policy references.

## Key claims

- Scope IDs take the form `<data controller>.<scope>`; the default data controller for this registry is `crop-sown-registry`.
- Eight scopes ship: `crop_season`, `measures`, `farmer_reference`, `location`, `activity`, `cluster_profile`, `csr_cluster_details`, `csr_cluster_location_resources`.
- `farmer_reference` and `location` are flagged as more sensitive than the other scopes.
- Each scope simultaneously covers activities, crop seasons, and season summaries — records are field-filtered to the consented scope before rendering.
- Cluster scopes (`cluster_profile`, `csr_cluster_details`, `csr_cluster_location_resources`) are in the catalogue but are not searchable via DCI; no DCI template exists for the Cluster register.
- The live catalogue is served at `POST /partner/data_scopes` (signed, for partners) and `GET /partner/data_scopes` (unsigned, for Partner Management).
- Scope definitions live in `crop-sown-extension/src/openg2p_registry_crop_sown_extension/meta_data/data-scopes/` as two JSON files: `10_crop_sown.json` and `20_cluster.json`.
- Renaming or reusing a scope ID is prohibited because consents and policies reference the ID directly.
- Widening a scope does not apply retroactively to consents issued before the change.
- Changing the data controller prefix changes every scope ID and breaks all existing consents and policies that named the old IDs.

## Terminology introduced

- **Data scope** — a named group of fields that can be released to a partner under a consent or access policy.
- **Scope ID** — the string `<data controller>.<scope>` that uniquely identifies a scope across the system.
- **Consent Data Controller** (`global.consentDataController`) — the registry-level config value that forms the prefix of every scope ID; defaults to the registry variant name (e.g., `crop-sown-registry`).
- **Cluster scopes** — the subset of scopes covering cluster-level data; present in the catalogue but not yet DCI-searchable.
- **Narrowing vs widening** — a scope change that removes fields (narrowing) is safe; one that adds fields (widening) does not reach pre-existing consents.

## Cross-references

- Registry data scopes design page (`registry/design/data-scopes.md`) — canonical format and policy rules for data scopes across all registry variants.
- Partner Management — the system where partners are onboarded and access policies naming these scope IDs are configured.
- Crop Sown Registry GitHub repository (`github.com/openg2p/crop-sown-registry`) — source of the JSON scope definition files.
- DCI (Data and Credential Interoperability) sync-search protocol — referenced as the mechanism that does not yet support Cluster register searches.

## Notes for synthesis

- The prohibition on renaming/reusing scope IDs is a strong constraint worth surfacing in any entity page for the Crop Sown Registry or the data-scopes concept page.
- The gap between cluster scopes being catalogued but not DCI-searchable is an explicit known limitation; it should be noted in any entity page covering the registry's search surface.
- The `global.consentDataController` config value is the coupling point between consent records and scope IDs — a change there is a breaking migration. This warrants a callout in any playbook covering registry deployment or variant customisation.

## Links in the source

- [crop-sown-registry](https://github.com/openg2p/crop-sown-registry)
