---
title: MDS Geography and Boundary Changes
type: source
slug: source-gitbook-platform-platform-services-master-data-service-geography
sources:
  - gitbook/platform/platform-services/master-data-service/geography.md
related: []
tags:
  - mds
  - master-data-service
  - geography
  - p-codes
  - administrative-boundaries
  - platform-services
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: e7c8a7354dace331241f447900a3993cf5b7d203d72658dba67d5219d9ee8a54
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/master-data-service/geography
---
## Origin

GitBook page at `gitbook/platform/platform-services/master-data-service/geography.md`, part of the Master Data Service (MDS) platform-services documentation.

## Summary

This document describes how MDS models administrative geography: a country's hierarchy of levels (e.g. country → region → zone → woreda), each unit identified by its P-code, and the boundary GeoJSON files stored per level and geography version. Geography is versioned as a whole so reads never mix levels from different versions. Units are never deleted — when a woreda ceases to exist it is marked retired with an end date, and the P-code continues to resolve. Eight change-event types (CREATE, RETIRE, RENAME, RECODE, SPLIT, MERGE, REPARENT, BOUNDARY_CHANGE) record why units changed between versions, forming a crosswalk that lets any system map an old P-code to its successor(s). SPLIT is the only event that cannot be resolved automatically; consumer systems must review or use GPS placement. Boundary files are stored as GeoJSON in the object store under stable per-version keys and are never overwritten once a version is published.

## Key claims

- Geography has a single version that covers levels, units, and boundaries together; reads are consistent within a version.
- P-codes are the unit identifier — no secondary internal id is minted — so the value stored in a registry record, map shape, and report column are identical.
- P-codes usually nest by prefix (e.g. `ET` → `ET01` → `ET0101`), but MDS does not enforce nesting — a REPARENT without a RECODE breaks the prefix convention.
- Units are never deleted; retired units remain queryable and their old shapes remain in the boundary file for that version.
- Eight change-event types form a typed crosswalk between geography versions; consumers map old P-codes to new ones by traversing the events.
- Unexplained edits receive automatic CREATE/RETIRE/RENAME/REPARENT/BOUNDARY_CHANGE events on submit so the crosswalk is always complete, but SPLIT and MERGE must be recorded explicitly.
- SPLIT is the only change that cannot be resolved automatically — the consumer must determine which sub-unit a given record falls in, using GPS or manual review.
- Boundary GeoJSON files are stored per geography version under stable keys (`geo/<country>/v<version>/<level>.geojson`) and are never overwritten after publication; an unchanged level points at the previous version's file.
- A new geography version being published does not alter any data consumers already hold; consuming systems decide how to respond to change events.
- Future-dated geography versions are supported: an approved change can be read by version number ahead of its effective date and an as-of query returns the state on a given day.

## Terminology introduced

- **P-code** (place code) — OCHA-published identifier for an administrative area; serves as the unit's primary key in MDS.
- **Geography version** — a snapshot of levels, units, and boundaries versioned together; follows the same lifecycle (draft → submit → approve → publish) as any MDS dataset version.
- **Retired unit** — a unit that has ceased to exist; kept in the version with an end date rather than deleted.
- **Change event** — a typed record linking old units to new ones across a version boundary (CREATE, RETIRE, RENAME, RECODE, SPLIT, MERGE, REPARENT, BOUNDARY_CHANGE).
- **Crosswalk** — the traversal of change events to map a P-code from one version to its successor(s) in another version.
- **Automatic event** — a change event MDS inserts on submit for any unit edit not covered by an explicit event; ensures crosswalk completeness but does not infer SPLIT or MERGE semantics.
- **Level** — one tier in the administrative hierarchy (e.g. region, zone, woreda, kebele); each level has a GeoJSON boundary file per geography version.

## Cross-references

- Master Data Service (MDS) — the system that owns geography alongside other reference datasets.
- OCHA Common Operational Datasets (COD) — the external source of P-code definitions.
- MDS Concepts page — defines geography versioning, effective dates, latest/pinned/as-of reads.
- MDS Change Control and Approvals — the draft → submit → approve flow that geography changes follow.
- MDS Country Packs — an alternative mechanism to load geography changes in bulk.
- MDS Admin Guide — step-by-step UI instructions for split, merge, rename geography operations.
- MDS API Reference — machine-readable geography reads (versions, levels, units, changes, crosswalk, boundaries).
- MDS For Consumers page — guidance on what each consumer type should do when a new geography version is published.
- MDS Deployment page — describes the object store configuration that holds boundary files.

## Notes for synthesis

- The document states that REPARENT without RECODE breaks the P-code prefix nesting convention; entity or concept pages about MDS geography should flag this as a known caveat for consumers who derive parent relationships from P-code prefixes.
- The claim "MDS alone cannot resolve a split" is load-bearing for integration guidance: downstream registry and reporting systems need explicit handling for SPLIT events, distinct from other change types.
- Boundary files are described as simplified per level (coarser at country level, finer further down) — the simplification strategy is mentioned but not specified; synthesis passes may want to flag this as a gap if boundary accuracy requirements arise.
- Ethiopian P-codes (`ET04`, `ET0412`, `ET041203`) are used throughout as illustrative examples; they are not normative.
