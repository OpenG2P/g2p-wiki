---
title: Master Data Service — README (GitBook)
type: source
slug: source-gitbook-platform-platform-services-master-data-service-readme
sources:
  - gitbook/platform/platform-services/master-data-service/README.md
related: []
tags:
  - master-data
  - geography
  - code-lists
  - country-pack
  - platform-services
created: 2026-09-13T00:00:00.000Z
updated: 2026-09-13T00:00:00.000Z
confidence: high
source_hash: c24f638d2a32c5f12d47b37f8a8657963403094aa0add517595e55bf7baafcbe
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/master-data-service
---
## Origin

GitBook page at `gitbook/platform/platform-services/master-data-service/README.md`, describing the Master Data Service (MDS) as part of the OpenG2P platform services documentation.

## Summary

The Master Data Service (MDS) is a shared reference-data store that holds geography (administrative hierarchy with P-codes and map-shape links), country-specific code lists (genders, education levels, crops, etc.), sample people for demos and smoke tests, and a partner register. All of this data originates from a country pack. MDS is single-tenant with respect to country — exactly one country pack is seeded per deployment, declared via a single `geoSeed.countryPack` config key. Registries copy what they need from MDS at install time and validate against their own copy thereafter, so MDS unavailability does not block registrations. The service is not deployed standalone; it ships inside the `commons-services` Helm chart, and version bumps must be pinned there to take effect in any running deployment.

## Key claims

- MDS holds four categories of reference data: administrative geography (with P-codes), country code lists, sample people, and a partner register.
- Geography, code lists, and sample people all come from a **country pack**; what a pack is and how country configuration works end-to-end is documented in Country Data Architecture, not this page.
- Registries (NSR, Farmer Registry, etc.) consume MDS **at install time** by copying data into their own tables; MDS availability is not required during normal operation.
- Staff portal cascading address dropdowns consume the Geo API **at runtime**.
- PBMS, Bridge, and SPAR use partner and geo lookups at runtime via the APIs.
- Map shapes are consumed from the country pack at build time, not from MDS at runtime.
- MDS is single-tenant per country: one deployment = one country pack; serving a second country requires a second deployment.
- The same registry build (image) is made country-agnostic by pairing it with a MDS seeded with the appropriate pack.
- The service ships inside the `commons-services` Helm chart alongside other shared platform services; publishing a new MDS chart or image alone does not update any deployment — the version must be picked up in `commons-services`.
- Source repository: `github.com/OpenG2P/master-data-service` (holds FastAPI app, admin UI, Docker image builds, Helm chart, and country-pack seeder together).

## Terminology introduced

- **Master Data Service (MDS)** — the shared reference-data service for geography, code lists, sample people, and partners.
- **Country pack** — the bundle of geography, code lists, and sample-people data for a specific country, used to seed MDS.
- **P-code** — the identifier assigned to each administrative unit within the geography hierarchy.
- **`geoSeed.countryPack`** — the single configuration key that declares which country pack a deployment uses.
- **`commons-services`** — the Helm chart umbrella through which MDS (and other shared platform services) is deployed.

## Cross-references

- Country Data Architecture page (covers country packs, where they live, and end-to-end country configuration)
- National Social Registry (NSR) and Farmer Registry — consume MDS at install time
- Staff portal — consumes Geo API at runtime for address dropdowns
- PBMS, Bridge, SPAR — consume partner and geo lookups at runtime
- API Reference page for MDS (`api-reference.md`) — endpoint details
- Versions page for chart and image version history

## Notes for synthesis

- The README explicitly delegates country-pack details to a separate Country Data Architecture page; any entity page for MDS should link there rather than restating pack mechanics.
- The install-time vs runtime dependency distinction for registries is load-bearing for understanding resilience: registries do not need MDS online to process registrations after initial seeding.
- The `commons-services` packaging constraint is an important operational gotcha — a new MDS release is invisible to deployments until `commons-services` picks it up.
