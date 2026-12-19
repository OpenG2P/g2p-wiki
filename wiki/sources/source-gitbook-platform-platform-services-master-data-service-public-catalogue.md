---
title: MDS Public Catalogue
type: source
slug: source-gitbook-platform-platform-services-master-data-service-public-catalogue
sources:
  - gitbook/platform/platform-services/master-data-service/public-catalogue.md
related: []
tags:
  - master-data-service
  - public-catalogue
  - dcat
  - skos
  - open-data
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: c26c302602f380fec894bb31a59146a8709a2852a49737e1fc1ba0fd2b4ccb9b
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/master-data-service/public-catalogue
---
## Origin

GitBook page at `gitbook/platform/platform-services/master-data-service/public-catalogue.md`, part of the OpenG2P platform documentation for the Master Data Service.

## Summary

The MDS Public Catalogue is an optional, anonymous, read-only API that makes selected master data openly accessible to external websites, open-data portals, and harvesters such as CKAN. It is disabled by default and must be explicitly enabled at both deployment level (a dedicated host `master-data-public-api.<base domain>`) and per-dataset by an administrator marking each dataset or the geography as public. Only published versions of public datasets are exposed; drafts, private datasets, the change feed, and audit information are never reachable. The catalogue supports DCAT (JSON-LD) for portal harvesting and SKOS (JSON-LD) for each dataset as a concept scheme, plus direct CSV/JSON/GeoJSON downloads with HTTP caching headers and CORS support. Data licences (e.g. CC BY 4.0) are set per dataset by the catalogue administrator and appear alongside data in the catalogue and downloads.

## Key claims

- The public catalogue is **off by default** in the MDS Helm chart; Commons Services turns it on with its own dedicated host.
- Two independent switches control visibility: (1) a deployment-level toggle and (2) an administrator marking each dataset or geography as public.
- All content is **private by default**, including data loaded by country packs; country-pack loader never marks anything public.
- Only **published versions** are served; drafts and private datasets return the same "not found" response, preventing enumeration of private content.
- Authenticated callers (e.g. registries) use a separate API path that ignores the public visibility flag.
- DCAT output is JSON-LD and covers catalogue metadata, theme taxonomy, dataset descriptors, and per-format distribution download URLs — it does not include the entries themselves.
- SKOS output represents each public dataset as a concept scheme with stable per-entry addresses that do not include the version, so entry codes remain stable across versions.
- Responses carry `ETag` and `Last-Modified` headers for caching and support CORS.
- Data licences reflect the **reuse terms of the source data**, not the OpenG2P code licence (MPL 2.0); the country-pack loader sets the geography licence from the pack manifest when none is already set.

## Terminology introduced

- **Public Catalogue** — the anonymous read-only API surface of MDS, distinct from the admin UI.
- **DCAT** — Data Catalog Vocabulary; JSON-LD catalogue description that open-data portals (e.g. CKAN) can harvest.
- **SKOS concept scheme** — representation of a dataset's entries as a concept hierarchy with stable URIs.
- **Data licence** — the reuse terms applied to a specific dataset or geography when made public (e.g. CC BY 4.0); separate from software licence.
- **Visibility** — a per-dataset/geography flag (`Private` | `Public`) controlling whether the item appears in the public catalogue; not versioned.

## Cross-references

- Master Data Service (MDS) admin UI and deployment configuration
- MDS Deployment guide — public catalogue host section
- MDS API Reference — Public API section
- MDS Standards — catalogue metadata and SKOS sections
- MDS Country Packs — sources and licence section
- MDS Admin Guide — make a dataset public procedure
- Commons Services (deploys MDS with public catalogue enabled)
- CKAN (external open-data portal, named as a DCAT harvester)
- OCHA COD-AB (external geography source, cited as a licence example)

## Notes for synthesis

- The separation of the deployment toggle from the per-dataset visibility flag is architecturally significant: even with the host exposed, nothing is public until an administrator explicitly opts each dataset in. Entity page for MDS should capture this two-layer opt-in model.
- The SKOS stable-address invariant (concept URI does not include version) is a semantic commitment worth noting in the entity page — it means external consumers can bookmark entry-level URIs across version upgrades.
- The source does not describe rate-limiting implementation, only references a deployment guide section; synthesis should not invent details.
