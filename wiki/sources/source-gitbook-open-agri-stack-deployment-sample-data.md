---
title: 'OpenAgriStack Deployment: Sample Data'
type: source
slug: source-gitbook-open-agri-stack-deployment-sample-data
sources:
  - gitbook/open-agri-stack/deployment/sample-data.md
related: []
tags:
  - openagristack
  - deployment
  - sample-data
  - demo
  - registries
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: ae82839b72d0f34f1dd0eedc5442334aa554d5dd248f7a899e8947ffcf5bc3f4
source_urls:
  - https://docs.openg2p.org/products/open-agri-stack/deployment/sample-data
---
## Origin

GitBook page at `gitbook/open-agri-stack/deployment/sample-data.md`, part of the OpenAgriStack deployment documentation.

## Summary

A demo install of OpenAgriStack can load sample data into each registry so that farmers, crop seasons, agents, and livestock are present for testing; a production install loads none. Sample data is distinct from configuration — geography datasets, crop lists, season lists, and `AGENT_*` lookup values are configuration that persists in production, while individual records (farmers, animals, agents) are sample data toggled by per-install switches. All sample records originate from the `openg2p-data` repository's country pack (`packs/<country>/samples/`), except the Crop Sown Registry's two clusters which are fixed in the registry's loader. Only the `ETH` (Ethiopia) pack carries samples; `XKM` (fictitious) has none. The registries' sample records deliberately describe the same underlying people — linked by naming convention (`FR-<n>`, `LAND-<n>-<k>`) and in the case of livestock by reading the same `animals.json` file — so cross-registry queries (e.g., a `loan-profile` query spanning Farmer and Crop Sown Registries) work against the demo dataset.

## Key claims

- A production install must have all sample-data switches turned off; sample records cannot be cleanly separated from real records after the fact, so an install that loaded sample data is not promoted to production — a fresh install is required.
- The `openg2p-data` repository (`packs/<country>/samples/`) is the single authoritative source for sample individuals, households, agents, veterinarians, and animals; the Crop Sown Registry's two clusters are the only exception (fixed in the registry's loader).
- Only the `ETH` country pack ships with samples; using the `XKM` (fictitious) pack with any registry's **Load Sample Data** switch on will fail that registry's db-seed Job.
- The Crop Sown Registry's db-seed additionally fails if the country pack is anything other than `ETH` because its sample clusters reference specific Ethiopian districts.
- Each registry's sample loader reads Master Data (Commons Services) at install time; if **Load Sample People** is off in the namespace's Commons Services, the Farmer Registry db-seed and the Crop Sown Registry's `<release>-activity-samples` Job fail with no fallback.
- Demo staff users (`alex.carter`, `nina.patel`, etc.) are sample data; the `admin` user is not — Commons Base creates `admin` in every namespace regardless.
- The Farmer Registry and Livestock Registry both read the same `animals.json` from `openg2p-data`, which is why the same animals appear in both registries for the same farmer; a change to sample animal IDs must be made in both registries.
- The mock identity system (toggled by **Install Mock Identity System?**) loads the same sample people, enabling a sample farmer to log in to the Partner Consent Portal with their national ID; this switch should be turned off in production once eSignet uses the real national ID system.

## Terminology introduced

- **Country pack** — a directory in `openg2p-data` (`packs/<country>/`) that bundles all country-specific configuration and sample data for an OpenAgriStack install.
- **Load Sample People** — the per-namespace Commons Services switch that seeds 21 sample individuals across 6 households; downstream registries depend on this having run before their own sample loaders.
- **Install Mock Identity System?** — Commons Services switch that installs a test identity provider so sample farmers can authenticate in the Partner Consent Portal without a real national ID system.
- **AWE Approver User Password** — the per-registry Helm value that sets the initial password for demo staff users created by sample data loading.
- **db-seed** — the Kubernetes Job in each registry that runs sample data loading at install time; failure stops the Job and fails the Helm release.
- **XKM** — a fictitious country code used as a placeholder pack with no sample data.
- **ETH** — the Ethiopia country pack; the only pack that currently ships with sample records.

## Cross-references

- OpenAgriStack (the product stack whose deployment this document covers)
- Farmer Registry (loads sample farmers, lands, livestock herds, farm inputs)
- Crop Sown Registry (loads two Ethiopian clusters and crop seasons for sample persons)
- Agents Registry (loads 24 extension agents from `agents.json`)
- Livestock Registry (loads sample vets and animals from `veterinarians.json` and `animals.json`)
- Commons Services / Master Data (seeds sample people that all other registries depend on)
- `openg2p-data` repository (the upstream source for all country-pack sample files)
- Partner Consent Portal (used to demonstrate farmer login via mock identity system)
- AWE (Approval Workflow Engine — the approval policies created by sample loaders reference demo staff users)
- eSignet (the real national ID authentication system that replaces the mock identity system in production)

## Notes for synthesis

- The document draws a sharp distinction between *configuration* (geography, crop lists, season lists, `AGENT_*` values) and *sample data* (individual records), but does not define the boundary exhaustively; the canonical per-switch breakdown is in a separate page (`products/registry/registry/deployment/country-data-and-seeding.md`).
- The cross-registry sample alignment is maintained by naming convention and shared source files rather than any runtime synchronisation; it is a fragile coupling that the document acknowledges explicitly — synthesis of an entity page for any of these registries should flag this as a known operational constraint.
- The document references [`test_install.yaml`](https://github.com/openg2p/open-agri-stack/blob/develop/scripts/test_install.yaml) in `openg2p/open-agri-stack` (GitHub) as the source for the test query against the linked sample data; this file is not in `raw/` and may be worth ingesting for the testing source page.
- The `XKM` fictitious pack is mentioned but not explained — it may exist as a minimal scaffolding pack for integration testing without real country data; this is not confirmed by the source.

## Links in the source

- [openg2p-data](https://github.com/OpenG2P/openg2p-data)
