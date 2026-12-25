---
title: Farmer Registry — README
type: source
slug: source-gitbook-products-registry-farmer-registry-readme
sources:
  - gitbook/products/registry/farmer-registry/README.md
related: []
tags:
  - farmer-registry
  - registry
  - agriculture
  - openagristack
  - dci
  - credentials
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 492e16a453e4b88c5e3fc8e412289e8c748d0d0222ee38cc4b0c951b1038e2ee
source_urls:
  - https://docs.openg2p.org/products/registry/farmer-registry
---
## Origin

GitBook page at `products/registry/farmer-registry/README.md`, sourced from the `openg2p-documentation` repository; the canonical code lives at [`github.com/OpenG2P/farmer-registry`](https://github.com/OpenG2P/farmer-registry).

## Summary

Farmer Registry is a thin domain extension of the OpenG2P Registry Platform, adding two registers (Farmer and Household) and a set of section models (Land, Livestock, Farm Inputs, Membership Details, Household Member, Farmer Disability). The extension is packaged as the `farmer-extension` Python package, plus five server images and two UI images each built `FROM` the matching platform image, all wrapped by the `openg2p-farmer-registry` Helm chart. Farmers are shared with partners via DCI search and identified by either their Fayda FAN (`UIN`) or Farmer ID (`FARMER_ID`, e.g. `FR-0007`). The registry also ships a poverty-scoring service for Household records, materialized reporting views, a Superset dashboard bundle, and verifiable Farmer Credential issuance via the Agent Portal.

## Key claims

- Farmer Registry = OpenG2P Registry Platform + `farmer-extension` package; it adds no fork of the platform, only domain layers on top.
- Two registers: **Farmer** (`g2p_register_farmers`) and **Household** (`g2p_register_households`).
- Section models linked to Farmer: Land, Livestock, Farm Inputs, Membership Details, Farmer Disability. Section linked to Household: Household Member.
- Every model has a history table (`g2p_register_history_*`) and an intake-form table (`g2p_intake_form_*`).
- The **Crop register** (`g2p_register_crops`) is retired; crops are now declared as `main_crops` on the Farmer record; existing installs migrate via `zz-upgrades` seed SQL.
- Coded fields draw their values from the Master Data service at run time (e.g. `SOURCE_OF_INCOME`, `CROP_COMMODITY`, `EDUCATION_LEVEL`); without the `agriculture` domain in Master Data those dropdowns are empty.
- Poverty score is not a register table; it is computed by `G2PScoreComputeServicePoverty` for Household records and defined in seed metadata (`g2p_register_score_definitions.sql`), so contributing attributes and weights are changeable without a code release.
- DCI search on register `Farmer` finds by Fayda FAN (`foundational_id`, identifier type `UIN`) or Farmer ID (`functional_record_id`); the response includes linked land, household, and livestock records.
- Consent-aware sharing: a search passes the partner's signed consent or defers to the Consent Manager for single-farmer-by-identifier lookups (`FAYDA_FAN` as `global.consentSubjectIdTypes`).
- Reporting dashboards and maps never read register tables directly; they use `fr_rpt_*` views, most auto-generated, with `fr_rpt_farmer` and `fr_rpt_land` hand-written in `reporting_views.sql`.
- Materialized views are refreshed hourly by a Helm chart CronJob; farmers registered since the last refresh are absent from reports.
- The Farmer Registry activates the platform's Agent Portal and VC issuance features (off by default on the bare platform); it issues a **Farmer Credential** carrying Farmer ID, name, date of birth, and gender, as a printed card with a signed QR code or into a wallet.
- Sample data is off by default; sample person `ETH-IND-0007` becomes farmer `FR-0007`, with consistent IDs shared with the Crop Sown Registry for demo coherence.
- In OpenAgriStack the Farmer Registry is the agriculture department's registry and holds the Fayda FAN ↔ Farmer ID link.

## Terminology introduced

- **Farmer Registry** — the OpenG2P Registry Platform instantiated for the agriculture domain, with farmer-specific extension models and packaging.
- **farmer-extension** — the Python package in the `farmer-registry` repository that adds all farmer domain models, schemas, services, seed metadata, DCI templates, and data scopes.
- **openg2p-farmer-registry** — the Helm chart that wraps `openg2p-registry` and adds reporting templates, map content, and credential card designs.
- **Register** — a primary record type in the registry platform (Farmer, Household); as opposed to a Section, which is a child record linked to a register.
- **Section** — a child model attached to a register (e.g. Land, Livestock are sections of Farmer).
- **Coded field** — a field whose valid values come from a Master Data dataset at run time, referenced by a symbolic key (e.g. `SOURCE_OF_INCOME`, `CROP_COMMODITY`).
- **Poverty score** — a Household-level vulnerability score computed by `G2PScoreComputeServicePoverty`; higher score = higher vulnerability.
- **Farmer Credential** — a verifiable credential issued via the Agent Portal to a farmer authenticated with their national ID through eSignet; carries Farmer ID, name, DOB, gender.
- **fr_rpt_*** — reporting views (materialized or regular) that strip personal data and expose geography/workflow columns for dashboards and maps.
- **FARMER_ID** — the DCI identifier type for the farmer's functional record ID (e.g. `FR-0007`), distinct from the Fayda FAN (`UIN`).
- **OpenAgriStack (OAS)** — the broader agricultural digital public infrastructure stack in which the Farmer Registry plays the central registrant-of-record role.

## Cross-references

- OpenG2P Registry Platform (the base platform this registry extends)
- Crop Sown Registry (companion registry; shares sample farmer IDs for demo coherence)
- Master Data Service (provides coded field values at run time)
- DCI search / Partner Register Search (the interoperability protocol used to share farmer records)
- Consent Management / Consent Manager (consulted for consent-aware single-farmer lookups)
- Agent Portal (activated by this registry for credential issuance and verification)
- eSignet (farmer authentication gateway for credential issuance)
- OpenAgriStack (the broader stack context)
- G2P Insights / Map drill-down (the BI/map layer consuming `fr_rpt_*` views)
- Superset (dashboard platform; dashboard bundle imported at install time)
- Reporting and Analytics / Reporting views (platform service providing the `fr_rpt_*` generation mechanism)

## Notes for synthesis

- The retirement of the Crop register and migration via `zz-upgrades` is a **schema migration event** worth flagging in entity pages for both Farmer Registry and Crop Sown Registry, as it changes the boundary between them.
- The poverty score being defined entirely in seed metadata (not code) is a notable design decision: it means the scoring formula can be reconfigured per deployment without a software release; worth capturing in a concept or entity page on scoring.
- Reporting views use a mix of auto-generated and hand-written SQL; the hand-written ones (`fr_rpt_farmer`, `fr_rpt_land`) perform non-trivial transformations (free-text land size → hectares, rollup of linked sections). This detail is easy to miss and worth calling out in any entity page.
- The chart's CronJob for view refresh introduces a reporting lag (up to one hour); operators should be aware of this when interpreting dashboards post-registration.
- The source says the Agent Portal and VC issuance are "off by default on the bare platform" and activated by this registry — a configuration boundary worth noting in the platform entity page.
- Sample data numbering convention (`ETH-IND-0007` → `FR-0007`) is shared with Crop Sown Registry by design; this coordination is implicit and not enforced by any shared library.

## Links in the source

- [farmer-extension](https://github.com/OpenG2P/farmer-registry/tree/develop/farmer-extension)
- [registry platform models](https://github.com/OpenG2P/registry-platform/tree/develop/core/openg2p-registry-core/src/openg2p_registry_core/models)
- [score_compute/services/poverty.py](https://github.com/OpenG2P/farmer-registry/blob/develop/farmer-extension/src/openg2p_registry_farmer_extension/score_compute/services/poverty.py)
