---
title: Farmer Profile (Use Case README)
type: source
slug: source-gitbook-use-cases-farmer-registry-readme
sources:
  - gitbook/use-cases/farmer-registry/README.md
related:
  - entity-farmer-registry
  - entity-id-generator
  - entity-openg2p-deployment
tags:
  - farmer-registry
  - use-case
  - agriculture
  - registry
  - odK
  - deduplication
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: de8ed164b04f35d17522f995b8aca48797f3255a8503d11c3213493b92c435ff
source_urls:
  - https://docs.openg2p.org/resources/use-cases/farmer-registry
---
## Origin

GitBook page at `gitbook/use-cases/farmer-registry/README.md`, describing the Farmer Profile use case built on the OpenG2P Registry module.

## Summary

A Farmer Profile is presented as a foundational component for digitising the agriculture sector, enabling governments to register farmers, target support programs, inform policy decisions, and exchange data with external systems. OpenG2P addresses this need through its Registry module, which supports both offline (ODK-based) and online registration channels, integrates with national ID systems and land registry databases, and provides configurable deduplication using IDs or biometrics. The solution organises its capabilities into four functional pillars: Data Collection, Data Validation and Enrichment, Data Sharing, and Analytics and Reporting. A unique Farmer ID is generated via MOSIP's ID generator, and records move through a draft-to-published lifecycle before becoming active in the registry. Dashboards and revision history are provided via Apache Superset and built-in audit logging.

## Key claims

- The Farmer Profile use case is implemented on top of OpenG2P's Registry module linked with external databases.
- Offline data collection is supported via ODK (Open Data Kit) on tablets synced to ODK Central, then imported into the farmer registry; enumerator identity is captured alongside the data.
- Online assisted registration and dynamic updates are also supported through APIs, direct entry, a registration portal, and CSV import.
- A unique Farmer ID is generated using MOSIP's ID generator, which applies multiple rules and manages status updates and retries through a background task system.
- Deduplication is configurable and can be based on national ID or biometric data to ensure unique farmer records.
- Integration with land registry databases allows import of land parcel attributes (parcel ID, area, land use, soil fertility) and rendering of parcel geometry on a map.
- Imported records from external databases are stored in a draft state and can be enriched before being published.
- Data validation requires a dedicated data validator role to approve or request corrections before records are accepted.
- Analytics and reporting are provided via Apache Superset dashboards and real-time system health monitoring.
- Revision history allows administrators to view record state at past dates and generate aggregate reports over previous periods.
- The data model covers farmer/household basics, land and parcel data, agricultural activity data (crops, livestock, inputs, finance access), and farmer organisation membership.

## Terminology introduced

- **Farmer Profile** — the aggregated digital record of a farmer including personal, land, agricultural activity, and organisational data; the name of this specific OpenG2P use case.
- **ODK / ODK Central** — Open Data Kit; the offline data collection application and its server-side sync hub used for field enumeration.
- **Farmer ID** — a unique identifier assigned to each registered farmer, generated via MOSIP's ID generator.
- **Draft and Publish** — lifecycle model for records imported from external databases: records remain in draft until enriched and approved, then are published into the active registry.
- **Data validator** — a role responsible for reviewing and approving (or requesting corrections to) data entered into the registry.
- **Dynamic Registry** — a registry design that accepts updates through multiple simultaneous channels (API, direct entry, ODK, portal, CSV).

## Cross-references

- OpenG2P Registry module (the platform component that implements the Farmer Profile use case)
- MOSIP (national ID system; provides ID-based validation and the Farmer ID generator)
- Apache Superset (analytics and dashboard layer)
- ODK / ODK Central (offline data collection stack)
- Land registry (external database integrated for parcel data)
- Farmer Profile reference design (linked as a separate page: `reference-design-farmer-registry.md`)

## Notes for synthesis

- The source describes the use case at a product/marketing level; it does not specify API endpoints, schema details, or Helm chart configuration — those must be found in repo sources.
- MOSIP ID generator is described as handling retries and status updates via a background task system, but no further technical detail is given; entity pages for MOSIP integration should note this gap.
- The Ethiopia deployment photo suggests this use case has been implemented in at least one country, but no further country-specific configuration differences are documented here.
- The reference design is deferred to a separate GitBook page (`reference-design-farmer-registry.md`) which should be ingested separately.
