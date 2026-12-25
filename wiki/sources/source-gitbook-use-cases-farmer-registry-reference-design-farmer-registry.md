---
title: 'Reference Design: Farmer Profile'
type: source
slug: source-gitbook-use-cases-farmer-registry-reference-design-farmer-registry
sources:
  - gitbook/use-cases/farmer-registry/reference-design-farmer-registry.md
related:
  - entity-farmer-registry
tags:
  - farmer-registry
  - reference-design
  - social-registry
  - odoo
  - odk
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 3f7e77e6a638ca6808d55d3a9bb01037191afe982d6c19bbabe23cb1c3d07de9
source_urls:
  - https://docs.openg2p.org/resources/use-cases/farmer-registry/reference-design-farmer-registry
---
## Origin

GitBook page at `gitbook/use-cases/farmer-registry/reference-design-farmer-registry.md`, part of the OpenG2P use-cases documentation for the Farmer Profile.

## Summary

This source describes the reference implementation of the OpenG2P Farmer Profile — a structured design for identifying, registering, and verifying farmers. The solution is built as a set of Odoo modules hosted in the `openg2p-reference-designs` GitHub repository. It defines a rich farmer data model spanning basic identity, socio-economic status, cooperative membership, land and crop information, livestock, agricultural inputs, and resource/finance access. The document also provides a step-by-step developer setup guide for activating the module on an OpenG2P instance.

## Key claims

- The Farmer Profile reference design lives in the `openg2p-reference-designs` GitHub repository under `farmer-registry/`.
- The solution is composed of five Odoo modules: `g2p_farmer` (core model), `g2p_farmer_rest_api`, `g2p_farmer_service_provider_portal`, `g2p_lock_unlock`, and `g2p_odk_importer_farmer`.
- The farmer data model extends OpenG2P core fields and adds domain-specific categories: socio-economic data, cooperative/cluster membership, land information, crop information, livestock, agricultural inputs, and access to resources and finance.
- Cooperative membership is tracked at two levels: primary cooperatives and cooperative unions, with a role field for farmer cluster participation.
- Land information includes ownership type (owned vs. rented), a land certificate upload, and a land ID linked to land administration records.
- Agricultural input tracking covers fertilizer, pesticide, insecticide, and improved seed — each as a boolean flag plus a quantity float.
- The module is installed via Odoo's standard addons mechanism; setup requires cloning the repo, updating `addons_path` in `odoo.conf`, and activating through the Odoo Apps UI.
- Post-installation configuration involves setting up deduplication rules and ODK integration under module settings.

## Terminology introduced

- **Farmer Profile** — OpenG2P's term for a farmer registry use case and its reference implementation.
- **g2p_farmer** — the core Odoo module implementing the farmer registry model.
- **g2p_odk_importer_farmer** — module for importing farmer data collected via ODK (Open Data Kit).
- **g2p_lock_unlock** — module providing record locking/unlocking functionality for farmer entries.
- **g2p_farmer_service_provider_portal** — portal enabling service providers to manage farmer and household records within their administrative area.
- **primary cooperative / cooperative union / farmer cluster** — three distinct levels of agricultural group membership tracked in the model.

## Cross-references

- OpenG2P Social Registry (base platform on which the Farmer Profile is deployed)
- OpenG2P core registrant model (base fields inherited by the farmer model)
- ODK (Open Data Kit) integration via `g2p_odk_importer_farmer`
- OpenG2P Reference Designs GitHub repository (`openg2p-reference-designs`)
- Farmer Profile use case page (sibling GitBook page at `use-cases/farmer-registry`)
- Developer Install Guide for OpenG2P on Linux

## Notes for synthesis

- The farmer model table in the source is exhaustive and mirrors schema detail; entity synthesis should characterise the model by category rather than enumerate every field — the source table is the authoritative column list.
- The source states that some fields are "inherited from the OpenG2P core" without naming them precisely; entity synthesis should flag this dependency on the core registrant model.
- No version pinning or compatibility constraints are mentioned; the setup guide references a `develop` branch, which may introduce instability assumptions.
- The `g2p_lock_unlock` module is described only by name; its locking semantics (who can lock, what it prevents) are not explained in this source.

## Links in the source

- [repository](https://github.com/OpenG2P/openg2p-reference-designs/tree/develop/farmer-registry)
- [OpenG2P/openg2p-reference-designs.git](https://github.com/OpenG2P/openg2p-reference-designs.git)
