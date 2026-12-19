---
title: Registry Effectiveness (Open AgriStack Roadmap)
type: source
slug: source-gitbook-open-agri-stack-roadmap-registry-effectiveness
sources:
  - gitbook/open-agri-stack/roadmap/registry-effectiveness.md
related: []
tags:
  - open-agri-stack
  - registry
  - effectiveness
  - roadmap
  - agristack
  - india
  - tarei
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: e45f3eba635118345927b289f647bc76e05ffbe571c4fe92e116bdcf41f6a4a6
source_urls:
  - >-
    https://docs.openg2p.org/latest/open-agri-stack/roadmap/registry-effectiveness
---
## Origin

GitBook page at `gitbook/open-agri-stack/roadmap/registry-effectiveness.md`, part of the OpenAgriStack roadmap section; status at time of writing is "proposal, not built."

## Summary

This page examines the Trust-Adjusted Registry Effectiveness Index (TAREI), proposed by Rajeev Chawla for India's AgriStack (November 2026), and applies it as a gap analysis to OpenAgriStack (OAS). TAREI scores a registry as the product of four factors — Coverage (C), Quality (Q), Usage (U), and Trust (T) — each between 0 and 1, multiplied by 100, so that high coverage cannot mask poor quality, low use, or weak trust. The page maps India's three foundational registries (Farmer Registry, Crop Sown Registry, Map Registry) against their OAS counterparts, then scores each TAREI component against existing OAS capabilities with statuses of "exists," "partial," or "missing." OAS currently lacks a Map Registry (parcels live inside the Farmer Registry), has no denominators for coverage measurement, no staleness timelines, no cross-registry link validation, and no farmer-facing portal for transparency or grievance. The page closes with a 13-item TODO table tied to named roadmap releases (OAS 1.1.0–1.3.0).

## Key claims

- TAREI = C × Q × U × T × 100; multiplying rather than averaging ensures no single high factor compensates for a low one.
- India's AgriStack has three registries: Farmer Registry, Crop Sown Registry, and Map Registry (geo-referenced cadastral polygons with ULPINs/"Bhu-Aadhaar").
- OAS has Farmer Registry and Crop Sown Registry but no Map Registry; parcels and shapes are stored inside the Farmer Registry, which creates duplication and ownership ambiguity when a parcel has multiple farmers or tenants.
- Trust is measured by five survey statements per registry (confidence in data, transparency, privacy and agency, recourse, willingness); a farmer counts as trusting when they agree with at least four.
- OAS "Usage" is partially covered: the Exchange Composite records audit events and the Consent Manager records access per consent, but they cannot be joined by farmer ID to produce a per-farmer successful-use count.
- OAS lacks: eligible-population denominators (TODO 1), per-record staleness timelines (TODO 2), a common verification model (TODO 3), cross-registry link validation (TODO 4), a farmer-facing portal (TODO 8), and farmer grievance tracking with service levels (TODO 9).
- A separate Map Registry — keeping parcels under the land/survey department and referencing them by ID from both Farmer and Crop Sown registries — is on the roadmap and resolves the ownership-ambiguity problem.
- Comments on the original article add three further dimensions: land rights integrity, satellite crop-record checks, and open aggregate data at district level.
- The trust survey, eligible-population counts, and service definitions for usage are programme decisions, not software.
- The 13 TODOs are grouped across roadmap releases: OAS 1.1.0 (effectiveness figures, sharing on a mandate), OAS 1.2.0 (farmer access, corrections and grievances), and OAS 1.3.0 (Map Registry, satellite checks, land ownership as events, open aggregate data).

## Terminology introduced

- **TAREI** — Trust-Adjusted Registry Effectiveness Index; score = C × Q × U × T × 100.
- **Coverage (C)** — share of the eligible population or plots present in the registry.
- **Quality (Q)** — share of registry records that are accurate, complete, correctly linked, and updated within prescribed timelines.
- **Usage (U)** — share of quality records successfully used in at least one designated service during the period.
- **Trust (T)** — share of farmers behind used records who trust the registry, from an independent survey.
- **Map Registry** — a registry of cadastral parcels as geo-referenced polygons with unique land parcel IDs (ULPIN / "Bhu-Aadhaar"), maintained by the land or survey department; absent in current OAS.
- **ULPIN / Bhu-Aadhaar** — India's unique land parcel identifier, the key of the Map Registry.
- **Eligible population** — the denominator for coverage; those who should be in the registry but may not be; external to the registry software itself.
- **Composite** — OAS Exchange component that assembles a response from multiple registry lookups for a single use-case request (e.g., `loan-profile`).

## Cross-references

- OpenAgriStack (OAS) — the open-source agricultural registry platform this page evaluates.
- Farmer Registry — OAS registry for farmers and their land parcels.
- Crop Sown Registry — OAS registry for crops sown per season, stored as activities.
- Livestock Registry — OAS registry mentioned as an example of an additional domain registry.
- Agents Registry — OAS registry for agricultural agents/intermediaries.
- Exchange / Partner Management — OAS component governing authorised data-sharing intermediaries.
- Exchange Consent Manager — OAS component tracking farmer data-sharing consents.
- Audit Manager — OAS component recording outcome events per request.
- AWE (Approval Workflow Engine) — OAS component through which staff changes to records are approved.
- Superset — analytics layer used for OAS dashboards.
- India's AgriStack — the national agricultural data infrastructure the TAREI article addresses.
- Digital Crop Survey — India's mechanism for filling the Crop Sown Registry each season.

## Notes for synthesis

- This page is explicitly a proposal/roadmap study, not a description of built functionality; entity pages for OAS components should not treat the TODO items as existing features.
- The gap table (exists / partial / missing) is a useful starting checklist for entity pages covering the Farmer Registry, Crop Sown Registry, Composite, Consent Manager, and Audit Manager.
- The Map Registry is noted as missing in OAS; any entity page for the Farmer Registry should flag that parcel data currently lives there and that a migration to a dedicated Map Registry is planned.
- The join between Composite audit events and Consent Manager access logs (TODO 5) is a cross-layer flow gap that a future flow page should capture.
- The five trust-survey dimensions (confidence, transparency, privacy/agency, recourse, willingness) may be useful vocabulary for a concept page on beneficiary trust or farmer data rights.
