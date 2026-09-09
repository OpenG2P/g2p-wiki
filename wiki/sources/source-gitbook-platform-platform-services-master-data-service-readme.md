---
title: Master Data Service — README
type: source
slug: source-gitbook-platform-platform-services-master-data-service-readme
sources:
  - gitbook/platform/platform-services/master-data-service/README.md
related: []
tags:
  - master-data
  - platform-services
  - geography
  - code-lists
  - partners
  - country-pack
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 4f8946d7808c291a611e28740f35900e0df6ad02676f6b7b64fe764f8332a77d
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/master-data-service
---
## Origin

GitBook page at `gitbook/platform/platform-services/master-data-service/README.md`, the top-level overview of the Master Data Service within the OpenG2P platform documentation.

## Summary

The Master Data Service (MDS) is the shared reference-data store for the OpenG2P platform, holding geography (administrative hierarchy with P-codes), country-specific code lists (genders, education levels, crop types, etc.), sample people for demos and smoke tests, and a partner register for inter-service trust and routing. It is single-tenant with respect to country: one deployment serves exactly one country pack declared via `geoSeed.countryPack`. Registries consume MDS at install time by copying what they need into their own tables; MDS unavailability after seeding does not block registrations. Runtime consumers (staff portal, PBMS, Bridge, SPAR) query MDS APIs for geo and partner lookups. MDS ships as part of the `commons-services` Helm chart, not as a standalone install, and version bumps must be picked up there to have any effect on running deployments. The codebase has migrated from GitHub to GitLab; the GitHub repository is frozen.

## Key claims

- MDS holds four categories of reference data: geography (admin hierarchy + P-codes), code lists (country vocabularies), sample people, and partner register.
- Geography, code lists, and sample people originate from a **country pack**; partner data is separate.
- MDS is single-tenant per country — serving a second country requires a second deployment.
- Registries copy MDS data into their own tables at install time; they do not query MDS at runtime per-write.
- The staff portal queries the Geo API at runtime to populate cascading address dropdowns.
- Map shapes come from the country pack at build time, not from MDS at runtime.
- MDS is deployed via the `commons-services` Helm chart (`github.com/OpenG2P/commons`); it is not installed standalone.
- A new MDS chart or image version is inert unless picked up in the `commons-services` version pin.
- Country pack selection is configured through `commons-services` (`geoSeed.countryPack`).
- The source repository is `github.com/OpenG2P/master-data-service` (frozen; active development moved to GitLab).
- One repository holds the FastAPI application, Docker image build, Helm chart, and country-pack seeder.
- Version 1.0.0 (initial release) is documented as having known bugs; `develop` is recommended.
- On `develop`, chart version is `0.0.0-develop.<CI-run-number>` to prevent CDN cache staleness.

## Terminology introduced

- **MDS** — Master Data Service; the shared platform reference-data service.
- **Country pack** — a bundle of geography, code lists, and sample data for one country, used to seed MDS and registry installs.
- **P-code** — administrative unit code used to identify geographic units in the hierarchy.
- **`geoSeed.countryPack`** — Helm values key that declares which country pack a deployment uses.
- **`commons-services`** — the Helm umbrella chart that ships MDS alongside other shared platform services.
- **Geo API** — the runtime API MDS exposes for geographic unit lookups (used by staff portal dropdowns).
- **Partner register** — MDS-held list of partner organisations with mnemonics, key-manager reference IDs, and active status, used for inter-service trust and routing.

## Cross-references

- Country Data Architecture (`../../country-data-architecture.md`) — covers what a country pack is, where packs live, and end-to-end country configuration.
- API Reference (`api-reference.md`) — MDS endpoint documentation.
- National Social Registry (NSR) and Farmer Registry — consume MDS at install time.
- PBMS, G2P Bridge, SPAR — consume MDS partner and geo APIs at runtime.
- `commons` repository (`github.com/OpenG2P/commons`) — houses the `commons-services` Helm chart.

## Notes for synthesis

- The entity page for MDS should capture the single-tenant-per-country constraint prominently — it has architectural implications for multi-country deployments.
- The distinction between install-time consumers (registries copy data locally) and runtime consumers (staff portal, PBMS, Bridge, SPAR query APIs) is a non-obvious design decision worth surfacing in the entity rationale.
- The GitHub repository is frozen; the active repository is on GitLab but the URL is not provided in this source. The entity page should flag this and link to wherever the GitLab location is documented.
- The version bump indirection (MDS version must be picked up in `commons-services` to take effect) is an operationally important gotcha worth calling out in the entity deployment section.
- The map shapes note (served from country pack at build time, not from MDS at runtime) prevents a common misunderstanding and should be preserved in synthesis.
