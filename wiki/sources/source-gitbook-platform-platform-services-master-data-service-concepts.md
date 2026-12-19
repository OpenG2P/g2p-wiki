---
title: MDS Concepts
type: source
slug: source-gitbook-platform-platform-services-master-data-service-concepts
sources:
  - gitbook/platform/platform-services/master-data-service/concepts.md
related: []
tags:
  - master-data-service
  - reference-data
  - geography
  - versioning
  - catalogue
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 93fb138ba64555d5c2938987111b70e21e03a0a810a61ef45738f005b17dc049
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/master-data-service/concepts
---
## Origin

GitBook page at `gitbook/platform/platform-services/master-data-service/concepts.md`, part of the OpenG2P platform services documentation for the Master Data Service (MDS).

## Summary

This page explains the conceptual model behind MDS, the OpenG2P platform service that holds reference data. MDS holds two structurally distinct kinds of reference data — **datasets** (self-contained lists such as gender, disability type, benefit type) and **the geography** (a single hierarchical administrative structure per country with P-codes and boundary shapes) — plus **catalogue releases** that group versions of multiple datasets for consistent use. All changes go through a draft-submit-approve-publish workflow; published versions are immutable and carry an effective date that may be future-dated. Entry codes and P-codes are fixed once published (recoding requires retiring the old entry and adding a new one). Every read specifies a version strategy: latest, pinned, as-of-date, or by catalogue release. An append-only change log doubles as a change feed that consumers can poll or subscribe to.

## Key claims

- MDS holds datasets, one geography per country, catalogue releases, and (for testing only) sample people from country packs.
- A dataset is a self-contained list maintained by one department; the geography is one connected structure whose levels must version together because a split or merge cascades across levels.
- One MDS install equals one catalogue; multiple ministries needing separate catalogues require multiple installs.
- Each entry in a dataset has an **entry code** (what systems store) and a label (what people see, per language).
- Three distinct code types exist: entry code (`value_code`), dataset code (`list_code`), and P-code (`pcode`).
- Datasets may be hierarchical (entries with parent entries) and may carry **typed fields** that are declared per dataset and validated on every entry.
- Typed fields can reference entries from other datasets; cross-dataset references must point to an active entry in a **published** version — the referenced dataset must be published first when two datasets change together.
- Every version change goes through draft → submit → approve (or reject) → publish; a published version never changes; at most one draft exists per dataset at a time.
- Each published version has an **effective date**, which defaults to publish time but may be set in the future; effective dates only move forward.
- Entry codes and P-codes are **fixed once published**; recoding requires retiring the old entry and adding a new one with the new code.
- Retired entries are never deleted; they remain in all subsequent versions with their label marked retired, so records holding the old code still resolve.
- The four version-read strategies are: latest (default), pinned by number, as-of-date, and by catalogue release.
- A **catalogue release** is a named, immutable set pairing each included dataset with a specific version number; reading a dataset not named in the release returns `G2P-CAT-404`.
- Every workflow step is recorded in an append-only **change log** that also serves as a **change feed** for consumers; MDS can push new/effective versions to subscribers.
- Each dataset and the geography carries a **visibility** (private by default, or public for anonymous access) and an optional **data licence**.

## Terminology introduced

- **Dataset** — a self-contained reference list (e.g. gender, benefit type) maintained by one department.
- **Entry** — one item in a dataset, identified by an entry code and carrying a label.
- **Entry code** (`value_code`) — the stable machine-readable identifier for a dataset entry; fixed once published.
- **Dataset code** (`list_code`) — the identifier for a dataset itself.
- **P-code** (`pcode`) — the stable identifier for an administrative geography unit.
- **Geography** — the single per-country hierarchy of administrative levels, versioned as one unit.
- **Typed fields** — additional structured attributes declared per dataset and validated on each entry.
- **Draft** — a mutable copy of the latest published version in which changes are made before submission.
- **Effective date** — the moment a published version becomes "latest"; may be future-dated.
- **Catalogue release** — a named, immutable mapping of dataset versions (and optionally a geography version) for consistent cross-dataset use.
- **Change log / change feed** — the append-only audit trail of all workflow events, also consumable as a push or poll feed.
- **Retired entry** — an entry marked as no longer valid for new data but retained in all versions for historical resolution.
- **Country pack** — a bundle of locale-specific sample data and configuration for a country; referenced here for sample people only.
- **Public catalogue** — the DCAT-compliant catalogue description exposed for public datasets.

## Cross-references

- API Reference: Data model (sibling page `api-reference.md`)
- API Reference: Typed fields schema (sibling page `api-reference.md`)
- Geography and Boundary Changes (sibling page `geography.md`)
- Change Control and Approvals (sibling page `change-control.md`)
- For Consumers (sibling page `consumers.md`)
- Public Catalogue (sibling page `public-catalogue.md`)
- Country Packs (sibling page `country-packs.md`)

## Notes for synthesis

- The distinction between datasets and geography is structural and principled (one-connected-structure vs. independent list); entity synthesis should preserve this as a design rationale, not just a feature enumeration.
- The rule "publish the referenced dataset first" is a subtle ordering constraint that an entity page or playbook should surface explicitly.
- The `G2P-CAT-404` error code for catalogue-release misses is a concrete, citable behaviour worth carrying into an entity page's public-surface characterisation.
- The change feed dual role (audit trail + consumer notification) is a non-obvious design worth noting in an entity rationale section.
- Visibility and licensing are mentioned but not detailed here; the Public Catalogue page is the authoritative source.
