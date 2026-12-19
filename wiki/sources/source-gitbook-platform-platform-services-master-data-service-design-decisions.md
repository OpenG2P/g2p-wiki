---
title: Master Data Service — Design Decisions
type: source
slug: source-gitbook-platform-platform-services-master-data-service-design-decisions
sources:
  - gitbook/platform/platform-services/master-data-service/design-decisions.md
related: []
tags:
  - master-data-service
  - versioning
  - reference-data
  - design
  - platform-services
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: df4c617133ee19f5ff3e036b5ad2a9b04f3c0aecde51cdb0f474532ffa1ef6fa
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/master-data-service/design-decisions
---
## Origin

GitBook page at `gitbook/platform/platform-services/master-data-service/design-decisions.md`, part of the OpenG2P platform documentation for the Master Data Service (MDS / Catalogue).

## Summary

This page explains the design rationale behind the Master Data Service, covering each major architectural choice with an explicit "choice" and "why" structure. MDS versions reference datasets (not individual entries) using plain sequential integers so consumers can pin a stable snapshot or read the latest as a whole unit. Each published version carries a single forward-only `effective_from` date so changes go into effect as a set. Entry codes are immutable once published — recodes are modelled as retire-plus-add — while labels and typed fields can change freely. Classification hierarchies use a single-parent tree within a dataset and typed-field references across datasets to avoid double-counting. Every change passes through a maker-checker or multi-stage approval workflow and is recorded in an append-only audit log.

## Key claims

- Reference data changes (renamed entries, retired districts, new season varieties) make versioning necessary; consumers that defined entitlements or stored codes against a dataset version must never be silently switched to another.
- The GeoPrism Registry was evaluated as a foundation but rejected: its versioning covers only geographic lists, it runs on Java/OrientDB, and lacks Helm and Keycloak integration. MDS borrows the concepts of working/published versions and split/merge lineage from GeoPrism.
- Versioning is per-dataset, not per-entry. Every change accumulates in a draft; approval promotes the draft to the next whole-dataset version (plain integer: 1, 2, 3).
- Major/minor semantic versioning is explicitly rejected: the diff between two versions is a fact, and a consumer that cares reads the diff rather than relying on a version number judgement.
- Retiring an entry is the only "breaking" change in terms of new data; recoding (changing an entry code) is modelled as retire + add, not an in-place update.
- Each published version has exactly one `effective_from` date; it may be future-dated and can only move forward — no past-dating is permitted.
- Entries carry no `effective_to` (expiry) date; retirement via a future-dated version is the only mechanism to end an entry's validity, giving one consistent mechanism instead of two that could disagree.
- Geography units (administrative boundaries) are the exception: they carry `valid_from` / `valid_to` set from the version's `effective_from`, and a crosswalk records split/merge/recode lineage.
- Classification within a dataset uses a single-parent hierarchy (`parent_code`) to ensure roll-up totals are unambiguous; cross-dataset classifications use typed fields referencing entry codes of other datasets.
- Entry codes (`parent_code`, P-codes) are fixed once published; labels per language and typed fields can change in later versions without breaking stored records.
- International standard codes (ISCED, ISCO, ICD-10, ISO 4217, FAO WCA/ICC, FAOSTAT, AGROVOC, UCUM, HS, etc.) are carried as typed fields on each entry, not as the primary entry code, so existing country records are not broken.
- Geography uses OCHA COD-AB P-codes as its native unit IDs, making it already aligned with the international standard.
- Every dataset change passes through a draft-and-approval gate (maker-checker within MDS, or multi-stage via the Approval Workflow Engine). The audit log is written in the same database transaction as the change and rows are immutable; delivery to the Audit Manager is retried until it succeeds.
- A catalogue release pins a named set of dataset versions for datasets that must stay consistent with one another.

## Terminology introduced

- **Dataset** — a named collection of reference entries managed as a versioned whole (e.g. `CROP_COMMODITY`, Payment frequency).
- **Dataset version** — a plain integer (1, 2, 3…) snapshot of a dataset, produced each time a draft is approved.
- **Working version / draft** — the in-progress accumulation of changes before approval.
- **Published version** — an approved version available to consumers.
- **`effective_from`** — the date on which a published version becomes the "latest" for callers who do not pin a version. Forward-only; may be future-dated.
- **Retired entry** — an entry that is marked inactive in a version; its code remains resolvable in all versions, including later ones.
- **Recode** — a retire of the old entry code combined with an add of a new entry code; MDS does not support in-place code changes.
- **Catalogue release** — a named set of pinned dataset versions for datasets that must remain mutually consistent.
- **Typed field** — a dataset-schema-declared field on an entry; may reference an entry code from another dataset, allowing cross-dataset linkage and international standard mappings.
- **Crosswalk** — the geography-specific record of how old administrative-unit P-codes map to new ones after a split, merge, or recode event.
- **P-code** — an OCHA COD-AB administrative-unit identifier used as the primary key for geographic units in MDS.
- **Change feed** — a notification mechanism that alerts consumers when a new version of a dataset is published.
- **Maker-checker** — a two-person approval pattern built into MDS for simple deployments, where one person creates a draft and a different person approves it.
- **Country pack** — a packaged set of dataset definitions and entries for a specific country, loaded via the import path.

## Cross-references

- Approval Workflow Engine (AWE) — used for multi-stage approval flows beyond maker-checker
- Audit Manager — receives the append-only change log entries via a retried delivery
- GeoPrism Registry / Common Geo Registry — evaluated alternative; import adapter mentioned as a possible future add-on
- OCHA COD-AB — international geographic boundary standard whose P-codes MDS adopts for administrative units
- Consumers page (`consumers.md`) — linked throughout as the operational counterpart to each design decision
- Concepts page (`concepts.md`) — defines versions, effective dates, retired entries, typed fields, catalogue releases
- Geography and Boundary Changes page (`geography.md`) — details crosswalk and split/merge lineage
- Change Control and Approvals page (`change-control.md`) — covers approval modes, permissions, audit
- Standards page (`standards.md`) — covers international scheme mapping conventions

## Notes for synthesis

- The rationale section for "why a service of its own" mentions GeoPrism was evaluated and rejected; an entity page for MDS should capture this as a design decision rather than inferring it from the code.
- The effective-date forward-only constraint creates a known operational limitation: an urgent correction is blocked behind a pending future-dated version. The admin guide workaround is referenced but not detailed here.
- The claim that "geography units carry `valid_from`/`valid_to` set from `effective_from`" slightly contradicts the general principle that entries have no expiry dates — this is an intentional exception, not an oversight, and should be flagged clearly in any entity page to avoid reader confusion.
- The table of breaking vs. non-breaking changes is precise and worth surfacing in any synthesis of MDS change semantics.
- The list of international standard mappings (ISCED, ISCO, ICD-10, ISO 4217, FAO WCA/ICC, FAOSTAT, AGROVOC, DAD-IS, UCUM, HS) is likely incomplete and grows with country packs; the entity page should characterise the pattern rather than enumerate the current list.
