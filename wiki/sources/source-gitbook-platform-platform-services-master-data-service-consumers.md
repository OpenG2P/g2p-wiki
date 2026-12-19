---
title: 'Master Data Service: For Consumers'
type: source
slug: source-gitbook-platform-platform-services-master-data-service-consumers
sources:
  - gitbook/platform/platform-services/master-data-service/consumers.md
related: []
tags:
  - mds
  - master-data-service
  - consumers
  - versioning
  - caching
  - geography
  - datasets
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 7c797d639bb4f6886c233048a93ef6517ae53833ecaa73f41ecce5583f4a844e
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/master-data-service/consumers
---
## Origin

GitBook page at `gitbook/platform/platform-services/master-data-service/consumers.md` — the consumer integration guide for teams whose services read from the Master Data Service.

## Summary

This page documents who reads MDS today and how each consumer should integrate. Active consumers are registries (farmer, social, and others), registry seed scripts, Partner Management, and Maps; PBMS, G2P Bridge, and SPAR explicitly do not read MDS. The guide covers five integration concerns for every consumer: choosing which version to read (latest, version number, as-of date, or catalogue release), pinning a version in service configuration, storing the version alongside any recorded entry code or P-code, caching strategy keyed to version numbers and the change feed, and handling retired entries and geography splits. A versioned change feed (`get_changes`) with a stored cursor is the prescribed mechanism for learning about new published or effective versions; WebSub push is a supplementary at-least-once delivery.

## Key claims

- Registries read MDS at runtime through the Staff API (`/catalogue`) for dropdowns (datasets) and cascading address fields (geography); they keep no copy of the data.
- If MDS is unavailable, registry dropdowns are empty and new records cannot be completed; already-stored records are unaffected because they hold entry codes and P-codes.
- Partner Management reads two specific datasets — `CONSENT_PURPOSE` and `SUBJECT_ID_TYPE` — at runtime with caching; if MDS is down, the policy form falls back to free text.
- Every MDS read response includes the version it was served from; `latest` is the version currently in effect, not the numerically highest (a future-dated version may already be published).
- Pinning a version is a consumer-side setting (Helm value or environment variable), not a MDS-side concept; MDS retains every published version.
- The registry platform supports a `global.catalogueRelease` Helm value to pin all MDS reads to one catalogue release; individual datasets can be pinned by version number.
- Entry codes always resolve in every later version; labels and fields can change, and a P-code can be split or merged.
- Consumers must store the MDS version (or catalogue release) alongside any entry code or P-code they persist, to enable later resolution, crosswalk mapping, and audit.
- Published versions are immutable; only `latest` reads change when a new version is published or takes effect.
- The change feed (`get_changes`) is event-ordered with monotonic `event_id`; consumers keep a cursor, call `get_changes` on startup and periodically, and drop `latest` caches on `*.version.published` or `*.version.effective` events.
- Retired entries must not be offered in new-entry dropdowns but must still display on existing records (read with `include_retired: true`); a stored retired code always resolves.
- After a geography split MDS cannot resolve which new unit a record belongs to; the consumer must handle this with the record's location data or a manual review.
- For public or anonymous access, consumers must use the Public API, not the Staff API.

## Terminology introduced

- **Catalogue release** — a named, agreed-upon set of version numbers across all datasets and geography, used to keep multiple consumers consistent.
- **Pin** — a consumer-side configuration setting that fixes reads to a specific version number or catalogue release instead of `latest`.
- **Change feed** — the `get_changes` API, which returns all version lifecycle events in order with monotonic `event_id`; consumers poll with a stored cursor.
- **WebSub** — a push-notification hub that delivers new-version events at least once; supplements the change feed.
- **`effective_from`** — a version field indicating when a published version becomes `latest`; a future-dated version is published but not yet current.
- **`is_latest`** — response field marking whether the returned version is currently in effect.
- **Crosswalk** — a MDS-provided mapping from old P-codes to new units after a geography version change.
- **`include_retired: true`** — read parameter that includes retired entries in results; required when displaying existing records.
- **P-code** — administrative geography unit code stored with records; resolves across versions but may be split or merged.
- **`global.catalogueRelease`** — Helm value on the registry platform for pinning all MDS reads to one catalogue release.

## Cross-references

- Registries (farmer registry, social registry) — consume MDS datasets and geography at runtime
- Partner Management — consumes `CONSENT_PURPOSE` and `SUBJECT_ID_TYPE` datasets from MDS
- Maps — consumes boundary files per geography level and version
- Open-data portals and public websites — consume MDS via the public catalogue (anonymous)
- MDS Concepts page — explains versioning model, catalogue releases, retired entries, typed fields
- MDS API Reference — defines Staff API (`/catalogue`), `get_list_diff`, `get_changes`, `get_list_value`, authentication and permissions
- MDS Geography page — explains P-code splits, merges, crosswalk mechanics
- MDS Design Decisions page — explains what counts as a breaking versioning change
- MDS Deployment page — documents cache interval settings at install
- MDS Public Catalogue page — describes anonymous consumer path
- Country data & seeding doc — describes how the registry platform itself reads MDS

## Notes for synthesis

- The explicit statement that PBMS, G2P Bridge, and SPAR do not read MDS today is a notable boundary condition worth capturing in entity pages for those services.
- The runtime dependency of registries on MDS for data entry (dropdowns go empty when MDS is down) is an operational risk that should surface in the MDS entity page's availability/dependency notes.
- The `global.catalogueRelease` Helm value is a concrete integration point between the registry platform and MDS; worth cross-referencing if a registry entity page or deployment playbook is written.
- The at-least-once WebSub delivery requirement (de-duplicate on `event_id`) is a subtle integration contract that could be missed by consumers implementing only the push path.
