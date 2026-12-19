---
title: OpenAgriStack Catalogue (MDS)
type: source
slug: source-gitbook-open-agri-stack-architecture-catalogue
sources:
  - gitbook/open-agri-stack/architecture/catalogue.md
related: []
tags:
  - open-agri-stack
  - catalogue
  - master-data-service
  - reference-data
  - datasets
  - geography
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 9ce68ce480ef46c5c242274db1f965b92c249d770ae584ccf9582ed9f1e8fa0a
source_urls:
  - 'https://docs.openg2p.org/latest/open-agri-stack/architecture/catalogue'
---
## Origin

GitBook page at `gitbook/open-agri-stack/architecture/catalogue.md`, part of the OpenAgriStack architecture section.

## Summary

The OpenAgriStack catalogue is the platform's Master Data Service (MDS) operating under a new name, serving as the common vocabulary that every registry and service uses to store and interpret reference data. It holds agricultural datasets (crops, seeds, farm inputs, pests, land, livestock, farmers, agents), core datasets (gender, marital status, consent purposes), and the country geography (regions, zones, woredas with P-codes). Records store short codes (e.g., `CROP_TEFF`, `SF_HIGH`) rather than human-readable labels; labels are looked up in the catalogue at display time, ensuring any two registries that record the same concept store identical codes. Currently each install (Exchange and each department) runs its own catalogue loaded from the same country pack version; a roadmap item at OAS 1.3.0 will centralize to one Exchange catalogue. Datasets carry numbered versions and publishers; codes are never deleted, only retired. A public catalogue endpoint serves marked datasets anonymously via DCAT and SKOS.

## Key claims

- The catalogue is the Master Data Service (MDS) renamed; these two terms are interchangeable in OAS documentation.
- Datasets are reference lists where each entry has a machine-readable code (stored in records) and a human-readable label (looked up at display time); this ensures cross-registry code consistency.
- The Ethiopia country pack supplies three categories of data: agricultural datasets (crops, seeds, inputs, pests, land, livestock, farmers, agents), core datasets (gender, marital status, education level, consent purposes, subject ID types), and geography.
- Today there is one catalogue per install, not one shared catalogue; agreement across installs comes from all loading the same country pack version, not from sharing a single instance.
- A code added only via the admin UI on one install does not propagate; shared codes must be added to the country pack itself.
- The Helm value `global.catalogueRelease` pins all of an install's datasets to a single catalogue release; the Crop Sown Registry uses this to freeze lists for an agricultural season.
- The Crop Sown Registry records which catalogue versions were active at the time of each activity; the Farmer Registry (an entity registry) does not yet record versions — this is a roadmap gap (OAS 1.2.0).
- Some codes are referenced directly in the Crop Sown Registry's application code (season and severity codes), meaning renaming them requires a code change, not just a data update.
- Each dataset names a publisher (the responsible department); today any user with catalogue permissions can edit any dataset, but per-publisher edit rights are planned for OAS 1.2.0.
- Datasets marked public are served anonymously on `master-data-public-api.<base domain>` following DCAT and SKOS standards; which datasets go public is each department's decision.
- OAS 1.3.0 roadmap: centralize to one Exchange catalogue, with departments reading it via API (cached and pinned to a release) or mirroring it, and each department's own datasets under its own publisher.

## Terminology introduced

- **Catalogue** — OAS term for the Master Data Service (MDS); holds reference datasets and geography.
- **Dataset** — a reference list whose entries each carry a code (stored in records) and a label (shown to users).
- **Geography** — the country's administrative hierarchy (e.g., regions, zones, woredas) with P-codes and boundaries, held in the catalogue.
- **Country pack** — a versioned bundle of datasets (and their entries) for a specific country; structured in themes (e.g., agriculture theme).
- **Agriculture theme** — the country pack theme that holds farming-domain datasets (crops, seeds, inputs, pests, land, livestock, farmers, agents).
- **Catalogue release** — a pinnable, immutable snapshot of all dataset versions at a point in time; referenced by the Helm value `global.catalogueRelease`.
- **Publisher** — the department named as responsible for a given dataset; approves changes before publication.
- **P-code** — place code assigned to each geographic unit (region, zone, woreda).
- **Reference rules (strict or warn)** — per-field configuration in the Crop Sown Registry controlling whether a code outside the catalogue dataset is rejected or only warned.
- **Public catalogue** — the anonymous-read endpoint for datasets marked public, following DCAT and SKOS.

## Cross-references

- Master Data Service (MDS) — the underlying platform service the catalogue is built on.
- OpenAgriStack (OAS) — the sector stack this architecture belongs to.
- Farmer Registry — reads agricultural and geography datasets for staff portal dropdowns and address fields.
- Crop Sown Registry — reads crop, season, pest, and input datasets; enforces reference rules; records catalogue versions per activity.
- Partner Management — reads `CONSENT_PURPOSE` and `SUBJECT_ID_TYPE` datasets for policy forms.
- Reporting and Analytics — reads geography levels at install time to generate reporting views.
- Composite registry/service — does not read the catalogue; passes codes through unchanged.
- Exchange — the central coordination layer; future home of the shared catalogue.
- OpenAgriNetwork (OAN) providers and agritechs — consumers of the public catalogue.
- Consent Management — uses `CONSENT_PURPOSE` and `SUBJECT_ID_TYPE` entries defined in the catalogue.
- Country Packs — the versioned bundles that seed catalogue content.

## Notes for synthesis

- The source explicitly warns against three naming collisions: "catalogue" is also used for (1) the registry's data scope catalogue (groups of fields a consent can grant) and (2) Partner Management's catalogue sources (use cases a policy can grant). Neither holds reference data or is part of the MDS catalogue. Entity and concept synthesis pages must disambiguate these uses.
- The asymmetry between the Crop Sown Registry (records catalogue versions per activity) and the Farmer Registry (does not) is an intentional current gap noted for OAS 1.2.0, not an oversight.
- The "one catalogue per install" architecture is explicitly a present-state constraint, not a design principle; the OAS 1.3.0 roadmap describes the intended future state. Synthesis pages should capture both states clearly.
- The hardcoded season and severity codes in the Crop Sown Registry are a known technical debt item; they create a distinction between "safe to rename via pack" and "requires code change" codes that is not visible from the catalogue data model alone.
